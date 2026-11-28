export interface PreviousDungeonAttack {
  last_attacker_id: number | null;
  global_available_at: string | null;
}

export interface CurrentDungeonAttack {
  attacker_id: number | null;
  global_available_at: string;
}

const COOLDOWN_RESET_TOLERANCE_MS = 60_000;

/**
 * The game only exposes the last attacker and the remaining cooldown. We treat
 * a different attacker or a cooldown jump of more than one minute as a new hit.
 */
export function detectDungeonAttack(previous: PreviousDungeonAttack, current: CurrentDungeonAttack): boolean {
  if (!current.attacker_id) return false;
  if (!previous.last_attacker_id) return true;
  if (Number(previous.last_attacker_id) !== Number(current.attacker_id)) return true;
  if (!previous.global_available_at) return true;
  const previousEnd = new Date(previous.global_available_at).getTime();
  const currentEnd = new Date(current.global_available_at).getTime();
  if (!Number.isFinite(previousEnd) || !Number.isFinite(currentEnd)) return false;
  return currentEnd > previousEnd + COOLDOWN_RESET_TOLERANCE_MS;
}
