import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { authInterceptor } from '../../interceptors/auth.interceptors';
import { environment } from '../../../environments/environment';
import { PLAYGROUP_KEY, PlaygroupService } from './playgroup.service';
import { NotificationService } from '../notification/notification.service';

/**
 * RV1.4: só uma resposta de `GET /playgroups` decide se a feature vale. Uma
 * falha passageira não pode tirar o X-Playgroup-Id das chamadas — senão a API
 * cairia no playgroup mais antigo e a partida seria gravada no errado.
 */
describe('PlaygroupService · carga da lista', () => {
  const LIST = `${environment.apiUrl}/playgroups`;
  const MATCH = `${environment.apiUrl}/match`;
  let http: HttpClient;
  let backend: HttpTestingController;
  let playgroups: PlaygroupService;

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    localStorage.setItem('auth-token', 'sessao');
    localStorage.setItem(PLAYGROUP_KEY, 'pg-guardado');
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    playgroups = TestBed.inject(PlaygroupService);
  });

  afterEach(() => {
    playgroups.clear();
    vi.useRealTimers();
    localStorage.clear();
  });

  async function loadAnswering(status: number): Promise<void> {
    const done = playgroups.load();
    backend.expectOne(LIST).flush({ message: 'x' }, { status, statusText: 'x' });
    await done;
  }

  it('503 no GET /playgroups: enforced continua indefinido e /match leva o ativo guardado', async () => {
    await loadAnswering(503);
    expect(playgroups.enforced()).toBeNull();

    http.get(MATCH).subscribe({ error: () => undefined });
    const req = backend.expectOne(MATCH);
    expect(req.request.headers.get('X-Playgroup-Id')).toBe('pg-guardado');
    req.flush([]);
  });

  it('depois da falha, pede a lista de novo e passa a valer a resposta', async () => {
    await loadAnswering(503);
    backend.expectNone(LIST);

    vi.advanceTimersByTime(2000);
    const retry = backend.expectOne(LIST);
    retry.flush({ enforced: true, playgroups: [{ id: 'pg-guardado', name: 'Mesa', role: 'member' }] });
    await vi.runAllTimersAsync();

    expect(playgroups.enforced()).toBe(true);
    expect(playgroups.activeId()).toBe('pg-guardado');
  });

  it('404 (API antiga, sem a rota): a feature não existe e /match sai sem o cabeçalho', async () => {
    await loadAnswering(404);
    expect(playgroups.enforced()).toBe(false);

    http.get(MATCH).subscribe();
    const req = backend.expectOne(MATCH);
    expect(req.request.headers.has('X-Playgroup-Id')).toBe(false);
    req.flush([]);
    vi.advanceTimersByTime(60000);
    backend.expectNone(LIST);
  });

  it('chave desligada na resposta: nada muda, sem cabeçalho', async () => {
    const done = playgroups.load();
    backend.expectOne(LIST).flush({ enforced: false, playgroups: [] });
    await done;
    expect(playgroups.enforced()).toBe(false);

    http.get(MATCH).subscribe();
    const req = backend.expectOne(MATCH);
    expect(req.request.headers.has('X-Playgroup-Id')).toBe(false);
    req.flush([]);
  });

  /**
   * RV2.3: removido do ativo com a lista fora do ar. Cada tela que abre manda
   * o id guardado, leva 403 not-a-member e dispara o lostAccess; sem a lista,
   * o id revogado não pode continuar no cabeçalho, senão vira laço de aviso
   * e navegação.
   */
  describe('perdeu o acesso com a lista falhando', () => {
    const NOT_A_MEMBER = { code: 'not-a-member', message: 'Você não faz parte deste playgroup.' };
    let warnings: ReturnType<typeof vi.spyOn>;
    let navigations: ReturnType<typeof vi.spyOn>;
    const sent: (string | null)[] = [];

    beforeEach(() => {
      sent.length = 0;
      warnings = vi.spyOn(TestBed.inject(NotificationService), 'warning').mockImplementation(() => undefined as never);
      navigations = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    });

    /** Responde as listas pendentes com 503 e deixa as promessas andarem (sem disparar as novas tentativas). */
    async function listDown(): Promise<void> {
      for (let i = 0; i < 5; i++) {
        for (const r of backend.match(LIST)) r.flush({ message: 'x' }, { status: 503, statusText: 'x' });
        await vi.advanceTimersByTimeAsync(0);
      }
    }

    /** Uma tela abre: GET /match, com 403 se o cabeçalho levar o id revogado. */
    async function screenOpens(): Promise<void> {
      http.get(MATCH).subscribe({ error: () => undefined });
      const req = backend.expectOne(MATCH);
      const id = req.request.headers.get('X-Playgroup-Id');
      sent.push(id);
      if (id === 'pg-guardado') req.flush(NOT_A_MEMBER, { status: 403, statusText: 'Forbidden' });
      else req.flush([]);
      await listDown();
    }

    it('com a lista já carregada: um aviso, cai no outro playgroup e não volta a mandar o revogado', async () => {
      const done = playgroups.load();
      backend.expectOne(LIST).flush({ enforced: true, playgroups: [
        { id: 'pg-guardado', name: 'Mesa', role: 'member' },
        { id: 'pg-outro', name: 'Quinta', role: 'member' },
      ] });
      await done;

      for (let i = 0; i < 4; i++) await screenOpens();

      expect(warnings).toHaveBeenCalledTimes(1);
      expect(warnings.mock.calls[0][1]).toEqual({ description: 'Agora você está em Quinta.' });
      expect(navigations.mock.calls.length).toBeLessThanOrEqual(1);
      expect(sent.slice(1)).toEqual(['pg-outro', 'pg-outro', 'pg-outro']);
      expect(playgroups.activeId()).toBe('pg-outro');
    });

    it('sem nenhuma lista ainda: um aviso, no máximo uma navegação, e /match sai sem o id revogado', async () => {
      await loadAnswering(503);

      for (let i = 0; i < 4; i++) await screenOpens();

      expect(warnings).toHaveBeenCalledTimes(1);
      expect(navigations.mock.calls.length).toBeLessThanOrEqual(1);
      expect(sent[0]).toBe('pg-guardado');
      expect(sent.slice(1)).toEqual([null, null, null]);
      expect(localStorage.getItem(PLAYGROUP_KEY)).toBeNull();
    });

    it('403 de outro playgroup (gestão, pelo id do caminho) não derruba o ativo válido', async () => {
      const done = playgroups.load();
      backend.expectOne(LIST).flush({ enforced: true, playgroups: [
        { id: 'pg-guardado', name: 'Mesa', role: 'member' },
        { id: 'pg-x', name: 'Quinta', role: 'member' },
      ] });
      await done;

      http.get(`${LIST}/pg-x`).subscribe({ error: () => undefined });
      backend.expectOne(`${LIST}/pg-x`).flush(NOT_A_MEMBER, { status: 403, statusText: 'Forbidden' });
      await listDown();

      expect(playgroups.activeId()).toBe('pg-guardado');
      expect(localStorage.getItem(PLAYGROUP_KEY)).toBe('pg-guardado');
      expect(playgroups.list().map(p => p.id)).toEqual(['pg-guardado']);
      expect(warnings).toHaveBeenCalledTimes(1);
      expect(warnings.mock.calls[0][0]).toBe('Você não faz mais parte de Quinta');
      await screenOpens();
      expect(sent).toEqual(['pg-guardado']);
    });

    it('B9: uma segunda perda real com a lista fora avisa de novo, sem navegar de novo', async () => {
      const done = playgroups.load();
      backend.expectOne(LIST).flush({ enforced: true, playgroups: [
        { id: 'pg-guardado', name: 'Mesa', role: 'member' },
        { id: 'pg-outro', name: 'Quinta', role: 'member' },
        { id: 'pg-terceiro', name: 'Liga', role: 'member' },
      ] });
      await done;

      await screenOpens();
      expect(playgroups.activeId()).toBe('pg-outro');
      http.get(MATCH).subscribe({ error: () => undefined });
      backend.expectOne(MATCH).flush(NOT_A_MEMBER, { status: 403, statusText: 'Forbidden' });
      await listDown();

      expect(warnings).toHaveBeenCalledTimes(2);
      expect(warnings.mock.calls.map((c: unknown[]) => c[0])).toEqual(['Você não faz mais parte de Mesa', 'Você não faz mais parte de Quinta']);
      expect(warnings.mock.calls[1][1]).toEqual({ description: 'Agora você está em Liga.' });
      expect(navigations).toHaveBeenCalledTimes(1);
      expect(playgroups.activeId()).toBe('pg-terceiro');
    });

    it('quando a lista volta, vale a resposta dela', async () => {
      await loadAnswering(503);
      await screenOpens();

      vi.advanceTimersByTime(2000);
      backend.expectOne(LIST).flush({ enforced: true, playgroups: [{ id: 'pg-novo', name: 'Liga', role: 'member' }] });
      await vi.advanceTimersByTimeAsync(0);

      expect(playgroups.enforced()).toBe(true);
      expect(playgroups.activeId()).toBe('pg-novo');
    });
  });
});
