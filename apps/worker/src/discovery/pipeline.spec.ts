import { describe, expect, it, vi } from 'vitest';
import { processCandidate, recordObservation, upsertSourceRun, withCandidateLock } from './pipeline';

describe('discovery pipeline concurrency and retries', () => {
  it('upserts source-run state so retries do not violate the unique key', async () => {
    const query = vi.fn().mockResolvedValue({ rows: [{ id: 'source-run-1' }] });
    await expect(upsertSourceRun({ query } as never, 'run-1', 'source-1')).resolves.toBe('source-run-1');
    const sql = query.mock.calls[0]?.[0] as string;
    expect(sql).toContain('ON CONFLICT ("discoveryRunId","sourceId")');
    expect(sql).toContain('status=\'RUNNING\'');
  });

  it('records candidate observations idempotently for concurrent runs', async () => {
    const query = vi.fn().mockResolvedValue({ rows: [] });
    await recordObservation({ query } as never, 'run-1', 'candidate-1', 'APPROVED');
    const sql = query.mock.calls[0]?.[0] as string;
    expect(sql).toContain('ON CONFLICT ("discoveryRunId","candidateId")');
  });

  it('holds and releases a per-candidate advisory lock', async () => {
    const client = {
      query: vi.fn().mockResolvedValue({ rows: [] }),
      release: vi.fn()
    };
    const pool = { connect: vi.fn().mockResolvedValue(client) };
    await expect(withCandidateLock(pool as never, 'candidate-key', async () => 'done')).resolves.toBe('done');
    expect(client.query.mock.calls[0]?.[0]).toContain('pg_advisory_lock');
    expect(client.query.mock.calls[1]?.[0]).toContain('pg_advisory_unlock');
    expect(client.release).toHaveBeenCalledOnce();
  });

  it('preserves terminal imported candidates during reruns', async () => {
    const client = {
      query: vi.fn().mockResolvedValue({ rows: [] }),
      release: vi.fn()
    };
    const query = vi.fn()
      .mockResolvedValueOnce({ rows: [{ id: 'candidate-1', status: 'IMPORTED' }] })
      .mockResolvedValueOnce({ rows: [] });
    const pool = { connect: vi.fn().mockResolvedValue(client), query };
    const result = await processCandidate(
      pool as never,
      { add: vi.fn() } as never,
      { id: 'source-1', key: 'apple-podcasts', name: 'Apple', providerType: 'APPLE_PODCASTS', enabled: true, configuration: {} } as never,
      'run-2',
      { externalId: '123', title: 'Podcast', provider: 'apple-podcasts', feedUrl: 'https://example.com/feed.xml' }
    );
    expect(result).toBe('imported');
    expect(query).toHaveBeenCalledTimes(2);
    expect(query.mock.calls[1]?.[0]).toContain('discovery_run_candidates');
  });
});
