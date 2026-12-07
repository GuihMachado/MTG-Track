import { describe, expect, it } from 'vitest';
import type { ActivatedRouteSnapshot } from '@angular/router';
import { buildBatch, randomSessionId, routePattern, trackingRefused, widthBucket } from './ux-events';

/** Cadeia mínima de snapshots: só o que routePattern lê. */
function chain(...paths: (string | undefined)[]): ActivatedRouteSnapshot {
  let child: ActivatedRouteSnapshot | null = null;
  for (const path of [...paths].reverse()) {
    child = { routeConfig: path === undefined ? null : { path }, firstChild: child } as unknown as ActivatedRouteSnapshot;
  }
  return child!;
}

describe('routePattern', () => {
  it('monta o padrão da rota, sem o id de verdade', () => {
    expect(routePattern(chain(undefined, '', 'matchs', ':id'))).toBe('/matchs/:id');
  });

  it('o token do convite nunca sai, só o parâmetro', () => {
    expect(routePattern(chain(undefined, 'convite/:token'))).toBe('/convite/:token');
  });

  it('a raiz vira /', () => {
    expect(routePattern(chain(undefined, ''))).toBe('/');
  });
});

describe('widthBucket', () => {
  it('segue as faixas do layout', () => {
    expect(widthBucket(375)).toBe('celular');
    expect(widthBucket(639)).toBe('celular');
    expect(widthBucket(640)).toBe('tablet');
    expect(widthBucket(1023)).toBe('tablet');
    expect(widthBucket(1024)).toBe('desktop');
  });
});

describe('trackingRefused', () => {
  it('respeita o Global Privacy Control e o Do Not Track', () => {
    expect(trackingRefused({ globalPrivacyControl: true })).toBe(true);
    expect(trackingRefused({ doNotTrack: '1' })).toBe(true);
    expect(trackingRefused({ doNotTrack: '0' })).toBe(false);
    expect(trackingRefused({})).toBe(false);
  });
});

describe('buildBatch', () => {
  it('manda a sessão e os eventos no formato da API', () => {
    const body = JSON.parse(
      buildBatch('abc12345', [{ name: 'pin_criado', route: '/criar-pin', at: 1, props: {} }]),
    );
    expect(body).toEqual({ session: 'abc12345', events: [{ name: 'pin_criado', route: '/criar-pin', at: 1, props: {} }] });
  });
});

describe('randomSessionId', () => {
  it('passa no formato que a API aceita e não se repete', () => {
    const a = randomSessionId();
    const b = randomSessionId();
    expect(a).toMatch(/^[0-9a-f-]{8,36}$/i);
    expect(a).not.toBe(b);
  });
});
