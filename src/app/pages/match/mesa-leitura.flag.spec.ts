import { MESA_LEITURA_KEY, readMesaLeitura } from './mesa-leitura.flag';
import { MESA_ASSENTO_KEY } from './mesa-assento.flag';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

describe('readMesaLeitura', () => {
  it('?leitura=nova liga e grava no aparelho', () => {
    const storage = memoryStorage();
    expect(readMesaLeitura('?leitura=nova', storage, false)).toBe(true);
    expect(storage.data.get(MESA_LEITURA_KEY)).toBe('nova');
  });

  it('?leitura=antiga desliga e grava, mesmo com padrão ligado', () => {
    const storage = memoryStorage({ [MESA_LEITURA_KEY]: 'nova' });
    expect(readMesaLeitura('?leitura=antiga', storage, true)).toBe(false);
    expect(storage.data.get(MESA_LEITURA_KEY)).toBe('antiga');
  });

  it('sem parâmetro, vale o que o aparelho guardou (sobrevive à recarga)', () => {
    expect(readMesaLeitura('', memoryStorage({ [MESA_LEITURA_KEY]: 'nova' }), false)).toBe(true);
    expect(readMesaLeitura('', memoryStorage({ [MESA_LEITURA_KEY]: 'antiga' }), true)).toBe(false);
  });

  it('sem parâmetro e sem nada guardado, vale o padrão do environment', () => {
    expect(readMesaLeitura('', memoryStorage(), false)).toBe(false);
    expect(readMesaLeitura('?outra=1', memoryStorage(), true)).toBe(true);
  });

  it('valor desconhecido no parâmetro é ignorado e não grava', () => {
    const storage = memoryStorage();
    expect(readMesaLeitura('?leitura=talvez', storage, false)).toBe(false);
    expect(storage.data.size).toBe(0);
  });

  it('?mesa= e ?montar= não mexem nesta chave', () => {
    const storage = memoryStorage({ [MESA_LEITURA_KEY]: 'antiga' });
    expect(readMesaLeitura('?mesa=nova&montar=nova', storage, true)).toBe(false);
    expect(storage.data.get(MESA_LEITURA_KEY)).toBe('antiga');
    expect(storage.data.has(MESA_ASSENTO_KEY)).toBe(false);
    expect(storage.data.size).toBe(1);
  });
});
