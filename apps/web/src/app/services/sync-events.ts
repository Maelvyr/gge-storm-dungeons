export type SyncEventKey = 'storm' | 'dungeons';

export function isSyncEventKey(value: unknown): value is SyncEventKey {
  return value === 'storm' || value === 'dungeons';
}

export function shouldRefreshForSyncEvent(event: unknown, page: SyncEventKey): boolean {
  return isSyncEventKey(event) && event === page;
}
