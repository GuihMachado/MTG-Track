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

/** O que fazer com uma falha de encerramento. */
export type FinishFailure = 'offline' | 'conflict' | 'expired' | 'other';

/** Resultado de um envio da fila, para a mesa que ficou esperando. */
export interface FinishSettled {
  matchId: number;
  kind: 'sent' | 'conflict';
  /** "Vitória de Ana." / "Fechada sem vencedor." — o resultado gravado. */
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
  return 'other';
}

/** Falha de rede em qualquer chamada da mesa (abrir, salvar). */
export function isOffline(error: unknown): boolean {
  return finishFailure(error) === 'offline';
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
  private sending = false;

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
  }

  clear(): void {
    if (isPlatformBrowser(this.platformId)) localStorage.removeItem(FINISH_QUEUE_KEY);
    this.pending.set(null);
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
        // Sem rede ou sem sessão: fica guardado para a próxima tentativa.
        if (failure === 'offline' || failure === 'expired') return;
        this.clear();
        this.releaseTable(item.matchId);
        if (failure === 'conflict') {
          const result = closedResult(conflictWinner(error, item.names));
          // A mesa aberta mostra o próprio diálogo; fora dela, vai como aviso.
          const tableWaiting = this.settled.observed;
          this.settled.next({ matchId: item.matchId, kind: 'conflict', result });
          if (!tableWaiting) this.notify.error('Outro celular já encerrou esta partida', {
            description: `${result} Nada deste celular foi enviado.`,
          });
          return;
        }
        this.notify.apiError(error, { fallback: 'Não foi possível encerrar a partida.' });
      },
    });
  }
}
