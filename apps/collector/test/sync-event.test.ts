import assert from 'node:assert/strict';
import test from 'node:test';
import { publishSyncEvent } from '../src/sync-event';

test('publishes one event row for a scan key', async () => {
  const calls: unknown[] = [];
  const client = {
    from(table: string) {
      return {
        async upsert(value: unknown, options: unknown) {
          calls.push({ table, value, options });
          return { error: null };
        },
      };
    },
  };

  const ok = await publishSyncEvent('storm', client as never);
  assert.equal(ok, true);
  assert.equal(calls.length, 1);
  assert.match(JSON.stringify(calls[0]), /"table":"sync_events"/);
  assert.match(JSON.stringify(calls[0]), /"key":"storm"/);
});

test('returns false instead of failing the scan when the event cannot be published', async () => {
  const client = {
    from() {
      return {
        async upsert() {
          return { error: { message: 'sync_events unavailable' } };
        },
      };
    },
  };

  const ok = await publishSyncEvent('dungeons', client as never);
  assert.equal(ok, false);
});
