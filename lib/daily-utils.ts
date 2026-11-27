export function formatElapsed(ms: number, fractions = false) {
  const value = Math.max(0, Math.floor(ms));
  const seconds = Math.floor(value / 1000);
  const time = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map((part) => String(part).padStart(2, "0")).join(":");
  return fractions ? `${time}.${String(Math.floor(value % 1000 / 10)).padStart(2, "0")}` : time;
}

export function countdownRemaining(deadline: number | null, pausedMs: number, now: number) {
  return Math.max(0, deadline === null ? pausedMs : deadline - now);
}

/** Rejection sampling keeps every outcome equally likely. */
export function randomBelow(limit: number, fill: (buffer: Uint32Array) => Uint32Array = (buffer) => crypto.getRandomValues(buffer)) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 0x100000000) throw new RangeError("Invalid random range");
  const cutoff = 0x100000000 - (0x100000000 % limit);
  const buffer = new Uint32Array(1);
  do { fill(buffer); } while (buffer[0] >= cutoff);
  return buffer[0] % limit;
}

export function shuffled<T>(items: readonly T[], random = randomBelow): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function parseNames(input: string) {
  return [...new Set(input.split(/\r?\n/).map((name) => name.trim()).filter(Boolean))];
}

export function makeGroups<T>(items: readonly T[], count: number, random = randomBelow) {
  if (!Number.isInteger(count) || count < 1 || count > items.length) throw new RangeError("Invalid group count");
  const groups: T[][] = Array.from({ length: count }, () => []);
  shuffled(items, random).forEach((item, index) => groups[index % count].push(item));
  return groups;
}
