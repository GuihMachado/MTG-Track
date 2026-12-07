import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { authInterceptor } from './auth.interceptors';
import { environment } from '../../environments/environment';

describe('authInterceptor · sessão deslizante', () => {
  let http: HttpClient;
  let backend: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    backend.verify();
    localStorage.clear();
  });

  it('troca o token guardado pelo que vem em X-Session-Token', () => {
    localStorage.setItem('auth-token', 'antigo');
    http.get(`${environment.apiUrl}/match`).subscribe();
    const req = backend.expectOne(`${environment.apiUrl}/match`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer antigo');
    req.flush([], { headers: { 'X-Session-Token': 'novo' } });
    expect(localStorage.getItem('auth-token')).toBe('novo');
  });

  it('sem o cabeçalho, mantém o token', () => {
    localStorage.setItem('auth-token', 'atual');
    http.get(`${environment.apiUrl}/match`).subscribe();
    backend.expectOne(`${environment.apiUrl}/match`).flush([]);
    expect(localStorage.getItem('auth-token')).toBe('atual');
  });

  it('não grava token renovado se a sessão foi encerrada no meio da chamada', () => {
    localStorage.setItem('auth-token', 'antigo');
    http.get(`${environment.apiUrl}/match`).subscribe();
    const req = backend.expectOne(`${environment.apiUrl}/match`);
    localStorage.removeItem('auth-token');
    req.flush([], { headers: { 'X-Session-Token': 'novo' } });
    expect(localStorage.getItem('auth-token')).toBeNull();
  });
});

describe('authInterceptor · sessão expirada no meio da partida', () => {
  let http: HttpClient;
  let backend: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    backend.verify();
    localStorage.clear();
  });

  it('com mesa aberta, a conta sai e a mesa fica guardada com a dona', () => {
    localStorage.setItem('auth-token', 'vencido');
    localStorage.setItem('user-id', '90');
    localStorage.setItem('matchId', '95');
    localStorage.setItem('match-seats', '{"matchId":95,"seats":[]}');
    http.put(`${environment.apiUrl}/match/95/table`, {}).subscribe({ error: () => undefined });
    backend.expectOne(`${environment.apiUrl}/match/95/table`).flush({ message: 'Token expirado' }, { status: 401, statusText: 'Unauthorized' });
    expect(localStorage.getItem('auth-token')).toBeNull();
    expect(localStorage.getItem('matchId')).toBe('95');
    expect(localStorage.getItem('match-seats')).toContain('95');
    expect(localStorage.getItem('match-owner')).toBe('90');
  });

  it('sem mesa aberta, limpa tudo como antes', () => {
    localStorage.setItem('auth-token', 'vencido');
    localStorage.setItem('user-id', '90');
    http.get(`${environment.apiUrl}/match`).subscribe({ error: () => undefined });
    backend.expectOne(`${environment.apiUrl}/match`).flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(localStorage.getItem('auth-token')).toBeNull();
    expect(localStorage.getItem('match-owner')).toBeNull();
  });
});

describe('authInterceptor · dois 401 juntos', () => {
  it('a segunda chamada não apaga a dona da mesa', () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpClient);
    const backend = TestBed.inject(HttpTestingController);
    localStorage.setItem('auth-token', 'vencido');
    localStorage.setItem('user-id', '90');
    localStorage.setItem('matchId', '95');
    http.put(`${environment.apiUrl}/match/95/table`, {}).subscribe({ error: () => undefined });
    http.post(`${environment.apiUrl}/events`, {}).subscribe({ error: () => undefined });
    backend.expectOne(`${environment.apiUrl}/match/95/table`).flush({}, { status: 401, statusText: 'Unauthorized' });
    backend.expectOne(`${environment.apiUrl}/events`).flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(localStorage.getItem('match-owner')).toBe('90');
    backend.verify();
    localStorage.clear();
  });
});
