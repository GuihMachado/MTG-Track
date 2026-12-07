import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TimeoutError } from 'rxjs';
import { vi } from 'vitest';
import {
  closedResult,
  conflictWinner,
  FINISH_QUEUE_KEY,
  FinishQueue,
  FinishSettled,
  finishFailure,
  keepsInQueue,
  parsePending,
  PendingFinish,
  queuedNotice,
  retryDelay,
} from './finish-queue';
import { environment } from '../../../environments/environment';
import { NotificationService } from '../../shared/notification/notification.service';

const item: PendingFinish = {
  matchId: 95,
  userId: 90,
  payload: { winnerId: 92, matchTimeInMinutes: 41 },
  winnerName: 'Carla',
  names: { '90': 'Ana', '92': 'Carla' },
  queuedAt: 1,
};

function httpError(status: number, error: unknown = null): HttpErrorResponse {
  return new HttpErrorResponse({ status, error });
}

describe('finish-queue · regras', () => {
  it('sem rede: status 0, 504 do service worker e o tempo de 10 s esgotado', () => {
    expect(finishFailure(httpError(0))).toBe('offline');
    expect(finishFailure(httpError(504))).toBe('offline');
    expect(finishFailure(new TimeoutError())).toBe('offline');
  });

  it('400 com closedAt é conflito; 400 sem ele é dado inválido', () => {
    expect(finishFailure(httpError(400, { message: 'x', winnerId: 90, closedAt: '2026-12-07' }))).toBe('conflict');
    expect(finishFailure(httpError(400, { message: 'winnerId inválido' }))).toBe('other');
    expect(finishFailure(httpError(401))).toBe('expired');
    expect(finishFailure(httpError(404))).toBe('other');
  });

  it('CR1.2 servidor indisponível ou playgroup recusado fica guardado; só recusa definitiva sai', () => {
    for (const status of [500, 502, 503, 403, 409, 429]) expect(keepsInQueue(finishFailure(httpError(status)))).toBe(true);
    expect(keepsInQueue(finishFailure(httpError(400, { message: 'winnerId inválido' })))).toBe(false);
    expect(keepsInQueue(finishFailure(httpError(404)))).toBe(false);
  });

  it('CR1.1 nova tentativa sobe de 5 s até 60 s e fica', () => {
    expect([0, 1, 2, 3, 4, 9].map(retryDelay)).toEqual([5000, 15000, 30000, 60000, 60000, 60000]);
  });

  it('resultado de lá pelo nome guardado na fila, ou sem vencedor', () => {
    expect(closedResult(conflictWinner(httpError(400, { winnerId: 90, closedAt: 'x' }), item.names))).toBe('Vitória de Ana.');
    expect(closedResult(conflictWinner(httpError(400, { winnerId: null, closedAt: 'x' }), item.names))).toBe('Fechada sem vencedor.');
  });

  it('aviso de encerrar sem rede é o do copy deck', () => {
    expect(queuedNotice('Bruno')).toBe('Vitória de Bruno guardada neste celular. Ela vai para o histórico quando a rede voltar.');
  });

  it('lê a fila guardada e recusa lixo', () => {
    expect(parsePending(JSON.stringify(item))).toEqual(item);
    expect(parsePending('{"matchId":"95"}')).toBeNull();
    expect(parsePending('não é json')).toBeNull();
    expect(parsePending(null)).toBeNull();
  });
});

