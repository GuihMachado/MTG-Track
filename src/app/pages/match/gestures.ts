/**
 * Painel "Gestos da mesa" (pacote Mesa: leitura e acessibilidade). Abre só
 * pela fatia Gestos da rosca; nada aparece sozinho. Os textos são os da tabela
 * Textos de docs/ux/mesa-leitura.md.
 *
 * Cada pictograma é um traço único num viewBox 24×24, desenhado com stroke
 * (sem preenchimento), no mesmo tamanho dos ícones da rosca.
 */
export interface GestureLine {
  key: string;
  text: string;
  /** Path do pictograma, em traço (fill: none). */
  icon: string;
}

export const GESTURES_TITLE = 'Gestos da mesa';

export const GESTURE_LINES: readonly GestureLine[] = [
  {
    key: 'tap',
    text: 'Toque na direita do seu assento soma 1; na esquerda, tira 1.',
    // A placa do assento com − à esquerda e + à direita.
    icon: 'M4.5 5h15a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z M5.8 12h4.4 M13.8 12h4.4 M16 9.8v4.4',
  },
  {
    key: 'hold',
    text: 'Segure para somar ou tirar 5 de cada vez.',
    // Relógio: segurar é esperar.
    icon: 'M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16Z M12 9v4l2.5 1.5 M10 2h4',
  },
  {
    key: 'swipe-toward',
    text: 'Deslize na sua direção para ver veneno e outros contadores.',
    // Seta que desce até a borda de quem senta ali.
    icon: 'M12 3v13 M7.5 11.5 12 16l4.5-4.5 M6 20.5h12',
  },
  {
    key: 'swipe-side',
    text: 'Deslize de lado para o dano de comandante de cada oponente.',
    icon: 'M3.5 12h17 M7.5 8l-4 4 4 4 M16.5 8l4 4-4 4',
  },
  {
    key: 'undo',
    text: 'Toque na variação para desfazer.',
    icon: 'M8.5 5.5 4 10l4.5 4.5 M4 10h10a5 5 0 0 1 0 10h-3',
  },
  {
    key: 'double-tap',
    text: 'Toque duplo no centro da mesa passa o turno.',
    // Dois anéis de toque em volta do ponto.
    icon: 'M12 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z M12 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z',
  },
];
