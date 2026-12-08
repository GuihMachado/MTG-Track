import { Component, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmToasterImports } from '@spartan-ng/helm/sonner';
import { HeaderComponent } from './shared/header.component/header.component';
import { Sidebar } from './shared/sidebar/sidebar';
import { ThemeService } from './shared/theme/theme.service';
import { ProfileService } from './shared/profile/profile.service';
import { PlaygroupService } from './shared/playgroup/playgroup.service';
import { PlaygroupDialogs } from './shared/playgroup/playgroup-dialogs';
import { filter } from 'rxjs';
import { FinishQueue } from './pages/match/finish-queue';
import { EntradaAppFlag } from './shared/entrada-app.flag';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    HlmButtonImports,
    HlmToasterImports,
    HeaderComponent,
    Sidebar,
    PlaygroupDialogs
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('MTG-ui');

  private router = inject(Router);

  // O toast usa a paleta clara ou escura junto com o resto do app.
  protected theme = inject(ThemeService);
  // O header e o assento da nova partida leem o perfil daqui.
  private profile = inject(ProfileService);
  // Playgroup ativo: carregado junto com o perfil quando o app abre logado.
  protected playgroups = inject(PlaygroupService);
  // Encerramento que ficou guardado sem rede: o app aberto tenta mandar.
  private finishQueue = inject(FinishQueue);
  // Pacote Entrada e app inteiro: com a chave ligada, o <html> ganha a classe
  // entrada-nova, e o CSS global (botões, folhas, linha de partida) se pendura nela.
  private entrada = inject(EntradaAppFlag);
  private document = inject(DOCUMENT);
  
  // Telas que desenham o próprio cabeçalho: login, cadastro, recuperar e criar
  // PIN, mesa e nova partida (botão voltar, título e contador de lugares na
  // própria tela).
  // A coleção fica de fora de propósito: ela tem voltar e título próprios,
  // mas o menu e o avatar do header valem lá também. Os filhos dela
  // (importar, fichário) continuam em tela cheia.
  private hiddenRoutes = [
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
  private hiddenChildRoutes = ['/estatisticas', '/matchs'];

  // Desktop (≥1024px): menu lateral e barra em todas as telas logadas, até nos
  // detalhes que no celular escondem o header. Ficam de fora as telas de
  // entrada e o par da mesa — nova partida e a partida são tela cheia em
  // qualquer largura.
  private bareRoutes = ['/', '/register', '/recuperar-pin', '/criar-pin', '/convite', '/match', '/play'];

  showHeader = signal(true);
  /** Telas sem header que não são a mesa: o <main> desce o tanto do furo da câmera. */
  safeTop = signal(false);
  /** Menu lateral + barra do desktop (a largura quem decide é o CSS). */
  showShell = signal(false);
  /** Só na home o header fica sobre a arte do commander, sem barra. */
  overArt = signal(false);

  constructor() {
    this.profile.load();
    void this.playgroups.load();
    this.finishQueue.flush();
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      effect(() => this.document.documentElement.classList.toggle('entrada-nova', this.entrada.ligada()));
    }
    // Semeado antes do primeiro NavigationEnd: sem isso a home nasce com o
    // respiro do header e a arte "pula" 56px quando o evento chega.
    this.overArt.set(this.router.url.startsWith('/dashboard'));

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      // Sem a query e sem o fragmento: /colecao?edicao=hob é a mesma tela que
      // /colecao, e ela desenha o próprio cabeçalho.
      const currentUrl = String(event.urlAfterRedirects).split(/[?#]/)[0];

      const shouldHide = this.hiddenRoutes.some(route => {
        if (route === '/') {
          return currentUrl === '/';
        }
        return currentUrl === route || currentUrl.startsWith(route + '/');
      }) || this.hiddenChildRoutes.some(route => currentUrl.startsWith(route + '/'));

      const bare = this.bareRoutes.some(route =>
        route === '/' ? currentUrl === '/' : currentUrl === route || currentUrl.startsWith(route + '/'),
      );

      // Estado vazio de playgroup: a tela de jogo vira uma página comum, com
      // header e menu — inclusive /play e os detalhes, que em uso normal são
      // tela cheia. Sem isso, no celular, o vazio ficaria sem navegação.
      const emptyGame = this.playgroups.empty()
        && ['/dashboard', '/play', '/matchs', '/ranking', '/estatisticas', '/rules']
          .some(route => currentUrl === route || currentUrl.startsWith(route + '/'));

      this.showHeader.set(emptyGame || !shouldHide);
      this.safeTop.set(!(emptyGame || !shouldHide) && !(currentUrl === '/match' || currentUrl.startsWith('/match/')));
      this.showShell.set(emptyGame || !bare);
      this.overArt.set(!emptyGame && currentUrl.startsWith('/dashboard'));
    });
  } 
}
