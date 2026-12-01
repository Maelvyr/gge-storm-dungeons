export function toggleAttackedFort(attacked: readonly number[], isleId: number): number[] {
  return attacked.includes(isleId) ? attacked.filter((id) => id !== isleId) : [...attacked, isleId];
}

export function pruneAttackedForts(attacked: readonly number[], presentIsleIds: readonly number[]): number[] {
  const present = new Set(presentIsleIds);
  return attacked.filter((isleId) => present.has(isleId));
}
