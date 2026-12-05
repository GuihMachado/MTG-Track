import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { authInterceptor } from '../../interceptors/auth.interceptors';
import { environment } from '../../../environments/environment';
import { PLAYGROUP_KEY, PlaygroupService } from './playgroup.service';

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
});
