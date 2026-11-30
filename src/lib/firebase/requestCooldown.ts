import "server-only";

const COOLDOWN_MS = 60_000;
const cooldownState = globalThis as typeof globalThis & {
  __awegiftFirestoreCooldowns?: Map<string, number>;
};
const cooldowns = (cooldownState.__awegiftFirestoreCooldowns ??= new Map());

export function isFirestoreRequestCoolingDown(scope: string): boolean {
  const until = cooldowns.get(scope) || 0;
  if (Date.now() < until) return true;
  cooldowns.delete(scope);
  return false;
}

export function pauseFirestoreRequests(scope: string): void {
  cooldowns.set(scope, Date.now() + COOLDOWN_MS);
}