describe('FinishQueue · envio', () => {
  let queue: FinishQueue;
  let backend: HttpTestingController;
  const url = `${environment.apiUrl}/match/finish/95`;

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('auth-token', 't');
    localStorage.setItem('user-id', '90');
    localStorage.setItem('matchId', '95');
    localStorage.setItem('match-seats', '{}');
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    queue = TestBed.inject(FinishQueue);
    backend = TestBed.inject(HttpTestingController);
    queue.enqueue(item);
  });

  afterEach(() => {
    queue.clear();
    backend.verify();
    localStorage.clear();
  });

  it('CR1.4 conflito avisa no painel; com a mesa da partida aberta, quem avisa é a mesa', () => {
    const notify = TestBed.inject(NotificationService);
    const spy = vi.spyOn(notify, 'error').mockReturnValue('x');
    const conflict = { message: 'Esta partida já foi encerrada.', winnerId: 90, closedAt: '2026-12-07T20:00:00Z' };
    queue.settled.subscribe(() => undefined);
    queue.watch(95);
    queue.flush();
    backend.expectOne(url).flush(conflict, { status: 400, statusText: 'Bad Request' });
    expect(spy).not.toHaveBeenCalled();
    queue.watch(null);
    queue.enqueue(item);
    queue.flush();
    backend.expectOne(url).flush(conflict, { status: 400, statusText: 'Bad Request' });
    expect(spy).toHaveBeenCalledWith('Outro celular já encerrou esta partida', { description: 'Vitória de Ana. Nada deste celular foi enviado.' });
  });

  it('200 manda o mesmo payload, limpa a fila e a mesa guardada', () => {
    const settled: FinishSettled[] = [];
    queue.settled.subscribe(done => settled.push(done));
    queue.flush();
    const req = backend.expectOne(url);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual(item.payload);
    req.flush({ message: 'ok' });
    expect(localStorage.getItem(FINISH_QUEUE_KEY)).toBeNull();
    expect(localStorage.getItem('matchId')).toBeNull();
    expect(settled).toEqual([{ matchId: 95, kind: 'sent', result: 'Vitória de Carla.' }]);
  });

  it('sem rede fica na fila para a próxima tentativa', () => {
    queue.flush();
    backend.expectOne(url).error(new ProgressEvent('error'), { status: 0 });
    expect(parsePending(localStorage.getItem(FINISH_QUEUE_KEY))).toEqual(item);
    expect(localStorage.getItem('matchId')).toBe('95');
  });

  it('conflito descarta a fila e diz o resultado de lá', () => {
    const settled: FinishSettled[] = [];
    queue.settled.subscribe(done => settled.push(done));
    queue.flush();
    backend.expectOne(url).flush(
      { message: 'Esta partida já foi encerrada.', winnerId: 90, closedAt: '2026-12-07T20:00:00Z' },
      { status: 400, statusText: 'Bad Request' },
    );
    expect(queue.pending()).toBeNull();
    expect(settled).toEqual([{ matchId: 95, kind: 'conflict', result: 'Vitória de Ana.' }]);
  });

  it('CR1.1 5xx guarda e tenta de novo sozinho, sem o evento online', () => {
    queue.clear();
    vi.useFakeTimers();
    try {
      queue.enqueue(item);
      queue.flush();
      backend.expectOne(url).flush({ message: 'acordando' }, { status: 503, statusText: 'Unavailable' });
      expect(queue.pending()).toEqual(item);
      vi.advanceTimersByTime(5_000);
      backend.expectOne(url).flush({ message: 'ok' });
      expect(queue.pending()).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('CR1.2/CR1.3 recusa definitiva destrava a mesa e não apaga a mesa guardada', () => {
    const settled: FinishSettled[] = [];
    queue.settled.subscribe(done => settled.push(done));
    queue.flush();
    backend.expectOne(url).flush({ message: 'winnerId não está na partida' }, { status: 400, statusText: 'Bad Request' });
    expect(queue.pending()).toBeNull();
    expect(localStorage.getItem('matchId')).toBe('95');
    expect(settled).toEqual([{ matchId: 95, kind: 'rejected', result: 'winnerId não está na partida' }]);
  });

  it('CR1.6 outra conta que entra não vê nem herda o item', () => {
    expect(queue.pendingOf(91)).toBeNull();
    expect(queue.pendingOf(90)).toEqual(item);
    queue.dropIfNotOwner(91);
    expect(queue.pending()).toBeNull();
    expect(localStorage.getItem(FINISH_QUEUE_KEY)).toBeNull();
  });

  it('outra conta neste celular não envia pela dona do encerramento', () => {
    localStorage.setItem('user-id', '91');
    queue.flush();
    backend.expectNone(url);
    expect(queue.pending()).toEqual(item);
  });

  it('sem sessão espera o login', () => {
    localStorage.removeItem('auth-token');
    queue.flush();
    backend.expectNone(url);
  });
});
