import { AppChrome, chromeFor } from './app-chrome';

const chrome = (showHeader: boolean, safeTop: boolean, showShell: boolean, overArt = false): AppChrome => ({
  showHeader,
  safeTop,
  showShell,
  overArt,
});

describe('chromeFor', () => {
  const cases: [string, AppChrome][] = [
    // Entrada: tela cheia, sem menu, com o respiro do furo da câmera.
    ['/', chrome(false, true, false)],
    ['/register', chrome(false, true, false)],
    ['/convite/x', chrome(false, true, false)],
    // Painel: header sobre a arte do commander.
    ['/dashboard', chrome(true, false, true, true)],
    // Mesa: tela cheia e sem respiro (a mesa cuida das bordas).
    ['/match', chrome(false, false, false)],
    ['/match/85', chrome(false, false, false)],
    // Nova partida: tela cheia com respiro.
    ['/play', chrome(false, true, false)],
    // Partidas: a lista tem header; o detalhe desenha o próprio, com o menu no desktop.
    ['/matchs', chrome(true, false, true)],
    ['/matchs/12', chrome(false, true, true)],
    ['/estatisticas', chrome(true, false, true)],
    ['/estatisticas/deck/3', chrome(false, true, true)],
    // A query não conta: /colecao?edicao=hob é a coleção, com header.
    ['/colecao?edicao=hob', chrome(true, false, true)],
    ['/colecao/edicao/hob', chrome(false, true, true)],
    ['/ranking#topo', chrome(true, false, true)],
  ];

  for (const [url, expected] of cases) {
    it(`${url} com playgroup`, () => expect(chromeFor(url, false)).toEqual(expected));
  }

  it('playgroup vazio: /play vira página comum, com header e menu', () => {
    expect(chromeFor('/play', true)).toEqual(chrome(true, false, true));
  });

  it('playgroup vazio: o painel perde a arte e o detalhe de partidas ganha header', () => {
    expect(chromeFor('/dashboard', true)).toEqual(chrome(true, false, true, false));
    expect(chromeFor('/matchs/12', true)).toEqual(chrome(true, false, true));
  });

  it('playgroup vazio não mexe na entrada nem na mesa', () => {
    expect(chromeFor('/', true)).toEqual(chrome(false, true, false));
    expect(chromeFor('/match/85', true)).toEqual(chrome(false, false, false));
  });
});
