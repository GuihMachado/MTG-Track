import { canSwitch, chooseActive, inviteTokenFrom, playgroupMark } from './playgroup-choice';
import { PlaygroupSummary } from '../../models/playgroup.models';

const pg = (id: string, name = id): PlaygroupSummary => ({
  id, name, role: 'member', memberCount: 2, joinedAt: '2026-12-01T00:00:00Z',
});

describe('chooseActive', () => {
  it('mantém o guardado quando ele ainda está na lista', () => {
    expect(chooseActive('b', [pg('a'), pg('b')])).toBe('b');
  });
  it('cai no primeiro quando o guardado sumiu (removido ou apagado)', () => {
    expect(chooseActive('x', [pg('a'), pg('b')])).toBe('a');
  });
  it('sem guardado, o primeiro', () => {
    expect(chooseActive(null, [pg('a')])).toBe('a');
  });
  it('lista vazia = nenhum (estado sem playgroup)', () => {
    expect(chooseActive('a', [])).toBeNull();
  });
});

describe('canSwitch', () => {
  it('troca livre sem partida aberta', () => {
    expect(canSwitch('a', 'b', false)).toBe(true);
  });
  it('com partida aberta, outro playgroup é recusado', () => {
    expect(canSwitch('a', 'b', true)).toBe(false);
  });
  it('com partida aberta, tocar no próprio ativo não é troca', () => {
    expect(canSwitch('a', 'a', true)).toBe(true);
  });
});

describe('inviteTokenFrom', () => {
  it('extrai do link completo', () => {
    expect(inviteTokenFrom('https://mtg-track.app/convite/k3Jd9xQ2pLmA7vRt')).toBe('k3Jd9xQ2pLmA7vRt');
  });
  it('aceita link com barra, query e espaços em volta', () => {
    expect(inviteTokenFrom('  https://x.app/convite/abc_DEF-123456/?utm=wa ')).toBe('abc_DEF-123456');
  });
  it('aceita só o código', () => {
    expect(inviteTokenFrom('abc_DEF-123456')).toBe('abc_DEF-123456');
  });
  it('recusa texto que não é convite', () => {
    expect(inviteTokenFrom('oi, entra no grupo')).toBeNull();
    expect(inviteTokenFrom('https://x.app/outra/abc_DEF-123456')).toBeNull();
    expect(inviteTokenFrom('')).toBeNull();
  });
});

describe('playgroupMark', () => {
  it('primeira letra maiúscula', () => {
    expect(playgroupMark('  quinta do commander')).toBe('Q');
  });
  it('sem nome, interrogação', () => {
    expect(playgroupMark('')).toBe('?');
  });
});
