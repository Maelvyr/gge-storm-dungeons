import { isSyncEventKey, shouldRefreshForSyncEvent } from './sync-events';

describe('sync events', () => {
  it('recognizes only the known scan keys', () => {
    expect(isSyncEventKey('storm')).toBe(true);
    expect(isSyncEventKey('dungeons')).toBe(true);
    expect(isSyncEventKey('players')).toBe(false);
    expect(isSyncEventKey(null)).toBe(false);
  });

  it('refreshes only the active page dataset', () => {
    expect(shouldRefreshForSyncEvent('storm', 'storm')).toBe(true);
    expect(shouldRefreshForSyncEvent('dungeons', 'storm')).toBe(false);
    expect(shouldRefreshForSyncEvent('dungeons', 'dungeons')).toBe(true);
    expect(shouldRefreshForSyncEvent('storm', 'dungeons')).toBe(false);
  });
});
