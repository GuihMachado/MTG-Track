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
  /**
   * Mesa centrada no assento: o modo a que a variação se refere ('life',
   * 'poison', 'cmd:3'…) e o valor de antes do total, para desfazer com um toque.
   */
  mode?: string;
  before?: number;
  /** Desfeita: mostra "desfeito" até sair. */
  undone?: boolean;
}

/**
 * Quanto o número fica parado depois do último toque, e também a janela em
 * que toques seguidos se somam. 2,5s dá tempo de a mesa inteira ler quanto o
 * golpe tirou (era 800ms e sumia antes de quem estava do outro lado olhar).
 */
export const FLOAT_WINDOW_MS = 2500;

/**
 * Mesa centrada no assento: a variação fica 6 s depois da última mudança,
 * tempo para a mesa ler e para quem errou tocar nela e desfazer.
 */
export const FLOAT_WINDOW_SEAT_MS = 6000;
/** Quanto o "desfeito" fica no lugar da variação. */
export const UNDONE_MS = 2000;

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
  seat?: { mode: string; before: number },
): LifeFloat[] {
  let active = list.find(
    f => f.seatId === seatId && f.kind === kind && !f.leaving && !f.undone && f.mode === seat?.mode,
  );

  // O valor mudou por fora desde a variação (Recomeçar, Voltar ao jogo, a
  // mesa do servidor): ela não descreve mais o assento. Sai, e outra começa.
  if (active && seat && !undoStillValid(active, seat.before)) {
    list = list.filter(f => f.key !== active!.key);
    active = undefined;
  }

  if (!active) {
    const created: LifeFloat = { key: nextKey, seatId, kind, amount: delta, leaving: false };
    if (seat) Object.assign(created, { mode: seat.mode, before: seat.before });
    return [...list, created];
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

/**
 * Desfaz a variação: devolve o que reaplicar (o total ao contrário, e o valor
 * de antes do total) e marca o aviso como "desfeito". Variação já saindo ou já
 * desfeita não se desfaz de novo.
 */
/**
 * O desfazer ainda vale? A variação promete voltar a `before` a partir de
 * `before + amount`; se o valor mudou por fora (Recomeçar, Voltar ao jogo,
 * a mesa do servidor), desfazer gravaria um número de antes disso.
 */
export function undoStillValid(f: Pick<LifeFloat, 'before' | 'amount'>, current: number): boolean {
  return f.before === undefined || f.before + f.amount === current;
}

export function undoFloat(
  list: LifeFloat[],
  key: number,
): { list: LifeFloat[]; undo: { seatId: number; mode: string; amount: number; before: number } | null } {
  const target = list.find(f => f.key === key);
  if (!target || target.leaving || target.undone || target.mode === undefined || target.before === undefined) {
    return { list, undo: null };
  }
  return {
    list: list.map(f => (f.key === key ? { ...f, undone: true } : f)),
    undo: { seatId: target.seatId, mode: target.mode, amount: target.amount, before: target.before },
  };
}
