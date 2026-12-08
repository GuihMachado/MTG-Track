import { CanActivateFn, CanDeactivateFn, CanMatchFn, Router, Routes, UrlSegment } from '@angular/router';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { inject, PLATFORM_ID } from '@angular/core'; // <--- Importe PLATFORM_ID
import { isPlatformBrowser } from '@angular/common'; // <--- Importe isPlatformBrowser
import { SessionService } from './shared/session/session.service';
import { PlaygroupService } from './shared/playgroup/playgroup.service';

const authGuard: CanActivateFn = () => {
    const router = inject(Router);
    const platformId = inject(PLATFORM_ID);

    if (isPlatformBrowser(platformId)) {
        if (localStorage.getItem('auth-token')) {
        return true;
        }

        router.navigate(['/']); // rota de login é ''
        return false;
    }
    return true; 
};

/**
 * Criar PIN só com o passe do login pelo PIN do email (sessionStorage). Sem ele
 * a tela não tem o que gravar: volta para o login.
 */
const pinSetupGuard: CanActivateFn = () => {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return true;
    if (inject(SessionService).pinSetup()) return true;
    return inject(Router).createUrlTree(['/']);
};

const matchGuard: CanActivateFn = () => {
    const router = inject(Router);
    const platformId = inject(PLATFORM_ID);

    if (isPlatformBrowser(platformId)) {
        if (localStorage.getItem('matchId')) {
            return true;
        }

        router.navigate(['./play']);
        return false;
    }
    return true; 
};

/**
 * A mesa só se deixa quando a partida fecha. Toda saída legítima (encerrar,
 * partida inválida) apaga o `matchId` antes de navegar; a sessão expirada e o
 * "Ir ao painel" da tela Sem conexão saem com a mesa guardada; o que
 * chega aqui com a partida ainda aberta é o gesto de voltar do sistema — um
 * deslize lateral sem querer no meio do jogo. A navegação é recusada e o
 * `canceledNavigationResolution: 'computed'` (app.config) devolve o histórico
 * para onde estava.
 */
const stayAtTable: CanDeactivateFn<unknown> = () => {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return true;
    // Sessão expirada (Entrar) e "Ir ao painel" da própria mesa saem com a
    // mesa guardada: ela volta depois do login ou pela tela de Partidas.
    if (!localStorage.getItem('auth-token')) return true;
    if (inject(Router).currentNavigation()?.extras.state?.['leaveTable'] === true) return true;
    return !localStorage.getItem('matchId');
};

/** Telas de jogo: sem playgroup (com a chave ligada) mostram o estado vazio. */
const GAME_SCREENS = ['dashboard', 'play', 'matchs', 'ranking', 'estatisticas', 'rules'];

/**
 * Casa a rota do estado vazio só quando a API exige playgroup e a conta não
 * tem nenhum (RF-009). Espera a lista carregar; sem token, deixa a rota real
 * (e o authGuard dela) decidir.
 */
const noPlaygroupGuard: CanMatchFn = async () => {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return false;
    if (!localStorage.getItem('auth-token')) return false;
    const playgroups = inject(PlaygroupService);
    await playgroups.ready();
    return playgroups.empty();
};

const gameScreenMatcher = (segments: UrlSegment[]) =>
    segments.length && GAME_SCREENS.includes(segments[0].path)
        ? { consumed: segments }
        : null;

