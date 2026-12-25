import { describe, expect, it, vi } from 'vitest';

const queueAdd = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));

vi.mock('ioredis', () => ({
  default: vi.fn().mockImplementation(() => ({ quit: vi.fn().mockResolvedValue(undefined) }))
}));
vi.mock('bullmq', () => ({
  Queue: vi.fn().mockImplementation(() => ({
    add: queueAdd,
    close: vi.fn().mockResolvedValue(undefined)
  }))
}));

import { DiscoveryService } from './discovery.service';
import { DiscoverySourceType } from '../generated/prisma/enums';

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

  it('rejects provider credentials in API configuration', async () => {
      const service = new DiscoveryService({} as never);
      await expect(service.createSource({
        key: 'test-source',
        name: 'Test',
        providerType: DiscoverySourceType.APPLE_PODCASTS,
        configuration: { apiKey: 'secret' }
      })).rejects.toThrow('server-side environment variables');
  });

    it('sanitizes configuration returned to administrators', async () => {
      const prisma = {
        discoverySource: {
          findMany: vi.fn().mockResolvedValue([
            {
              id: 'source-1',
              key: 'test',
              name: 'Test',
              providerType: 'APPLE_PODCASTS',
              enabled: true,
              configuration: { terms: ['پادکست'], apiKey: 'secret', nested: { apiSecret: 'secret2' } },
              _count: { candidates: 0, sourceRuns: 0 }
            }
          ])
        }
      };
      const service = new DiscoveryService(prisma as never);
      await expect(service.sources()).resolves.toEqual([
        expect.objectContaining({
          configuration: { terms: ['پادکست'], nested: {} }
        })
      ]);
    });

    it('safely merges relationships without deleting the source podcast', async () => {
      const tx = {
        podcastSourceIdentity: { findMany: vi.fn().mockResolvedValue([]), upsert: vi.fn() },
        episode: {
          findMany: vi.fn().mockResolvedValue([]),
          findFirst: vi.fn(),
          update: vi.fn(),
          count: vi.fn().mockResolvedValueOnce(0).mockResolvedValueOnce(0)
        },
        podcastFeed: {
          findMany: vi.fn()
            .mockResolvedValueOnce([{ id: 'feed-1', canonicalUrl: 'https://example.com/feed' }])
            .mockResolvedValueOnce([]),
          update: vi.fn().mockResolvedValue({})
        },
        podcastCategory: { findMany: vi.fn().mockResolvedValue([]), createMany: vi.fn() },
        podcastTag: { findMany: vi.fn().mockResolvedValue([]), createMany: vi.fn() },
        podcast: { update: vi.fn().mockResolvedValue({}) },
        discoveredPodcast: { update: vi.fn().mockResolvedValue({}) },
        discoveryDecision: { create: vi.fn().mockResolvedValue({}) },
        auditLog: { create: vi.fn().mockResolvedValue({}) }
      };
      const prisma = {
        discoveredPodcast: { findUnique: vi.fn().mockResolvedValue({ podcastId: 'source-podcast' }) },
        podcast: { findUnique: vi.fn().mockResolvedValue({ id: 'target-podcast' }) },
        $transaction: vi.fn(async (callback: (db: typeof tx) => Promise<unknown>) => callback(tx))
      };
      const service = new DiscoveryService(prisma as never);
      await expect(service.merge('actor-1', 'candidate-1', {
        targetPodcastId: 'target-podcast',
        reason: 'Confirmed duplicate'
      })).resolves.toEqual({ merged: true, targetPodcastId: 'target-podcast' });
      expect(tx.podcastFeed.update).toHaveBeenCalledWith({
        where: { id: 'feed-1' },
        data: { podcastId: 'target-podcast' }
      });
      expect(tx.podcast.update).toHaveBeenCalledTimes(2);
    });

    it('queues approved candidates into the existing RSS importer with candidate provenance', async () => {
      const tx = {
        discoveredPodcast: { update: vi.fn().mockResolvedValue({ id: 'candidate-1', status: 'APPROVED' }) },
        discoveryDecision: { create: vi.fn().mockResolvedValue({}) },
        auditLog: { create: vi.fn().mockResolvedValue({}) }
      };
      const prisma = {
        discoveredPodcast: {
          findUnique: vi.fn().mockResolvedValue({
            id: 'candidate-1',
            feedUrl: 'https://example.com/feed.xml',
            canonicalFeedUrl: 'https://example.com/feed.xml',
            source: { key: 'apple-podcasts' }
          })
        },
        $transaction: vi.fn(async (callback: (db: typeof tx) => Promise<unknown>) => callback(tx))
      };
      const service = new DiscoveryService(prisma as never);
      await service.approve('actor-1', 'candidate-1', 'Confirmed Persian');
      const rssCall = queueAdd.mock.calls.find((call) => call[0] === 'sync-feed');
      expect(rssCall?.[1]).toMatchObject({ candidateId: 'candidate-1', source: 'apple-podcasts' });
    });
  });
