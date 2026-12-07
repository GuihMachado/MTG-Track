/**
 * Dano de comandante (regra 903.10a): quem leva 21 ou mais de dano de combate
 * do MESMO comandante ao longo da partida está fora. A conta é por par
 * comandante → jogador — 10 de um e 12 de outro não somam — e ganhar vida não
 * apaga nada. Na mesa o dano também sai da vida; quem desconta é a tela.
 */

/** Total de um mesmo comandante que elimina. */
export const COMMANDER_LETHAL = 21;
/** A partir daqui o chip acende em aviso. */
export const COMMANDER_WARN = 15;

/** Dano recebido por um assento, por jogador de origem (userId → total). */
export type CommanderDamage = Record<number, number>;

export type DamageLevel = 'ok' | 'warn' | 'lethal';

export interface DamageChip {
  sourceId: number;
  value: number;
  level: DamageLevel;
}

/**
 * Lê o que veio do localStorage ou do servidor (lá as chaves são string).
 * Fica só fonte válida, diferente do próprio assento, com inteiro > 0.
 */
export function normalizeCommanderDamage(
  raw: unknown,
  selfId: number,
  validIds: readonly number[],
): CommanderDamage {
  const out: CommanderDamage = {};
  if (!raw || typeof raw !== 'object') return out;
  const valid = new Set(validIds);

  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    const sourceId = Number(key);
    const amount = Math.trunc(Number(value));
    if (sourceId === selfId || !valid.has(sourceId)) continue;
    if (!Number.isFinite(amount) || amount <= 0) continue;
    out[sourceId] = amount;
  }
  return out;
}

/**
 * Soma `delta` ao dano de uma fonte, com piso 0. `applied` é o que mudou de
 * fato (no piso, −1 em 0 não aplica nada) — é ele que sai da vida.
 */
export function applyCommanderDamage(
  damage: CommanderDamage,
  sourceId: number,
  delta: number,
): { damage: CommanderDamage; applied: number } {
  const current = damage[sourceId] ?? 0;
  const next = Math.max(0, current + delta);
  const applied = next - current;
  if (applied === 0) return { damage, applied };

  const copy: CommanderDamage = { ...damage };
  if (next === 0) delete copy[sourceId];
  else copy[sourceId] = next;
  return { damage: copy, applied };
}

export function damageLevel(value: number): DamageLevel {
  if (value >= COMMANDER_LETHAL) return 'lethal';
  if (value >= COMMANDER_WARN) return 'warn';
  return 'ok';
}

export function isCommanderLethal(damage: CommanderDamage | null | undefined): boolean {
  return Object.values(damage ?? {}).some(value => value >= COMMANDER_LETHAL);
}

/** Um chip por fonte com dano, do mais perto dos 21 para o mais longe. */
export function damageChips(damage: CommanderDamage | null | undefined): DamageChip[] {
  return Object.entries(damage ?? {})
    .map(([key, value]) => ({ sourceId: Number(key), value, level: damageLevel(value) }))
    .filter(chip => chip.value > 0)
    .sort((a, b) => b.value - a.value || a.sourceId - b.sourceId);
}

export function sameCommanderDamage(
  a: Record<number | string, number> | null | undefined,
  b: Record<number | string, number> | null | undefined,
): boolean {
  const left = Object.entries(a ?? {}).filter(([, value]) => value > 0);
  const right = Object.entries(b ?? {}).filter(([, value]) => value > 0);
  if (left.length !== right.length) return false;
  const byKey = new Map(right.map(([key, value]) => [String(Number(key)), value]));
  return left.every(([key, value]) => byKey.get(String(Number(key))) === value);
}

/** "Atraxa, Praetors' Voice" → "Atraxa": o nome curto que cabe numa fatia. */
export function shortCommander(name: string | null | undefined): string {
  const head = (name ?? '').split(/,|\/\//)[0]!.trim();
  return head || (name ?? '').trim();
}

const LEADING_ARTICLE = /^(the|a|an)$/i;

/**
 * Só o primeiro nome do comandante, para a mesa de 5 e 6: "Edgar Markov" →
 * "Edgar", "Atraxa, Praetors' Voice" → "Atraxa", "The Ur-Dragon" → "Ur-Dragon"
 * (o artigo do começo não é nome).
 */
export function firstCommanderName(name: string | null | undefined): string {
  const words = shortCommander(name).split(/\s+/).filter(Boolean);
  const first = words.find((word, i) => !(i === 0 && words.length > 1 && LEADING_ARTICLE.test(word)));
  return first ?? '';
}
