export interface HighscorePlayer {
  id: number;
  name: string;
  allianceId: number | null;
  allianceName: string | null;
  level: number;
  legendaryLevel: number;
  might: number;
}

export function pageOffsets(total: number, pageSize = 10): number[] {
  if (!Number.isFinite(total) || total <= 0 || pageSize <= 0) return [];
  const offsets: number[] = [];
  for (let offset = 1; offset <= total; offset += pageSize) offsets.push(offset);
  return offsets;
}

export function parseHighscoreEntry(entry: unknown): HighscorePlayer | null {
  if (!Array.isArray(entry) || entry.length < 3) return null;
  const object = entry[2] as Record<string, unknown> | undefined;
  if (!object) return null;
  const id = Number(object['OID']);
  const name = String(object['N'] ?? '').trim();
  if (!Number.isFinite(id) || id <= 0 || !name) return null;
  const allianceId = Number(object['AID']);
  return {
    id,
    name,
    allianceId: Number.isFinite(allianceId) && allianceId > 0 ? allianceId : null,
    allianceName: typeof object['AN'] === 'string' && object['AN'] ? object['AN'] : null,
    level: Number(object['L']) || 0,
    legendaryLevel: Number(object['LL']) || 0,
    might: Number(object['MP']) || 0,
  };
}
