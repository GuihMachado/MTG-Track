import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Subject, TimeoutError, timeout } from 'rxjs';
import { MatchService } from '../../services/match-service';
import { FinishMatchPayload } from '../../models/match.models';
import { NotificationService } from '../../shared/notification/notification.service';

/** Encerramento confirmado sem rede, esperando a rede voltar. Sobrevive a fechar o app. */
export const FINISH_QUEUE_KEY = 'finish-pendente';
/** Depois disso sem resposta, o encerramento vale como "sem rede" (states: Enviando). */
export const FINISH_TIMEOUT_MS = 10_000;
/** Chaves da mesa deste celular (as mesmas que a mesa limpa ao encerrar). */
const TABLE_KEYS = ['matchId', 'match-start', 'match-seats', 'match-starting-life', 'players', 'match-snapshot'];

export interface PendingFinish {
  matchId: number;
  /** Conta que encerrou: outra conta neste celular não envia por ela. */
  userId: number;
  payload: FinishMatchPayload;
  /** Nome de quem venceu; null = fechada sem vencedor. */
  winnerName: string | null;
  /** Nomes da mesa por userId, para dizer o resultado que outro celular gravou. */
  names: Record<string, string>;
  queuedAt: number;
}

/**
 * O que fazer com uma falha de encerramento. `retry`: o servidor não aceitou
 * agora (5xx, 403 de playgroup, 409, 429) — guarda e tenta de novo. `other`:
 * recusa definitiva (400 sem `closedAt`, 404) — a mesa destrava e avisa.
 */
export type FinishFailure = 'offline' | 'conflict' | 'expired' | 'retry' | 'other';
/** Novas tentativas da fila com o aparelho "online" (o Render acordando). */
export const FINISH_RETRY_MS = [5_000, 15_000, 30_000, 60_000];

/** Resultado de um envio da fila, para a mesa que ficou esperando. */
export interface FinishSettled {
  matchId: number;
  /** `rejected`: o servidor recusou de vez; a mesa destrava e pode tentar de novo. */
  kind: 'sent' | 'conflict' | 'rejected';
  /** "Vitória de Ana." / "Fechada sem vencedor." — o resultado gravado; na recusa, o motivo. */
  result: string;
}

export function parsePending(raw: string | null): PendingFinish | null {
  if (!raw) return null;
  try {
    const item = JSON.parse(raw) as Partial<PendingFinish> | null;
    if (!item || typeof item.matchId !== 'number' || typeof item.userId !== 'number' || !item.payload) return null;
    return {
      matchId: item.matchId,
      userId: item.userId,
      payload: item.payload,
      winnerName: item.winnerName ?? null,
      names: item.names ?? {},
      queuedAt: item.queuedAt ?? 0,
    };
  } catch {
    return null;
  }
}

/**
 * Sem rede: status 0 (o navegador não chegou), 504 (o service worker não
 * achou rede) ou o tempo de 10 s esgotado. O 400 de conflito traz `closedAt`
 * (fase 2 da API) — é o que separa "outro celular encerrou" de dado inválido.
 */
export function finishFailure(error: unknown): FinishFailure {
  if (error instanceof TimeoutError) return 'offline';
  if (!(error instanceof HttpErrorResponse)) return 'other';
  if (error.status === 0 || error.status === 504) return 'offline';
  if (error.status === 401) return 'expired';
  const body = error.error as { closedAt?: unknown } | null;
  if (error.status === 400 && body && typeof body === 'object' && 'closedAt' in body) return 'conflict';
  if (error.status >= 500 || error.status === 403 || error.status === 409 || error.status === 429) return 'retry';
  return 'other';
}

/** Falha de rede em qualquer chamada da mesa (abrir, salvar). */
export function isOffline(error: unknown): boolean {
  return finishFailure(error) === 'offline';
}

/** Encerramento que fica guardado no celular em vez de falhar na hora. */
export function keepsInQueue(failure: FinishFailure): boolean {
  return failure === 'offline' || failure === 'expired' || failure === 'retry';
}

/** Espera antes da tentativa `attempt` (0, 1, 2…): sobe até 60 s e fica. */
export function retryDelay(attempt: number): number {
  return FINISH_RETRY_MS[Math.min(attempt, FINISH_RETRY_MS.length - 1)]!;
}

/** Resultado gravado, como o copy deck escreve: "Vitória de Ana." ou "Fechada sem vencedor.". */
export function closedResult(winnerName: string | null | undefined): string {
  return winnerName ? `Vitória de ${winnerName}.` : 'Fechada sem vencedor.';
}

/** Vencedor que o 400 de conflito devolveu, pelo nome guardado na fila. */
export function conflictWinner(error: unknown, names: Record<string, string>): string | null {
  const body = error instanceof HttpErrorResponse ? (error.error as { winnerId?: number | null } | null) : null;
  const id = body?.winnerId;
  return id == null ? null : names[String(id)] ?? null;
}

/** Aviso de "Encerrar sem rede" (copy deck). */
export function queuedNotice(winnerName: string | null): string {
  return winnerName
    ? `Vitória de ${winnerName} guardada neste celular. Ela vai para o histórico quando a rede voltar.`
    : 'Partida fechada sem vencedor guardada neste celular. Ela vai para o histórico quando a rede voltar.';
}

