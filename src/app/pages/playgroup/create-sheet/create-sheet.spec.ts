import { inviteLink, playgroupNameError } from './create-sheet';

describe('playgroupNameError', () => {
  it('aceita de 3 a 40 caracteres depois de aparar', () => {
    expect(playgroupNameError('Liga')).toBeNull();
    expect(playgroupNameError('  abc  ')).toBeNull();
    expect(playgroupNameError('x'.repeat(40))).toBeNull();
  });
  it('recusa curto, longo ou só espaços com a mesma mensagem', () => {
    const message = 'O nome precisa ter de 3 a 40 caracteres.';
    expect(playgroupNameError('Qu')).toBe(message);
    expect(playgroupNameError('   ')).toBe(message);
    expect(playgroupNameError('x'.repeat(41))).toBe(message);
  });
});

describe('inviteLink', () => {
  it('monta /convite/:token na origem do app', () => {
    expect(inviteLink('https://mtg-track.app', 'k3Jd9xQ2')).toBe('https://mtg-track.app/convite/k3Jd9xQ2');
  });
});
