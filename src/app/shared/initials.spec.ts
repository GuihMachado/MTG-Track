import { firstGrapheme } from './initials';

describe('firstGrapheme', () => {
  it('emoji simples fica inteiro', () => {
    expect(firstGrapheme('🐉 Dragão')).toBe('🐉');
  });

  it('emoji composto (família com ZWJ) fica inteiro', () => {
    expect(firstGrapheme('👨‍👩‍👧 Família')).toBe('👨‍👩‍👧');
  });

  it('letra vira maiúscula, com acento e espaço nas pontas', () => {
    expect(firstGrapheme('ana')).toBe('A');
    expect(firstGrapheme('  édgar ')).toBe('É');
  });

  it('vazio, só espaços ou ausente vira "?"', () => {
    expect(firstGrapheme('')).toBe('?');
    expect(firstGrapheme('   ')).toBe('?');
    expect(firstGrapheme(null)).toBe('?');
    expect(firstGrapheme(undefined)).toBe('?');
  });

  it('sem Intl.Segmenter, cai para o ponto de código inteiro', () => {
    const original = Intl.Segmenter;
    delete (Intl as { Segmenter?: unknown }).Segmenter;
    try {
      expect(firstGrapheme('🐉 Dragão')).toBe('🐉');
      expect(firstGrapheme('bia')).toBe('B');
    } finally {
      (Intl as { Segmenter?: unknown }).Segmenter = original;
    }
  });
});
