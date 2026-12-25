import { describe, expect, it } from 'vitest';
import { isBlockedIp, validatePublicHttpUrl } from './secure-http';

describe('secure HTTP validation', () => {
  it('rejects private and link-local IP addresses', () => {
    expect(isBlockedIp('127.0.0.1')).toBe(true);
    expect(isBlockedIp('10.0.0.1')).toBe(true);
    expect(isBlockedIp('169.254.169.254')).toBe(true);
    expect(isBlockedIp('::1')).toBe(true);
    expect(isBlockedIp('::ffff:192.168.1.1')).toBe(true);
    expect(isBlockedIp('93.184.216.34')).toBe(false);
  });

  it('rejects credentials and non-HTTP protocols', () => {
    expect(() => validatePublicHttpUrl('http://user:pass@example.com/feed')).toThrow();
    expect(() => validatePublicHttpUrl('file:///tmp/feed.xml')).toThrow();
  });
});