/**
 * Fila de um encerramento só (uma mesa por celular). Reenvia ao voltar a
 * rede, ao abrir o app e depois do login; 200 limpa, conflito explica o
 * resultado de lá e também limpa — nada deste celular foi enviado.
 */
@Injectable({ providedIn: 'root' })
export class FinishQueue {
  private platformId = inject(PLATFORM_ID);
  private matches = inject(MatchService);
  private notify = inject(NotificationService);

  readonly pending = signal<PendingFinish | null>(null);
  /** A mesa travada escuta aqui para sair depois do envio. */
  readonly settled = new Subject<FinishSettled>();
  /** Partida cuja mesa está aberta esperando: ela mostra o próprio aviso. */
  private waitingTable: number | null = null;
  private sending = false;
  private attempt = 0;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    if (!isPlatformBrowser(this.platformId)) return;
    this.pending.set(parsePending(localStorage.getItem(FINISH_QUEUE_KEY)));
    window.addEventListener('online', () => this.flush());
  }

  pendingFor(matchId: number): PendingFinish | null {
    const item = this.pending();
    return item && item.matchId === matchId ? item : null;
  }

  enqueue(item: PendingFinish): void {
    if (!isPlatformBrowser(this.platformId)) return;
    localStorage.setItem(FINISH_QUEUE_KEY, JSON.stringify(item));
    this.pending.set(item);
    this.attempt = 0;
    this.scheduleRetry();
  }

  clear(): void {
    if (isPlatformBrowser(this.platformId)) localStorage.removeItem(FINISH_QUEUE_KEY);
    this.pending.set(null);
    this.attempt = 0;
    if (this.retryTimer) clearTimeout(this.retryTimer);
    this.retryTimer = null;
  }

  /** A mesa desta partida está aberta e mostra o resultado por conta própria. */
  watch(matchId: number | null): void {
    this.waitingTable = matchId;
  }

  /** Conta que entrou não vê nem herda o encerramento de outra. */
  dropIfNotOwner(userId: number): void {
    const item = this.pending();
    if (item && item.userId !== userId) this.clear();
  }

  /** Item da fila desta conta, para o painel. */
  pendingOf(userId: number): PendingFinish | null {
    const item = this.pending();
    return item && item.userId === userId ? item : null;
  }

  /** Próxima tentativa sozinha, mesmo sem o evento `online` (a rede pode nunca ter caído). */
  private scheduleRetry(): void {
    if (this.retryTimer || !this.pending()) return;
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null;
      this.attempt++;
      this.flush();
    }, retryDelay(this.attempt));
  }

  /** Partida resolvida no servidor: a mesa guardada dela não abre mais. */
  private releaseTable(matchId: number): void {
    if (Number(localStorage.getItem('matchId')) !== matchId) return;
    for (const key of TABLE_KEYS) localStorage.removeItem(key);
  }

  /** Tenta mandar o que está na fila. Sem sessão da mesma conta, espera. */
  flush(): void {
    const item = this.pending();
    if (!item || this.sending || !isPlatformBrowser(this.platformId)) return;
    if (!localStorage.getItem('auth-token') || Number(localStorage.getItem('user-id')) !== item.userId) return;

    this.sending = true;
    this.matches.finishMatch(item.matchId, item.payload).pipe(timeout(FINISH_TIMEOUT_MS)).subscribe({
      next: () => {
        this.sending = false;
        this.clear();
        this.releaseTable(item.matchId);
        const result = closedResult(item.winnerName);
        this.notify.success(item.winnerName ? `Vitória de ${item.winnerName} registrada.` : 'Partida fechada sem vencedor. Está no histórico, fora do ranking.');
        this.settled.next({ matchId: item.matchId, kind: 'sent', result });
      },
      error: (error: unknown) => {
        this.sending = false;
        const failure = finishFailure(error);
        // Sem rede, sem sessão ou servidor indisponível: fica guardado. A
        // sessão volta pelo login; o resto tenta de novo sozinho.
        if (keepsInQueue(failure)) {
          if (failure !== 'expired') this.scheduleRetry();
          return;
        }
        this.clear();
        // A mesa aberta mostra o próprio diálogo; fora dela, vai como aviso.
        const tableWaiting = this.waitingTable === item.matchId;
        if (failure === 'conflict') {
          this.releaseTable(item.matchId);
          const result = closedResult(conflictWinner(error, item.names));
          this.settled.next({ matchId: item.matchId, kind: 'conflict', result });
          if (!tableWaiting) this.notify.error('Outro celular já encerrou esta partida', {
            description: `${result} Nada deste celular foi enviado.`,
          });
          return;
        }
        // Recusa definitiva: a partida segue aberta e a mesa guardada fica
        // (o resultado volta a ser escolhido na mesa).
        const reason = this.notify.messageFrom(error, 'Não foi possível encerrar a partida.');
        this.settled.next({ matchId: item.matchId, kind: 'rejected', result: reason });
        this.notify.apiError(error, { fallback: 'Não foi possível encerrar a partida.' });
      },
    });
  }
}
