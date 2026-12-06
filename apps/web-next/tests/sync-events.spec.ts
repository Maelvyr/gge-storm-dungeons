import { describe, expect, it } from 'vitest';
import { shouldRefreshForSyncEvent } from '../src/app/services/sync-events';

describe('shouldRefreshForSyncEvent', () => {
  it('refreshes storm only for storm scans', () => {
    expect(shouldRefreshForSyncEvent('storm', 'storm')).toBe(true);
    expect(shouldRefreshForSyncEvent('dungeons', 'storm')).toBe(false);
  });

  it('refreshes dungeons only for dungeon scans', () => {
    expect(shouldRefreshForSyncEvent('dungeons', 'dungeons')).toBe(true);
    expect(shouldRefreshForSyncEvent('storm', 'dungeons')).toBe(false);
  });
});
