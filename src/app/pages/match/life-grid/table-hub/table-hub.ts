import { ChangeDetectionStrategy, Component, DestroyRef, inject, input, output, signal } from '@angular/core';
import { TapClassifier } from './tap-gesture';
import { MesaAssentoFlag } from '../../mesa-assento.flag';

/**
 * Moeda do centro da mesa. Um toque abre a rosca de comandos (depois da
 * janela do toque duplo, para o menu nunca piscar); dois toques rápidos
 * passam o turno. O número na moeda é o turno da mesa.
 *
 * Mora fora da `life-grid` só para a folha de estilo dela caber no budget
 * por componente.
 */
@Component({
  selector: 'app-table-hub',
  standalone: true,
  template: `
    <button type="button" class="hub" (click)="tap.tap()"
            [attr.tabindex]="mesa.ligada() && asleep() ? -1 : null"
            [attr.aria-label]="'Turno ' + turn() + '. Toque para os comandos da mesa, toque duplo para passar o turno'">
      <span class="hub-halo" aria-hidden="true"></span>
      <!-- Um nó novo a cada turno: animação CSS toca de novo quando o
           elemento nasce, então dois turnos seguidos pulsam duas vezes. -->
      @for (key of bumps(); track key) {
        <span class="pulse" aria-hidden="true"></span>
      }
      <span class="turn" aria-hidden="true">{{ turn() }}</span>
      <span class="caps" aria-hidden="true">Turno</span>
      @if (unsaved()) {
        <span class="unsaved" aria-hidden="true"></span>
      }
    </button>
    @if (unsaved()) {
      <span class="sr-only" role="status">Mesa não salva. Sem conexão</span>
    }
    @for (key of bumps(); track key) {
      <span class="plus-one" aria-hidden="true">+1</span>
    }
  `,
  styleUrl: './table-hub.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.leitura]': 'mesa.ligada()' },
})
export class TableHub {
  /** Mesa nova: com ela vale o pacote Mesa (classe .leitura). */
  protected mesa = inject(MesaAssentoFlag);
  turn = input(1);
  /** Salvamento falhou (sem rede): ponto discreto na borda da moeda. */
  unsaved = input(false);
  /** Pacote Mesa: Quem venceu? aberto; o centro sai do ciclo do Tab. */
  asleep = input(false);

  open = output<void>();
  turnPass = output<void>();

  /** Chave do último pulso; vazio = nenhum em curso. */
  protected bumps = signal<number[]>([]);
  private bumpSeq = 0;

  protected tap = new TapClassifier(
    () => this.open.emit(),
    () => this.passTurn(),
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => this.tap.dispose());
  }

  private passTurn(): void {
    this.turnPass.emit();
    this.bumps.set([++this.bumpSeq]);
  }
}
