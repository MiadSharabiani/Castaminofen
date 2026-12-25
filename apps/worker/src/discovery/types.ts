export interface DiscoverySearchOptions {
  term: string;
  page?: number;
  limit?: number;
  country?: string | undefined;
  incremental?: boolean;
}

export interface DiscoveryCandidate {
  externalId: string;
  externalUrl?: string | undefined;
  feedUrl?: string | undefined;
  title: string;
  author?: string | undefined;
  description?: string | undefined;
  websiteUrl?: string | undefined;
  imageUrl?: string | undefined;
  language?: string | undefined;
  provider: string;
  raw?: Record<string, unknown> | undefined;
}

export interface DiscoveryProviderResult {
  candidates: DiscoveryCandidate[];
  nextPage?: number | undefined;
  quotaRemaining?: number | undefined;
}

export interface DiscoveryProviderHealth {
  healthy: boolean;
  message?: string;
}

export interface PodcastDiscoveryProvider {
  readonly key: string;
  search(options: DiscoverySearchOptions): Promise<DiscoveryProviderResult>;
  healthCheck?(): Promise<DiscoveryProviderHealth>;
}

export interface DiscoverySourceConfiguration {
  enabled?: boolean;
  terms?: string[];
  country?: string;
  limit?: number;
  maxPages?: number;
  apiKey?: string;
  apiSecret?: string;
  feeds?: string[];
}
