export function stormFortKey(positionX: number, positionY: number): string {
  return `${positionX}:${positionY}`;
}

export function toggleAttackedFort(attacked: readonly string[], fortKey: string): string[] {
  return attacked.includes(fortKey) ? attacked.filter((key) => key !== fortKey) : [...attacked, fortKey];
}

export function pruneAttackedForts(attacked: readonly string[], presentFortKeys: readonly string[]): string[] {
  const present = new Set(presentFortKeys);
  return attacked.filter((key) => present.has(key));
}
