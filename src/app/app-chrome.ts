/**
 * O que a casca do app (header, menu lateral, respiros) mostra em cada tela.
 * Pura: o construtor do App chama com a URL da carga — o header nasce certo,
 * sem o pulo de 56px — e o NavigationEnd chama de novo a cada navegação.
 */
export interface AppChrome {
  showHeader: boolean;
  /** Telas sem header que não são a mesa: o <main> desce o tanto do furo da câmera. */
  safeTop: boolean;
  /** Menu lateral + barra do desktop (a largura quem decide é o CSS). */
  showShell: boolean;
  /** Só na home o header fica sobre a arte do commander, sem barra. */
  overArt: boolean;
}

// Telas que desenham o próprio cabeçalho: login, cadastro, recuperar e criar
// PIN, mesa e nova partida (botão voltar, título e contador de lugares na
// própria tela).
// A coleção fica de fora de propósito: ela tem voltar e título próprios,
// mas o menu e o avatar do header valem lá também. Os filhos dela
// (importar, fichário) continuam em tela cheia.
const hiddenRoutes = [
  '/',
  '/register',
  '/recuperar-pin',
  '/criar-pin',
  '/convite',
  '/match',
  '/play',
  '/colecao/importar',
  '/colecao/edicao',
  '/decks',
];

// Estatísticas: a lista convive com o header (menu e avatar valem lá);
// só os detalhes (deck e confrontos) desenham o próprio cabeçalho com
// voltar. Lista separada porque aqui o pai mostra e SÓ os filhos escondem —
// em hiddenRoutes o pai esconderia junto.
const hiddenChildRoutes = ['/estatisticas', '/matchs'];

// Desktop (≥1024px): menu lateral e barra em todas as telas logadas, até nos
// detalhes que no celular escondem o header. Ficam de fora as telas de
// entrada e o par da mesa — nova partida e a partida são tela cheia em
// qualquer largura.
const bareRoutes = ['/', '/register', '/recuperar-pin', '/criar-pin', '/convite', '/match', '/play'];

// Telas de jogo que, com o playgroup vazio, viram página comum.
const gameRoutes = ['/dashboard', '/play', '/matchs', '/ranking', '/estatisticas', '/rules'];

const matches = (url: string, route: string) =>
  route === '/' ? url === '/' : url === route || url.startsWith(route + '/');

export function chromeFor(url: string, emptyPlaygroup: boolean): AppChrome {
  // Sem a query e sem o fragmento: /colecao?edicao=hob é a mesma tela que
  // /colecao, e ela desenha o próprio cabeçalho.
  const path = url.split(/[?#]/)[0] || '/';

  const shouldHide =
    hiddenRoutes.some((route) => matches(path, route)) ||
    hiddenChildRoutes.some((route) => path.startsWith(route + '/'));

  const bare = bareRoutes.some((route) => matches(path, route));

  // Estado vazio de playgroup: a tela de jogo vira uma página comum, com
  // header e menu — inclusive /play e os detalhes, que em uso normal são
  // tela cheia. Sem isso, no celular, o vazio ficaria sem navegação.
  const emptyGame = emptyPlaygroup && gameRoutes.some((route) => matches(path, route));

  const showHeader = emptyGame || !shouldHide;
  return {
    showHeader,
    safeTop: !showHeader && !matches(path, '/match'),
    showShell: emptyGame || !bare,
    overArt: !emptyGame && path.startsWith('/dashboard'),
  };
}
