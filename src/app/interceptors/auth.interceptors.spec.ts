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