export const routes: Routes = [
    {
        path: '',
        component: Login
    },
    {
        path: 'register',
        component: Register
    },
    {
        path: 'recuperar-pin',
        // Sob demanda: telas de uso raro fora do bundle inicial, que está no limite.
        loadComponent: () => import('./pages/recover-pin/recover-pin').then(m => m.RecoverPin)
    },
    // Link de convite: aberto logado ou não (sem authGuard), sob demanda.
    {
        path: 'convite/:token',
        loadComponent: () => import('./pages/invite/invite').then(m => m.Invite)
    },
    {
        path: 'criar-pin',
        loadComponent: () => import('./pages/set-pin/set-pin').then(m => m.SetPin),
        canActivate: [pinSetupGuard]
    },
    // Antes das telas de jogo: com a chave ligada e sem playgroup, qualquer uma
    // delas (e os filhos) mostra o vazio. Sob demanda: só quem não tem grupo baixa.
    {
        matcher: gameScreenMatcher,
        canMatch: [noPlaygroupGuard],
        loadComponent: () => import('./shared/playgroup/no-playgroup').then(m => m.NoPlaygroup),
    },
    { 
        path: 'dashboard', 
        // Sob demanda, como as outras telas logadas: a entrada (login,
        // cadastro) não baixa o que só quem entrou usa (backlog #30).
        loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.Dashboard),
        canActivate: [authGuard]
    },
    {
        path: 'play',
        // Sob demanda: tela de fluxo (a maior do grupo de decks) que não
        // precisa pesar na primeira carga do app.
        loadComponent: () => import('./pages/new-match/new-match').then(m => m.NewMatch),
        canActivate: [authGuard]
    },
    {
        path: 'match',
        // Sob demanda: a mesa (grade, folha de comandos, diálogos) só pesa
        // para quem abre uma partida.
        loadComponent: () => import('./pages/match/match').then(m => m.Match),
        canActivate: [authGuard, matchGuard],
        canDeactivate: [stayAtTable]
    },
    // O detalhe é filho da lista: no desktop os dois dividem a tela (lista à
    // esquerda, partida à direita); no celular a lista se esconde e o detalhe
    // ocupa a tela, como antes. A URL não mudou: /matchs/:id.
    {
        path: 'matchs',
        loadComponent: () => import('./pages/matches/matches').then(m => m.Matches),
        canActivate: [authGuard],
        children: [
            {
                path: ':id',
                loadComponent: () =>
                    import('./pages/matches/match-detail/match-detail').then(m => m.MatchDetail),
            },
        ],
    },
    {
        path: 'ranking',
        loadComponent: () => import('./pages/ranking/ranking').then(m => m.Ranking),
        canActivate: [authGuard]
    },
    {
        path: 'cards',
        loadComponent: () => import('./pages/cards/cards').then(m => m.Cards),
        canActivate: [authGuard]
    },
    {
        path: 'rules',
        // Sob demanda: telas de consulta, fora do bundle inicial (no limite de 1,5 MB).
        loadComponent: () => import('./pages/house-rules/house-rules').then(m => m.Rules),
        canActivate: [authGuard]
    },
    {
        path: 'proxies',
        loadComponent: () => import('./pages/proxies/proxies').then(m => m.Proxies),
        canActivate: [authGuard]
    },
    // Gestão do playgroup ativo: tela de uso raro, sob demanda.
    {
        path: 'playgroup',
        loadComponent: () => import('./pages/playgroup/manage/manage').then(m => m.PlaygroupManage),
        canActivate: [authGuard]
    },
    {
        path: 'profile',
        loadComponent: () => import('./pages/profile/profile').then(m => m.Profile),
        canActivate: [authGuard]
    },
    {
        path: 'colecao',
        loadComponent: () => import('./pages/collection/collection').then(m => m.Collection),
        canActivate: [authGuard]
    },
    {
        path: 'colecao/importar',
        loadComponent: () => import('./pages/collection/import/import').then(m => m.CollectionImport),
        canActivate: [authGuard]
    },
    {
        path: 'colecao/edicao/:code',
        loadComponent: () => import('./pages/collection/set-binder/set-binder').then(m => m.SetBinder),
        canActivate: [authGuard]
    },
    // 'decks/novo' antes de 'decks/:id', senão "novo" vira id de deck.
    {
        path: 'decks/novo',
        loadComponent: () => import('./pages/decks/deck-edit/deck-edit').then(m => m.DeckEdit),
        canActivate: [authGuard]
    },
    {
        path: 'decks/:id/editar',
        loadComponent: () => import('./pages/decks/deck-edit/deck-edit').then(m => m.DeckEdit),
        canActivate: [authGuard]
    },
    {
        path: 'decks/:id',
        loadComponent: () => import('./pages/decks/deck-detail/deck-detail').then(m => m.DeckDetail),
        canActivate: [authGuard]
    },
    // Estatísticas por deck: o :commander é o deckKey normalizado, para o
    // link ser compartilhável e o voltar do navegador funcionar.
    // Deck e confrontos são filhos da lista, como em Partidas: lado a lado no
    // desktop, um por vez no celular.
    {
        path: 'estatisticas',
        loadComponent: () => import('./pages/stats/stats').then(m => m.Stats),
        canActivate: [authGuard],
        children: [
            // Sob demanda, como os outros detalhes: o bundle inicial está no teto.
            {
                path: ':commander',
                loadComponent: () => import('./pages/stats/deck-stats/deck-stats').then(m => m.DeckStatsPage),
            },
            {
                path: ':commander/confrontos',
                loadComponent: () => import('./pages/stats/matchups/matchups').then(m => m.Matchups),
            },
        ],
    }
];