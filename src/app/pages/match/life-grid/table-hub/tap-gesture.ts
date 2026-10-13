/**
 * Janela do toque duplo na moeda. O toque simples espera ela fechar antes de
 * abrir a rosca — assim o menu nunca pisca quando o toque era o primeiro de
 * dois (passar o turno).
 */
export const DOUBLE_TAP_MS = 280;

export interface TapTimers {
  set(fn: () => void, ms: number): unknown;
  clear(handle: unknown): void;
}

const browserTimers: TapTimers = {
  set: (fn, ms) => setTimeout(fn, ms),
  clear: handle => clearTimeout(handle as ReturnType<typeof setTimeout>),
};

/** Separa toque simples de duplo. Os timers são injetáveis para o teste. */
export class TapClassifier {
  private pending: unknown = null;

  constructor(
    private readonly onSingle: () => void,
    private readonly onDouble: () => void,
    private readonly windowMs = DOUBLE_TAP_MS,
    private readonly timers: TapTimers = browserTimers,
  ) {}

  tap(): void {
    if (this.pending !== null) {
      this.timers.clear(this.pending);
      this.pending = null;
      this.onDouble();
      return;
    }
    this.pending = this.timers.set(() => {
      this.pending = null;
      this.onSingle();
    }, this.windowMs);
  }

  dispose(): void {
    if (this.pending !== null) this.timers.clear(this.pending);
    this.pending = null;
  }
}
