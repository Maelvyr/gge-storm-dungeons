import { describe, expect, it } from 'vitest';
import { pruneAttackedForts, stormFortKey, toggleAttackedFort } from '../src/app/services/storm-attacked-forts';

describe('storm attacked forts', () => {
  it('keys marks by position, not by fort type', () => {
    expect(stormFortKey(656, 631)).toBe('656:631');
    expect(stormFortKey(656, 631)).not.toBe(stormFortKey(700, 631));
  });

  it('toggles a mark on and off', () => {
    const first = toggleAttackedFort([], '656:631');
    expect(first).toEqual(['656:631']);
    expect(toggleAttackedFort(first, '656:631')).toEqual([]);
  });

  it('prunes marks that are no longer present', () => {
    expect(pruneAttackedForts(['656:631', '700:600'], ['656:631'])).toEqual(['656:631']);
  });
});
