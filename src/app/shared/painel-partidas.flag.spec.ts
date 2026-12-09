import { PAINEL_PARTIDAS_KEY, readPainelPartidas } from './painel-partidas.flag';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

describe('readPainelPartidas', () => {
  it('?painel=nova liga e grava no aparelho', () => {
    const storage = memoryStorage();
    expect(readPainelPartidas('?painel=nova', storage, false)).toBe(true);
    expect(storage.data.get(PAINEL_PARTIDAS_KEY)).toBe('nova');
  });

  it('?painel=antiga desliga e grava, mesmo com padrão ligado', () => {
    const storage = memoryStorage({ [PAINEL_PARTIDAS_KEY]: 'nova' });
    expect(readPainelPartidas('?painel=antiga', storage, true)).toBe(false);
    expect(storage.data.get(PAINEL_PARTIDAS_KEY)).toBe('antiga');
  });

  it('sem parâmetro, vale o que o aparelho guardou (sobrevive à recarga)', () => {
    expect(readPainelPartidas('', memoryStorage({ [PAINEL_PARTIDAS_KEY]: 'nova' }), false)).toBe(true);
    expect(readPainelPartidas('', memoryStorage({ [PAINEL_PARTIDAS_KEY]: 'antiga' }), true)).toBe(false);
  });

  it('sem parâmetro e sem nada guardado, vale o padrão do environment', () => {
    expect(readPainelPartidas('', memoryStorage(), false)).toBe(false);
    expect(readPainelPartidas('?outra=1', memoryStorage(), true)).toBe(true);
  });

  it('valor desconhecido no parâmetro é ignorado e não grava', () => {
    const storage = memoryStorage();
    expect(readPainelPartidas('?painel=talvez', storage, false)).toBe(false);
    expect(storage.data.size).toBe(0);
  });

  it('a chave da montagem (?montar=) não mexe na do painel', () => {
    const storage = memoryStorage();
    expect(readPainelPartidas('?montar=nova', storage, false)).toBe(false);
    expect(storage.data.size).toBe(0);
  });
});
