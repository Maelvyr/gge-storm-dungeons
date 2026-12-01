import { pruneAttackedForts, toggleAttackedFort } from './storm-attacked-forts';

describe('storm attacked forts', () => {
  it('toggles a fort mark on and off', () => {
    const marked = toggleAttackedFort([], 42);
    expect(marked).toEqual([42]);
    expect(toggleAttackedFort(marked, 42)).toEqual([]);
  });

  it('keeps only forts that still exist in the current data', () => {
    expect(pruneAttackedForts([42, 43, 44], [42, 44])).toEqual([42, 44]);
  });
});
