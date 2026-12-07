import { MESA_ASSENTO_KEY, readMesaAssento } from './mesa-assento.flag';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

describe('readMesaAssento', () => {
  it('?mesa=nova liga e grava no aparelho', () => {
    const storage = memoryStorage();
    expect(readMesaAssento('?mesa=nova', storage, false)).toBe(true);
    expect(storage.data.get(MESA_ASSENTO_KEY)).toBe('nova');
  });

  it('?mesa=antiga desliga e grava, mesmo com padrão ligado', () => {
    const storage = memoryStorage({ [MESA_ASSENTO_KEY]: 'nova' });
    expect(readMesaAssento('?mesa=antiga', storage, true)).toBe(false);
    expect(storage.data.get(MESA_ASSENTO_KEY)).toBe('antiga');
  });

  it('sem parâmetro, vale o que o aparelho guardou (sobrevive à recarga)', () => {
    expect(readMesaAssento('', memoryStorage({ [MESA_ASSENTO_KEY]: 'nova' }), false)).toBe(true);
    expect(readMesaAssento('', memoryStorage({ [MESA_ASSENTO_KEY]: 'antiga' }), true)).toBe(false);
  });

  it('sem parâmetro e sem nada guardado, vale o padrão do environment', () => {
    expect(readMesaAssento('', memoryStorage(), false)).toBe(false);
    expect(readMesaAssento('?outra=1', memoryStorage(), true)).toBe(true);
  });

  it('valor desconhecido no parâmetro é ignorado e não grava', () => {
    const storage = memoryStorage();
    expect(readMesaAssento('?mesa=talvez', storage, false)).toBe(false);
    expect(storage.data.size).toBe(0);
  });
});
