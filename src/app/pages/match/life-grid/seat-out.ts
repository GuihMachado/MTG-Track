/**
 * Assento fora na mesa centrada no assento: quem está fora, por quê, e como
 * volta ao jogo. Puro, para o spec cobrir os três gatilhos.
 */
import { COMMANDER_LETHAL, CommanderDamage, shortCommander } from '../commander-damage';

export const POISON_OUT = 10;

export interface OutInput {
  life: number;
  poison?: number;
  commanderDamage?: CommanderDamage;
}

export type OutCause = { kind: 'life' } | { kind: 'poison' } | { kind: 'commander'; sourceId: number };

/** Por que o assento está fora; null = no jogo. Vida vem primeiro, depois veneno, depois comandante. */
export function outCause(seat: OutInput): OutCause | null {
  if (seat.life <= 0) return { kind: 'life' };
  if ((seat.poison ?? 0) >= POISON_OUT) return { kind: 'poison' };
  const lethal = Object.entries(seat.commanderDamage ?? {})
    .filter(([, value]) => value >= COMMANDER_LETHAL)
    .sort((a, b) => b[1] - a[1])[0];
  return lethal ? { kind: 'commander', sourceId: Number(lethal[0]) } : null;
}

/**
 * Nome curto do comandante (copy deck, Content Model): o texto antes da
 * primeira vírgula, até 12 caracteres, depois reticências.
 */
export function shortName(commander: string | null | undefined, fallback = ''): string {
  const short = shortCommander(commander) || fallback;
  return short.length > 12 ? `${short.slice(0, 12).trimEnd()}…` : short;
}

/** "Vida 0" (ou "Vida −3"), "10 de veneno" ou "21 de Krenko". */
export function outReasonLabel(cause: OutCause, seat: OutInput, sourceCommander: (id: number) => string): string {
  switch (cause.kind) {
    case 'life':
      // Vida pode ficar negativa: o motivo mostra o valor real ("Vida −3").
      return `Vida ${seat.life < 0 ? `−${-seat.life}` : seat.life}`;
    case 'poison':
      return `${seat.poison ?? 0} de veneno`;
    case 'commander':
      return `${seat.commanderDamage?.[cause.sourceId] ?? COMMANDER_LETHAL} de ${shortName(sourceCommander(cause.sourceId))}`;
  }
}

/**
 * "Voltar ao jogo": devolve o assento com 1 de vida. Se o que tirou foi veneno
 * ou dano de comandante, eles descem ao último valor que não elimina (9 e 20),
 * senão o assento cairia fora de novo no mesmo instante.
 */
export function revived(seat: Required<OutInput>): Required<OutInput> {
  const commanderDamage: CommanderDamage = {};
  for (const [key, value] of Object.entries(seat.commanderDamage)) {
    commanderDamage[Number(key)] = Math.min(value, COMMANDER_LETHAL - 1);
  }
  return {
    life: Math.max(seat.life, 1),
    poison: Math.min(seat.poison, POISON_OUT - 1),
    commanderDamage,
  };
}
