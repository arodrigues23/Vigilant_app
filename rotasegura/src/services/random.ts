/** PRNG determinístico (mulberry32) — garante seed reprodutível em demo e testes. */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let counter = 0;
/** Gerador de IDs curto e legível (não criptográfico). */
export function generateId(prefix: string, now: Date = new Date()): string {
  counter = (counter + 1) % 1_000_000;
  return `${prefix}-${now.getTime().toString(36)}-${counter.toString(36)}${Math.floor(Math.random() * 1296)
    .toString(36)
    .padStart(2, '0')}`;
}
