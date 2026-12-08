import { ENTRADA_APP_KEY, readEntradaApp } from './entrada-app.flag';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

describe('readEntradaApp', () => {
  it('?entrada=nova liga e grava no aparelho', () => {
    const storage = memoryStorage();
    expect(readEntradaApp('?entrada=nova', storage, false)).toBe(true);
    expect(storage.data.get(ENTRADA_APP_KEY)).toBe('nova');
  });

  it('?entrada=antiga desliga e grava, mesmo com padrão ligado', () => {
    const storage = memoryStorage({ [ENTRADA_APP_KEY]: 'nova' });
    expect(readEntradaApp('?entrada=antiga', storage, true)).toBe(false);
    expect(storage.data.get(ENTRADA_APP_KEY)).toBe('antiga');
  });

  it('sem parâmetro, vale o que o aparelho guardou (sobrevive à recarga)', () => {
    expect(readEntradaApp('', memoryStorage({ [ENTRADA_APP_KEY]: 'nova' }), false)).toBe(true);
    expect(readEntradaApp('', memoryStorage({ [ENTRADA_APP_KEY]: 'antiga' }), true)).toBe(false);
  });

  it('sem parâmetro e sem nada guardado, vale o padrão do environment', () => {
    expect(readEntradaApp('', memoryStorage(), false)).toBe(false);
    expect(readEntradaApp('?outra=1', memoryStorage(), true)).toBe(true);
  });

  it('valor desconhecido no parâmetro é ignorado e não grava', () => {
    const storage = memoryStorage();
    expect(readEntradaApp('?entrada=talvez', storage, false)).toBe(false);
    expect(storage.data.size).toBe(0);
  });

  it('a chave da montagem (?montar=) não mexe nesta', () => {
    const storage = memoryStorage();
    expect(readEntradaApp('?montar=nova', storage, false)).toBe(false);
    expect(storage.data.size).toBe(0);
  });
});
