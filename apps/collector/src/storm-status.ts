export function stormScanComplete(failedTiles: number): boolean {
  return failedTiles === 0;
}

export interface StormCompletion {
  complete: boolean;
  failedTiles: number;
  saturatedTiles: number;
}

export function stormIncompleteMessage(scan: StormCompletion): string | null {
  if (scan.complete) return null;
  return `Storm scan incomplete: ${scan.failedTiles} failed tile(s), ${scan.saturatedTiles} saturated tile(s)`;
}

export function stormDelayMs(min: number, max: number, random = Math.random): number {
  const low = Math.max(0, Math.min(min, max));
  const high = Math.max(low, max);
  const step = Math.floor(Math.max(0, Math.min(1, random())) * (high - low + 1));
  return low + Math.min(high - low, step);
}
