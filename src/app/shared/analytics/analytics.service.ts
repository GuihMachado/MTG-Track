import { DestroyRef, Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { onCLS, onINP, onLCP, type Metric } from 'web-vitals';
import { environment } from '../../../environments/environment';
import {
  buildBatch,
  QueuedUxEvent,
  randomSessionId,
  routePattern,
  trackingRefused,
  UxEventName,
  UxEventProps,
  widthBucket,
} from './ux-events';

const SESSION_KEY = 'ux-session';
const FLUSH_MS = 15_000;
const FLUSH_AT = 20;
/** O teto da API por lote. */
const MAX_BATCH = 50;

/**
 * Medição anônima de uso (docs/ux/metrics-mtg-track.md). Junta os eventos e
 * manda em lote por `sendBeacon`: sem cabeçalho de sessão (o interceptor de
 * login não passa por aqui), sem esperar resposta e sobrevivendo ao fechamento
 * da aba. Nada sai no servidor (SSR) nem de quem pediu para não ser rastreado.
 */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private platformId = inject(PLATFORM_ID);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  private readonly enabled =
    isPlatformBrowser(this.platformId) && typeof navigator !== 'undefined' && !trackingRefused(navigator);
  private readonly endpoint = `${environment.apiUrl}/events`;
  private queue: QueuedUxEvent[] = [];
  private timer: ReturnType<typeof setTimeout> | null = null;
  private session = '';
  private route: string | null = null;

  /** Liga a escuta de telas e de Web Vitals. Chamado uma vez, na subida do app. */
  init(): void {
    if (!this.enabled) return;
    this.session = this.readSession();

    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(() => {
        this.route = routePattern(this.router.routerState.snapshot.root);
        this.track('tela_vista', {
          instalado: matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches,
          largura: widthBucket(innerWidth),
        });
      });

    const report = (metric: Metric) =>
      this.track('web_vital', {
        metrica: metric.name as 'LCP' | 'INP' | 'CLS',
        valor: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
        nota: metric.rating,
        conexao: this.connectionType(),
      });
    onLCP(report);
    onINP(report);
    onCLS(report);

    const flushNow = () => this.flush();
    const onHide = () => {
      if (document.visibilityState === 'hidden') flushNow();
    };
    document.addEventListener('visibilitychange', onHide);
    addEventListener('pagehide', flushNow);
    this.destroyRef.onDestroy(() => {
      document.removeEventListener('visibilitychange', onHide);
      removeEventListener('pagehide', flushNow);
      flushNow();
    });
  }

  track<N extends UxEventName>(name: N, props: UxEventProps[N]): void {
    if (!this.enabled) return;
    this.queue.push({ name, route: this.route, at: Date.now(), props: props as QueuedUxEvent['props'] });
    if (this.queue.length >= FLUSH_AT) this.flush();
    else this.schedule();
  }

  private schedule(): void {
    if (this.timer) return;
    this.timer = setTimeout(() => this.flush(), FLUSH_MS);
  }

  private flush(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    while (this.queue.length > 0) {
      const body = buildBatch(this.session, this.queue.splice(0, MAX_BATCH));
      this.send(body);
    }
  }

  /** text/plain é o tipo que não pede preflight de CORS: o beacon não teria como responder. */
  private send(body: string): void {
    const blob = new Blob([body], { type: 'text/plain;charset=UTF-8' });
    if (typeof navigator.sendBeacon === 'function' && navigator.sendBeacon(this.endpoint, blob)) return;
    fetch(this.endpoint, { method: 'POST', body: blob, keepalive: true, mode: 'no-cors' }).catch(() => {
      // Medição é melhor esforço: perder um lote não pode virar erro na tela.
    });
  }

  private readSession(): string {
    try {
      const saved = sessionStorage.getItem(SESSION_KEY);
      if (saved) return saved;
      const fresh = randomSessionId();
      sessionStorage.setItem(SESSION_KEY, fresh);
      return fresh;
    } catch {
      return randomSessionId();
    }
  }

  private connectionType(): string {
    const connection = (navigator as Navigator & { connection?: { effectiveType?: string } }).connection;
    return connection?.effectiveType ?? 'desconhecida';
  }
}
