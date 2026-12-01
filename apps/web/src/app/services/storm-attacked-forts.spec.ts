import { pruneAttackedForts, stormFortKey, toggleAttackedFort } from './storm-attacked-forts';

describe('storm attacked forts', () => {
  it('uses the map position as the fort identity, not the level isle id', () => {
    const first = stormFortKey(614, 646);
    const second = stormFortKey(673, 633);

    expect(toggleAttackedFort([], first)).toEqual([first]);
    expect(toggleAttackedFort([], second)).toEqual([second]);
    expect(first).not.toBe(second);
  });

  it('toggles a fort mark on and off', () => {
    const key = stormFortKey(614, 646);
    const marked = toggleAttackedFort([], key);
    expect(marked).toEqual([key]);
    expect(toggleAttackedFort(marked, key)).toEqual([]);
  });

  it('keeps only forts that still exist in the current data', () => {
    const first = stormFortKey(614, 646);
    const second = stormFortKey(673, 633);
    expect(pruneAttackedForts([first, second], [first])).toEqual([first]);
  });
});
