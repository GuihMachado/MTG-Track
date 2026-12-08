/**
 * Geometria da mesa em grade — substitui a rosca.
 *
 * A mesa tem sempre 2 colunas e ceil(n/2) linhas. Com número ímpar de
 * jogadores a última célula ocupa a linha inteira (uma mesa de 5 fica com
 * 4 quadrados e 1 retângulo).
 *
 * Cada jogador senta na lateral do celular correspondente à sua coluna, então
 * o conteúdo da célula gira ±90° para que ele leia o próprio número na
 * horizontal. A célula larga fica na leitura de quem está de frente (0°).
 */

export type SeatOrientation = 'left' | 'right' | 'up' | 'down';

export const MAX_SEATS = 6;

/** Posição da zona de toque dentro da célula, na orientação da tela. */
export type TapZone = 'zone-top' | 'zone-bottom' | 'zone-left' | 'zone-right';

export interface SeatSlot {
  index: number;
  /** Ocupa as duas colunas: a última célula quando o total é ímpar. */
  wide: boolean;
  orientation: SeatOrientation;
  /** Rotação do conteúdo, em graus. */
  rotation: number;
  /** Zona que subtrai vida — sempre à esquerda de quem está sentado ali. */
  minusZone: TapZone;
  /** Zona que soma vida — sempre à direita de quem está sentado ali. */
  plusZone: TapZone;
}

const ROTATION: Record<SeatOrientation, number> = {
  left: 90,
  right: -90,
  up: 180,
  down: 0,
};

/** Zonas na ordem [menos, mais], já do ponto de vista de quem senta ali. */
const ZONES: Record<SeatOrientation, [TapZone, TapZone]> = {
  left: ['zone-top', 'zone-bottom'],
  right: ['zone-bottom', 'zone-top'],
  down: ['zone-left', 'zone-right'],
  up: ['zone-right', 'zone-left'],
};

export function gridRows(count: number): number {
  const total = clampCount(count);
  // Mesa de 2 é a exceção: empilhada, não lado a lado.
  if (total === 2) return 2;
  return Math.ceil(total / 2);
}

function makeSlot(index: number, wide: boolean, orientation: SeatOrientation): SeatSlot {
  const [minusZone, plusZone] = ZONES[orientation];
  return { index, wide, orientation, rotation: ROTATION[orientation], minusZone, plusZone };
}

export function seatSlots(count: number): SeatSlot[] {
  const total = clampCount(count);

  // Dois jogadores ficam frente a frente ao longo do lado curto do celular:
  // uma faixa em cima (lendo de cabeça para baixo) e outra embaixo. Em duas
  // colunas cada um leria o próprio número deitado, que é o caso errado.
  if (total === 2) {
    return [makeSlot(0, true, 'up'), makeSlot(1, true, 'down')];
  }

  const lastIsWide = total % 2 === 1;

  return Array.from({ length: total }, (_, index) => {
    const wide = lastIsWide && index === total - 1;
    const orientation: SeatOrientation = wide ? 'down' : index % 2 === 0 ? 'left' : 'right';
    return makeSlot(index, wide, orientation);
  });
}

/**
 * Ordem dos assentos no sentido do relógio, como aparecem na tela, começando
 * no assento 1 (índice 0). Sai da mesma grade de `seatSlots`: o centro de cada
 * célula em volta do centro da mesa, pelo ângulo a partir do topo.
 * Ex.: 4 → [0, 1, 3, 2]; 6 → [0, 1, 3, 5, 4, 2].
 */
export function seatClockOrder(count: number): number[] {
  const total = clampCount(count);
  const rows = gridRows(total);
  const center = { x: 1, y: rows / 2 };
  const angles = seatSlots(total).map(slot => {
    const row = slot.wide ? (total === 2 ? slot.index : rows - 1) : Math.floor(slot.index / 2);
    const x = slot.wide ? 1 : (slot.index % 2) + 0.5;
    const y = row + 0.5;
    // Ângulo a partir do topo, no sentido do relógio (y cresce para baixo).
    return { index: slot.index, deg: (Math.atan2(x - center.x, center.y - y) * 180) / Math.PI };
  });
  const start = angles[0]?.deg ?? 0;
  return angles
    .map(a => ({ index: a.index, turn: (((a.deg - start) % 360) + 360) % 360 }))
    .sort((a, b) => a.turn - b.turn)
    .map(a => a.index);
}

/** Corpo do numeral em vmin — encolhe conforme a mesa enche. */
export function lifeFontSize(count: number): number {
  // Medido a 432×916 (celular comum): com 4 assentos o numeral girado ocupa
  // ~60% da largura da célula, e nome + chips ainda cabem ao lado.
  const sizes: Record<number, number> = { 1: 36, 2: 32, 3: 28, 4: 28, 5: 20, 6: 20 };
  return sizes[clampCount(count)] ?? 15;
}

function clampCount(count: number): number {
  if (!Number.isFinite(count) || count < 1) return 1;
  return Math.min(MAX_SEATS, Math.floor(count));
}

/**
 * Onde a ficha do centro (turno/menu) encosta no cabeçalho do assento, no
 * referencial de quem senta ali: no começo da linha, no fim, no meio, ou em
 * lugar nenhum. O cabeçalho vive na borda de cima do quadro do assento, que é
 * sempre a borda voltada para o meio da mesa — exatamente onde a ficha fica.
 */
export type HubSide = 'start' | 'end' | 'middle' | null;

export function hubSide(slot: SeatSlot, count: number): HubSide {
  const total = clampCount(count);
  const rows = gridRows(total);
  if (slot.wide) {
    // Mesa de 2 e a célula larga colada no centro: a ficha cai no meio da borda.
    const row = total === 2 ? slot.index : rows - 1;
    return total === 2 || row * 2 === rows ? 'middle' : null;
  }
  const row = Math.floor(slot.index / 2);
  // Altura do centro dentro da célula: 0 = borda de cima, 1 = de baixo (na tela).
  const y = rows / 2 - row;
  if (y < 0 || y > 1) return null;
  if (y === 0.5) return 'middle';
  // 'left' lê de cima para baixo; 'right' lê de baixo para cima.
  const atStart = slot.orientation === 'left' ? y === 0 : y === 1;
  return atStart ? 'start' : 'end';
}
