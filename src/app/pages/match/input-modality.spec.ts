import { modalityOf, watchInputModality } from './input-modality';

describe('modalityOf', () => {
  it('Tab, setas, Enter e Espaço são teclado', () => {
    for (const key of ['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', ' ']) {
      expect(modalityOf({ type: 'keydown', key })).toBe('keyboard');
    }
  });

  it('outras teclas não dizem nada', () => {
    expect(modalityOf({ type: 'keydown', key: 'a' })).toBeNull();
    expect(modalityOf({ type: 'keydown', key: 'Escape' })).toBeNull();
    expect(modalityOf({ type: 'keydown', key: 'Shift' })).toBeNull();
  });

  it('pointerdown é ponteiro', () => {
    expect(modalityOf({ type: 'pointerdown' })).toBe('pointer');
  });
});

describe('watchInputModality', () => {
  it('liga com Tab, tira com toque e limpa ao sair', () => {
    const root = document.createElement('div');
    const stop = watchInputModality(document, root);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
    expect(root.dataset['input']).toBe('keyboard');
    document.dispatchEvent(new Event('pointerdown'));
    expect(root.dataset['input']).toBeUndefined();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    stop();
    expect(root.dataset['input']).toBeUndefined();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
    expect(root.dataset['input']).toBeUndefined();
  });
});
