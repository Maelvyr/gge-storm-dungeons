import { StormIsleState } from '../interfaces/empire-ranking';

const FILTER_TO_STATE: Record<number, StormIsleState> = {
  1: StormIsleState.FREE,
  2: StormIsleState.OCCUPIED,
  3: StormIsleState.RESPAWNING,
};

/**
 * The isle selector uses 1/2/3 for Libre/Ocupada/Reapareciendo, while the view stores 0/1/2.
 * Zero (or no selection) means "all".
 */
export function resolveStormIsleState(filter: number | null | undefined): StormIsleState | null {
  if (filter === null || filter === undefined || filter === 0) return null;
  return FILTER_TO_STATE[filter] ?? null;
}
