import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { AnalyticsService } from '../analytics/analytics.service';
import { markSessionExpired } from '../http/session-expired';
import { NotificationService } from './notification.service';

describe('NotificationService.inlineMessage', () => {
  let service: NotificationService;
  let tracked: unknown[][];

  beforeEach(() => {
    tracked = [];
    TestBed.configureTestingModule({
      providers: [{ provide: AnalyticsService, useValue: { track: (...args: unknown[]) => tracked.push(args) } }],
    });
    service = TestBed.inject(NotificationService);
  });

  const http = (status: number, body: unknown = null) => new HttpErrorResponse({ status, error: body });

  it('byStatus vence o texto da API (PIN recusado)', () => {
    const msg = service.inlineMessage(http(401, { message: 'Credenciais inválidas' }), {
      fallback: 'Não foi possível entrar agora.',
      byStatus: { 401: 'E-mail ou PIN inválidos.' },
    });
    expect(msg).toBe('E-mail ou PIN inválidos.');
  });

  it('429: usa o texto que a API mandou', () => {
    expect(service.inlineMessage(http(429, { message: 'Muitas tentativas. Tente em 15 minutos.' }), { fallback: 'x' }))
      .toBe('Muitas tentativas. Tente em 15 minutos.');
  });

  it('sem rede (status 0): o texto de sempre para falta de conexão', () => {
    expect(service.inlineMessage(http(0), { fallback: 'Não foi possível concluir o cadastro.' }))
      .toBe('Sem conexão com o servidor. Tente de novo em instantes.');
  });

  it('inlineError: sem rede, o título já pede para tentar de novo e não ganha ajuda', () => {
    expect(service.inlineError(http(0), { fallback: 'x' }))
      .toEqual({ title: 'Sem conexão com o servidor. Tente de novo em instantes.' });
  });

  it('inlineError: falha sem corpo e sem texto conhecido ganha a ajuda', () => {
    expect(service.inlineError(http(504), { fallback: 'Não foi possível concluir o cadastro.' }))
      .toEqual({ title: 'Não foi possível concluir o cadastro.', help: 'Tente de novo em instantes.' });
  });

  it('inlineError: quando a API explicou, só o texto dela', () => {
    expect(service.inlineError(http(400, { message: 'E-mail inválido.' }), { fallback: 'x' }))
      .toEqual({ title: 'E-mail inválido.' });
  });

  it('inlineError: sessão derrubada pelo interceptor, nada a escrever', () => {
    const error = http(401);
    markSessionExpired(error);
    expect(service.inlineError(error, { fallback: 'x' })).toBeNull();
  });

  it('status sem texto conhecido e sem corpo: o fallback da tela', () => {
    expect(service.inlineMessage(http(418), { fallback: 'Não foi possível enviar o PIN agora.' }))
      .toBe('Não foi possível enviar o PIN agora.');
  });

  it('sessão que o interceptor já derrubou: nada a escrever, nada a contar', () => {
    const error = http(401);
    markSessionExpired(error);
    expect(service.inlineMessage(error, { fallback: 'x' })).toBeNull();
    expect(tracked).toEqual([]);
  });

  it('conta o erro mostrado como o aviso conta (só o status)', () => {
    service.inlineMessage(http(500), { fallback: 'x' });
    expect(tracked).toEqual([['erro_mostrado', { status: 500 }]]);
  });
});
