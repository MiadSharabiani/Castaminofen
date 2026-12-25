import 'reflect-metadata';
import dotenv from 'dotenv';
import { resolve } from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';
import { DiscoverySourceType } from '../src/generated/prisma/enums';
import feeds from '../../worker/src/data/rss-sources.json';

dotenv.config({ path: resolve(process.cwd(), '../../.env') });

async function main(): Promise<void> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL is required');
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  try {
    const terms = [
      'پادکست', 'فارسی', 'داستان', 'تاریخ', 'علم', 'تکنولوژی', 'کتاب',
      'روانشناسی', 'اقتصاد', 'فرهنگ', 'موسیقی', 'آموزش', 'فلسفه', 'هنر',
      'سلامت', 'کسب و کار'
    ];
    await prisma.discoverySource.upsert({
      where: { key: 'apple-podcasts' },
      create: {
        key: 'apple-podcasts',
        name: 'Apple Podcasts',
        providerType: DiscoverySourceType.APPLE_PODCASTS,
        enabled: process.env.APPLE_PODCASTS_DISCOVERY_ENABLED !== 'false',
        configuration: { terms, country: 'US', limit: 50, maxPages: 3 } as never
      },
      update: {
        name: 'Apple Podcasts',
        providerType: DiscoverySourceType.APPLE_PODCASTS,
        configuration: { terms, country: 'US', limit: 50, maxPages: 3 } as never
      }
    });
    await prisma.discoverySource.upsert({
      where: { key: 'podcast-index' },
      create: {
        key: 'podcast-index',
        name: 'Podcast Index',
        providerType: DiscoverySourceType.PODCAST_INDEX,
        enabled: process.env.PODCAST_INDEX_DISCOVERY_ENABLED === 'true',
        configuration: { terms, limit: 100 } as never
      },
      update: {
        name: 'Podcast Index',
        providerType: DiscoverySourceType.PODCAST_INDEX,
        configuration: { terms, limit: 100 } as never
      }
    });
    const seedFeeds = (feeds as Array<{ url: string; canonicalUrl: string }>).filter((item) => item.url && item.canonicalUrl).map((item) => item.url);
    await prisma.discoverySource.upsert({
      where: { key: 'seed-rss' },
      create: {
        key: 'seed-rss',
        name: 'Existing RSS sources',
        providerType: DiscoverySourceType.SEED_RSS,
        enabled: true,
        configuration: { terms: ['seed'], feeds: seedFeeds, limit: 50 } as never
      },
      update: {
        name: 'Existing RSS sources',
        providerType: DiscoverySourceType.SEED_RSS,
        configuration: { terms: ['seed'], feeds: seedFeeds, limit: 50 } as never
      }
    });
  } finally {
    await prisma.$disconnect();
  }
}

void main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.message : 'Discovery source seed failed'}\n`);
  process.exitCode = 1;
});
