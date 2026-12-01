import { StormIsleState } from '../interfaces/empire-ranking';
import { resolveStormIsleState } from './storm-isle-filter';

describe('resolveStormIsleState', () => {
  it('maps Libre to the free database state', () => {
    expect(resolveStormIsleState(1)).toBe(StormIsleState.FREE);
  });

  it('maps Ocupada to the occupied database state', () => {
    expect(resolveStormIsleState(2)).toBe(StormIsleState.OCCUPIED);
  });

  it('maps Reapareciendo to the respawning database state', () => {
    expect(resolveStormIsleState(3)).toBe(StormIsleState.RESPAWNING);
  });

  it('maps Todos or no selection to no state filter', () => {
    expect(resolveStormIsleState(0)).toBeNull();
    expect(resolveStormIsleState(null)).toBeNull();
    expect(resolveStormIsleState(undefined)).toBeNull();
  });
});
