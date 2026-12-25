import { describe, expect, it, vi } from 'vitest';

vi.mock('ioredis', () => ({
  default: vi.fn().mockImplementation(() => ({ quit: vi.fn().mockResolvedValue(undefined) }))
}));
vi.mock('bullmq', () => ({
  Queue: vi.fn().mockImplementation(() => ({
    add: vi.fn().mockResolvedValue(undefined),
    close: vi.fn().mockResolvedValue(undefined)
  }))
}));

import { DiscoveryService } from './discovery.service';

describe('DiscoveryService', () => {
  it('returns real discovery overview counts', async () => {
    const prisma = {
      discoveredPodcast: {
        groupBy: vi.fn().mockResolvedValue([
          { status: 'APPROVED', _count: { _all: 2 } },
          { status: 'IMPORTED', _count: { _all: 3 } },
          { status: 'REVIEW', _count: { _all: 4 } },
          { status: 'REJECTED', _count: { _all: 1 } },
          { status: 'DUPLICATE', _count: { _all: 2 } }
        ]),
        count: vi.fn().mockResolvedValue(3)
      },
      discoverySource: { count: vi.fn().mockResolvedValue(2) },
      feedSyncRun: { count: vi.fn().mockResolvedValue(1) },
      discoveryRun: { findMany: vi.fn().mockResolvedValue([]) }
    };
    const service = new DiscoveryService(prisma as never);
    await expect(service.overview()).resolves.toMatchObject({
      totalDiscovered: 12,
      confirmedPersian: 5,
      importedPodcasts: 3,
      pendingReviews: 4,
      rejectedCandidates: 1,
      duplicateCandidates: 2,
      failedFeeds: 1,
      enabledSources: 2
    });
  });
});
