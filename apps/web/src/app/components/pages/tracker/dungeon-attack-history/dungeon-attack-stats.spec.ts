import { mondayFirstWeekday, summarizeAttacks, toDungeonAttacks } from './dungeon-attack-stats';

describe('dungeon attack stats', () => {
  const rows = [
    { kid: 1, position_x: 10, position_y: 20, attacked_at: '2026-01-02T10:00:00.000Z' },
    { kid: 1, position_x: 10, position_y: 20, attacked_at: '2026-01-03T11:00:00.000Z' },
    { kid: 2, position_x: 30, position_y: 40, attacked_at: '2026-01-01T09:00:00.000Z' },
  ];

  it('normalizes and sorts history rows', () => {
    const attacks = toDungeonAttacks(rows);
    expect(attacks[0].kid).toBe(1);
    expect(attacks[0].x).toBe(10);
    expect(attacks[2].kid).toBe(2);
  });

  it('summarizes totals, realms and repeated targets', () => {
    const summary = summarizeAttacks(toDungeonAttacks(rows), 30, new Date('2026-01-04T00:00:00.000Z').getTime());
    expect(summary.total).toBe(3);
    expect(summary.realmCounts.get(1)).toBe(2);
    expect(summary.targets[0].kid).toBe(1);
    expect(summary.targets[0].x).toBe(10);
    expect(summary.targets[0].y).toBe(20);
    expect(summary.targets[0].count).toBe(2);
  });

  it('starts the heatmap week on Monday', () => {
    expect(mondayFirstWeekday(new Date(2026, 0, 4))).toBe(6);
    expect(mondayFirstWeekday(new Date(2026, 0, 5))).toBe(0);
  });
});
