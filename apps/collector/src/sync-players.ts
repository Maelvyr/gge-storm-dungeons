import { supabase } from './db';
import { env } from './env';
import { HighscorePlayer, pageOffsets, parseHighscoreEntry } from './highscore-pages';

const LT = 2;
const LID = 1;
const PAGE_SIZE = 10;
const PAGE_DELAY_MS = 150;

interface HighscoreResponse {
  return_code?: number | string;
  content?: { LR?: number; L?: unknown[] };
}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchPage(sv: number): Promise<HighscoreResponse> {
  if (!env.playerNamesUrl) throw new Error('PLAYER_NAMES_URL is not configured');
  const params = `"LT":${LT},"LID":${LID},"SV":"${sv}"`;
  const url = `${env.playerNamesUrl.replace(/\/+$/, '')}/${encodeURIComponent(params)}`;
  let lastError: unknown;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(20_000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = (await response.json()) as HighscoreResponse;
      if (String(payload.return_code ?? '0') !== '0') throw new Error(`return_code ${payload.return_code}`);
      return payload;
    } catch (error) {
      lastError = error;
      await sleep(500 * attempt);
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

async function main(): Promise<void> {
  const first = await fetchPage(1);
  const total = Number(first.content?.LR) || 0;
  if (total <= 0) throw new Error('highscore returned no entries');
  const players = new Map<number, HighscorePlayer>();
  const alliances = new Map<number, { id: number; name: string }>();
  let failedPages = 0;
  const offsets = pageOffsets(total, PAGE_SIZE);

  for (const [index, sv] of offsets.entries()) {
    try {
      const page = index === 0 ? first : await fetchPage(sv);
      for (const entry of page.content?.L ?? []) {
        const player = parseHighscoreEntry(entry);
        if (!player) continue;
        players.set(player.id, player);
        if (player.allianceId && player.allianceName) {
          alliances.set(player.allianceId, { id: player.allianceId, name: player.allianceName });
        }
      }
    } catch (error) {
      failedPages++;
      console.warn(`Page SV=${sv} failed:`, error instanceof Error ? error.message : error);
    }
    if (index > 0 && index % 100 === 0) {
      console.log(`Scanned ${index + 1}/${offsets.length} pages, ${players.size} players`);
    }
    await sleep(PAGE_DELAY_MS);
  }

  const now = new Date().toISOString();
  const allianceRows = [...alliances.values()].map((alliance) => ({ ...alliance, updated_at: now }));
  const playerRows = [...players.values()].map((player) => ({
    id: player.id,
    name: player.name,
    alliance_id: player.allianceId,
    level: player.level,
    legendary_level: player.legendaryLevel,
    might_current: player.might,
    updated_at: now,
  }));
  for (let index = 0; index < allianceRows.length; index += 500) {
    const { error } = await supabase.from('alliances').upsert(allianceRows.slice(index, index + 500));
    if (error) throw new Error(`alliances: ${error.message}`);
  }
  for (let index = 0; index < playerRows.length; index += 500) {
    const { error } = await supabase.from('players').upsert(playerRows.slice(index, index + 500));
    if (error) throw new Error(`players: ${error.message}`);
  }
  console.log(`Players synced: ${playerRows.length} (alliances: ${allianceRows.length}, failed pages: ${failedPages})`);
  if (failedPages > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error('Player sync failed:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
