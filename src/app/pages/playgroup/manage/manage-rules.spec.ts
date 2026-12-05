import { PlaygroupMemberView } from '../../../models/playgroup.models';
import { deleteNameMatches, memberActions, sinceLabel, sortMembers, transferCandidates } from './manage-rules';

const m = (id: number, role: PlaygroupMemberView['role'], joinedAt = '2026-03-10T12:00:00Z'): PlaygroupMemberView => ({
  id, name: `P${id}`, avatar: null, role, joinedAt,
});

describe('memberActions', () => {
  it('dono: promove membro, rebaixa admin, transfere e remove; nada em si mesmo', () => {
    expect(memberActions('owner', 1, m(2, 'member'))).toEqual(['promote', 'transfer', 'remove']);
    expect(memberActions('owner', 1, m(3, 'admin'))).toEqual(['demote', 'transfer', 'remove']);
    expect(memberActions('owner', 1, m(1, 'owner'))).toEqual([]);
  });
  it('admin: só remove membro comum; nada no dono nem em outro admin', () => {
    expect(memberActions('admin', 3, m(2, 'member'))).toEqual(['remove']);
    expect(memberActions('admin', 3, m(4, 'admin'))).toEqual([]);
    expect(memberActions('admin', 3, m(1, 'owner'))).toEqual([]);
  });
  it('membro: nenhuma ação', () => {
    expect(memberActions('member', 2, m(5, 'member'))).toEqual([]);
  });
});

describe('sortMembers', () => {
  it('dono, admins, membros; por data de entrada dentro do papel', () => {
    const list = [m(5, 'member', '2026-01-01T00:00:00Z'), m(2, 'admin', '2026-05-01T00:00:00Z'), m(1, 'owner', '2026-06-01T00:00:00Z'), m(4, 'member', '2025-12-01T00:00:00Z')];
    expect(sortMembers(list).map(x => x.id)).toEqual([1, 2, 4, 5]);
  });
});

describe('sinceLabel', () => {
  it('mês abreviado e ano; Você na própria linha', () => {
    expect(sinceLabel(m(2, 'member', '2026-03-10T12:00:00Z'), 1)).toBe('Desde mar 2026');
    expect(sinceLabel(m(1, 'owner'), 1)).toBe('Você');
  });
});

describe('transferCandidates', () => {
  it('todos menos o dono, admins primeiro', () => {
    expect(transferCandidates([m(1, 'owner'), m(4, 'member'), m(2, 'admin')], 1).map(x => x.id)).toEqual([2, 4]);
  });
});

describe('deleteNameMatches', () => {
  it('nome exato, aparando as pontas; maiúsculas contam', () => {
    expect(deleteNameMatches(' Magicria ', 'Magicria')).toBe(true);
    expect(deleteNameMatches('magicria', 'Magicria')).toBe(false);
    expect(deleteNameMatches('Magic', 'Magicria')).toBe(false);
  });
});
