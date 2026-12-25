import dns from 'node:dns';
import http from 'node:http';
import https from 'node:https';
import { isIP } from 'node:net';

export interface SafeHttpOptions {
  timeoutMs?: number;
  maxResponseBytes?: number;
  maxRedirects?: number;
  headers?: Record<string, string>;
}

export interface SafeHttpResponse {
  url: string;
  status: number;
  headers: Record<string, string>;
  body: Buffer;
}

const blockedIpv4 = (address: string): boolean => {
  const parts = address.split('.').map(Number);
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return true;
  const a = parts[0] ?? 0;
  const b = parts[1] ?? 0;
  const c = parts[2] ?? 0;
  return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) || (a === 192 && b === 0) ||
    (a === 192 && b === 0 && c === 0) || (a === 192 && b === 0 && c === 2) ||
    (a === 198 && (b === 18 || b === 19)) || (a === 198 && b === 51 && c === 100) ||
    (a === 203 && b === 0 && c === 113) || a >= 224;
};

export function isBlockedIp(address: string): boolean {
  const version = isIP(address);
  if (version === 4) return blockedIpv4(address);
  if (version !== 6) return true;
  const normalized = address.toLowerCase();
  if (normalized === '::' || normalized === '::1') return true;
  if (normalized.startsWith('::ffff:')) {
    const ipv4 = normalized.slice(7);
    return blockedIpv4(ipv4);
  }
  return normalized.startsWith('fc') || normalized.startsWith('fd') ||
    normalized.startsWith('fe8') || normalized.startsWith('fe9') ||
    normalized.startsWith('fea') || normalized.startsWith('feb') ||
    normalized.startsWith('ff') || normalized.startsWith('2001:db8');
}

export function validatePublicHttpUrl(value: string): URL {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error('Invalid URL');
  }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('URL must use HTTP(S) without credentials');
  const port = url.port || (url.protocol === 'https:' ? '443' : '80');
  if (!['80', '443'].includes(port)) throw new Error('URL port is not allowed');
  return url;
}

async function resolveAndValidate(hostname: string): Promise<{ address: string; family: 4 | 6 }> {
  const addresses = await new Promise<dns.LookupAddress[]>((resolve, reject) => {
    dns.lookup(hostname, { all: true, verbatim: true }, (error, result) => error ? reject(error) : resolve(result));
  });
  const safe = addresses.find((item) => !isBlockedIp(item.address));
  if (!safe) throw new Error('URL resolves to a blocked IP address');
  return { address: safe.address, family: safe.family === 6 ? 6 : 4 };
}

function requestOnce(url: URL, options: SafeHttpOptions): Promise<SafeHttpResponse> {
  return new Promise((resolve, reject) => {
    void resolveAndValidate(url.hostname).then(({ address, family }) => {
      const timeoutMs = options.timeoutMs ?? 20_000;
      const maxBytes = options.maxResponseBytes ?? 20 * 1024 * 1024;
      const headers = { ...options.headers, 'accept-encoding': 'identity', host: url.host };
      const requestOptions: http.RequestOptions = {
        protocol: url.protocol,
        hostname: url.hostname,
        port: url.port || (url.protocol === 'https:' ? 443 : 80),
        method: 'GET',
        path: `${url.pathname}${url.search}`,
        headers,
        lookup: (_hostname, _lookupOptions, callback) => callback(null, address, family)
      };
      if (url.protocol === 'https:') {
        (requestOptions as https.RequestOptions).servername = url.hostname;
      }
      const request = url.protocol === 'https:' ? https.request(requestOptions, onResponse) : http.request(requestOptions, onResponse);
      const timer = setTimeout(() => request.destroy(new Error('HTTP request timed out')), timeoutMs);
      request.once('error', (error) => {
        clearTimeout(timer);
        reject(error);
      });
      request.end();

      function onResponse(response: http.IncomingMessage): void {
        const chunks: Buffer[] = [];
        let bytes = 0;
        response.on('data', (chunk: Buffer) => {
          bytes += chunk.length;
          if (bytes > maxBytes) {
            response.destroy(new Error('HTTP response exceeds maximum size'));
            return;
          }
          chunks.push(chunk);
        });
        response.once('end', () => {
          clearTimeout(timer);
          const responseHeaders: Record<string, string> = {};
          for (const [key, value] of Object.entries(response.headers)) {
            if (typeof value === 'string') responseHeaders[key] = value;
            else if (Array.isArray(value)) responseHeaders[key] = value.join(', ');
          }
          resolve({
            url: url.toString(),
            status: response.statusCode ?? 0,
            headers: responseHeaders,
            body: Buffer.concat(chunks)
          });
        });
        response.once('error', (error) => {
          clearTimeout(timer);
          reject(error);
        });
      }
    }).catch(reject);
  });
}

export async function safeHttpFetch(initialUrl: string, options: SafeHttpOptions = {}): Promise<SafeHttpResponse> {
  let current = validatePublicHttpUrl(initialUrl);
  const maxRedirects = options.maxRedirects ?? 5;
  for (let redirectCount = 0; redirectCount <= maxRedirects; redirectCount += 1) {
    const response = await requestOnce(current, options);
    if (![301, 302, 303, 307, 308].includes(response.status)) return response;
    if (redirectCount === maxRedirects) throw new Error('HTTP redirect limit exceeded');
    const location = response.headers.location;
    if (!location) throw new Error('Redirect response missing Location');
    current = validatePublicHttpUrl(new URL(location, current).toString());
  }
  throw new Error('HTTP redirect limit exceeded');
}
