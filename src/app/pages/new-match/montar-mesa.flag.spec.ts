import { MONTAR_MESA_KEY, readMontarMesa } from './montar-mesa.flag';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

describe('readMontarMesa', () => {
  it('?montar=nova liga e grava no aparelho', () => {
    const storage = memoryStorage();
    expect(readMontarMesa('?montar=nova', storage, false)).toBe(true);
    expect(storage.data.get(MONTAR_MESA_KEY)).toBe('nova');
  });

  it('?montar=antiga desliga e grava, mesmo com padrão ligado', () => {
    const storage = memoryStorage({ [MONTAR_MESA_KEY]: 'nova' });
    expect(readMontarMesa('?montar=antiga', storage, true)).toBe(false);
    expect(storage.data.get(MONTAR_MESA_KEY)).toBe('antiga');
  });

  it('sem parâmetro, vale o que o aparelho guardou (sobrevive à recarga)', () => {
    expect(readMontarMesa('', memoryStorage({ [MONTAR_MESA_KEY]: 'nova' }), false)).toBe(true);
    expect(readMontarMesa('', memoryStorage({ [MONTAR_MESA_KEY]: 'antiga' }), true)).toBe(false);
  });

  it('sem parâmetro e sem nada guardado, vale o padrão do environment', () => {
    expect(readMontarMesa('', memoryStorage(), false)).toBe(false);
    expect(readMontarMesa('?outra=1', memoryStorage(), true)).toBe(true);
  });

  it('valor desconhecido no parâmetro é ignorado e não grava', () => {
    const storage = memoryStorage();
    expect(readMontarMesa('?montar=talvez', storage, false)).toBe(false);
    expect(storage.data.size).toBe(0);
  });

  it('a chave da mesa (?mesa=) não mexe na da montagem', () => {
    const storage = memoryStorage();
    expect(readMontarMesa('?mesa=nova', storage, false)).toBe(false);
    expect(storage.data.size).toBe(0);
  });
});
