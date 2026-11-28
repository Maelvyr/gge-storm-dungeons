import { supabase } from './db';
import { env } from './env';

const HIGHSCORE_PARAMS = '"LT":1,"LID":1,"SV":"1"';

interface HighscorePlayer {
  OID?: number;
  N?: string;
  AID?: number;
  AN?: string;
  L?: number;
  LL?: number;
  MP?: number;
}

interface HighscoreEntry {
  L?: unknown[];
}

async function main(): Promise<void> {
  if (!env.playerNamesUrl) throw new Error('PLAYER_NAMES_URL is not configured');
  const url = `${env.playerNamesUrl.replace(/\/+$/, '')}/${encodeURIComponent(HIGHSCORE_PARAMS)}`;
  const response = await fetch(url, { headers: { accept: 'application/json' } });
  if (!response.ok) throw new Error(`hgh returned ${response.status}`);
  const payload = (await response.json()) as { content?: { L?: HighscoreEntry[] } };
  const entries = Array.isArray(payload.content?.L) ? payload.content.L : [];
  const players = new Map<number, Record<string, unknown>>();
  const alliances = new Map<number, Record<string, unknown>>();
  const now = new Date().toISOString();

  for (const entry of entries) {
    const player = entry.L?.[2] as HighscorePlayer | undefined;
    if (!player?.OID || !player.N) continue;
    const id = Number(player.OID);
    const allianceId = Number(player.AID) || null;
    if (allianceId && player.AN) {
      alliances.set(allianceId, { id: allianceId, name: player.AN, updated_at: now });
    }
    players.set(id, {
      id,
      name: player.N,
      alliance_id: allianceId,
      level: Number(player.L) || 0,
      legendary_level: Number(player.LL) || 0,
      might_current: Number(player.MP) || 0,
      updated_at: now,
    });
  }

  const allianceRows = [...alliances.values()];
  for (let index = 0; index < allianceRows.length; index += 500) {
    const { error } = await supabase.from('alliances').upsert(allianceRows.slice(index, index + 500));
    if (error) throw new Error(`alliances: ${error.message}`);
  }
  const playerRows = [...players.values()];
  for (let index = 0; index < playerRows.length; index += 500) {
    const { error } = await supabase.from('players').upsert(playerRows.slice(index, index + 500));
    if (error) throw new Error(`players: ${error.message}`);
  }
  console.log(`Players synced: ${playerRows.length} (alliances: ${allianceRows.length})`);
}

main().catch((error) => {
  console.error('Player sync failed:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
