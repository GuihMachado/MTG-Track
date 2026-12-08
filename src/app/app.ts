import { Component, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { DOCUMENT, PlatformLocation, isPlatformBrowser } from '@angular/common';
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
import { chromeFor } from './app-chrome';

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
  
  // Semeados com a URL da carga (PlatformLocation vale antes do router ter
  // navegado): o header nasce certo para a primeira tela, sem aparecer e sumir
  // — o pulo de 56px da carga fria. O playgroup ainda não carregou aqui; a
  // semente supõe que não está vazio e o NavigationEnd corrige.
  private readonly initialChrome = chromeFor(inject(PlatformLocation).pathname, false);
  showHeader = signal(this.initialChrome.showHeader);
  /** Telas sem header que não são a mesa: o <main> desce o tanto do furo da câmera. */
  safeTop = signal(this.initialChrome.safeTop);
  /** Menu lateral + barra do desktop (a largura quem decide é o CSS). */
  showShell = signal(this.initialChrome.showShell);
  /** Só na home o header fica sobre a arte do commander, sem barra. */
  overArt = signal(this.initialChrome.overArt);

  constructor() {
    this.profile.load();
    void this.playgroups.load();
    this.finishQueue.flush();
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      effect(() => {
        const on = this.entrada.ligada();
        this.document.documentElement.classList.toggle('entrada-nova', on);
        // O Safari do iPhone só aplica :active (o botão afundando) se a página
        // escuta toque; um ouvinte vazio e passivo basta.
        if (on) this.document.addEventListener('touchstart', noop, { passive: true });
        else this.document.removeEventListener('touchstart', noop);
      });
    }
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      const chrome = chromeFor(String(event.urlAfterRedirects), this.playgroups.empty());
      this.showHeader.set(chrome.showHeader);
      this.safeTop.set(chrome.safeTop);
      this.showShell.set(chrome.showShell);
      this.overArt.set(chrome.overArt);
    });
  } 
}

function noop(): void {}
