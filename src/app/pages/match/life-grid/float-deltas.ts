/**
 * Deltas flutuantes de vida — camada puramente visual sobre a life-grid.
 * Toques na mesma janela agregam num único número (+1 → +3); ao fechar a
 * janela o float "voa" (leaving) e é removido no fim da animação.
 */
/**
 * O que o aviso conta: toque de vida/contador no próprio assento, ou um golpe
 * de comandante — `cmd-taken` em quem levou, `cmd-dealt` em quem bateu.
 * Cada tipo agrega e expira por conta própria.
 */
export type FloatKind = 'life' | 'cmd-taken' | 'cmd-dealt';

export interface LifeFloat {
  /** Id único para o track do template. */
  key: number;
  seatId: number;
  kind: FloatKind;
  /** Valor agregado com sinal (+3 / -5). */
  amount: number;
  /** true = tocando a animação de saída; não recebe mais toques. */
  leaving: boolean;
}

/**
 * Quanto o número fica parado depois do último toque, e também a janela em
 * que toques seguidos se somam. 2,5s dá tempo de a mesa inteira ler quanto o
 * golpe tirou (era 800ms e sumia antes de quem estava do outro lado olhar).
 */
export const FLOAT_WINDOW_MS = 2500;

/**
 * Soma o delta no float ativo (não-leaving) do assento, ou cria um novo com
 * `nextKey`. Se a soma zerar (+1 seguido de -1), o float some na hora.
 */
export function upsertFloat(
  list: LifeFloat[],
  seatId: number,
  delta: number,
  nextKey: number,
  kind: FloatKind = 'life',
): LifeFloat[] {
  const active = list.find(f => f.seatId === seatId && f.kind === kind && !f.leaving);

  if (!active) {
    return [...list, { key: nextKey, seatId, kind, amount: delta, leaving: false }];
  }

  const amount = active.amount + delta;
  if (amount === 0) {
    return list.filter(f => f.key !== active.key);
  }
  return list.map(f => (f.key === active.key ? { ...f, amount } : f));
}

/** Marca o float ativo do assento (daquele tipo) para a animação de saída. */
export function markLeaving(list: LifeFloat[], seatId: number, kind: FloatKind = 'life'): LifeFloat[] {
  return list.map(f => (f.seatId === seatId && f.kind === kind && !f.leaving ? { ...f, leaving: true } : f));
}

/** Remove um float (chamado no animationend da saída). */
export function removeFloat(list: LifeFloat[], key: number): LifeFloat[] {
  return list.filter(f => f.key !== key);
}
