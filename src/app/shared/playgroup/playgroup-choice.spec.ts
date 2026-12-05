import { canSwitch, chooseActive, inviteTokenFrom, joinOutcome, parsePendingInvite, playgroupMark } from './playgroup-choice';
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

describe('parsePendingInvite', () => {
  it('lê token e aceite', () => {
    expect(parsePendingInvite('{"token":"k3Jd9xQ2pLmA","accepted":true}')).toEqual({ token: 'k3Jd9xQ2pLmA', accepted: true });
  });
  it('aceite ausente vale como não aceito', () => {
    expect(parsePendingInvite('{"token":"k3Jd9xQ2pLmA"}')).toEqual({ token: 'k3Jd9xQ2pLmA', accepted: false });
  });
  it('vazio, JSON quebrado ou token estranho vale como nenhum', () => {
    expect(parsePendingInvite(null)).toBeNull();
    expect(parsePendingInvite('{oops')).toBeNull();
    expect(parsePendingInvite('{"token":"../x"}')).toBeNull();
    expect(parsePendingInvite('{"token":123}')).toBeNull();
  });
});

describe('joinOutcome', () => {
  it('partida aberta: entra sem trocar o ativo, mesmo se já membro', () => {
    expect(joinOutcome(false, true)).toBe('kept-match');
    expect(joinOutcome(true, true)).toBe('kept-match');
  });
  it('já membro: só ativa', () => {
    expect(joinOutcome(true, false)).toBe('already');
  });
  it('novo: entra e ativa', () => {
    expect(joinOutcome(false, false)).toBe('joined');
  });
});
