import { describe, expect, it } from 'vitest';
import {
  applyCommanderDamage,
  firstCommanderName,
  CommanderDamage,
  COMMANDER_LETHAL,
  damageChips,
  damageLevel,
  isCommanderLethal,
  normalizeCommanderDamage,
  sameCommanderDamage,
  shortCommander,
} from './commander-damage';

describe('commander-damage', () => {
  it('normaliza chaves string e descarta fonte inválida, o próprio assento e zero', () => {
    const raw = { '2': 9, '3': 0, '1': 4, '99': 7, '4': 2.8, x: 3 };
    expect(normalizeCommanderDamage(raw, 1, [1, 2, 3, 4])).toEqual({ 2: 9, 4: 2 });
    expect(normalizeCommanderDamage(null, 1, [1, 2])).toEqual({});
    expect(normalizeCommanderDamage('lixo', 1, [1, 2])).toEqual({});
  });

  it('aplica dano com piso 0 e devolve o que mudou de fato', () => {
    const first = applyCommanderDamage({}, 2, 1);
    expect(first).toEqual({ damage: { 2: 1 }, applied: 1 });

    const back = applyCommanderDamage(first.damage, 2, -1);
    expect(back).toEqual({ damage: {}, applied: -1 });

    const floor = applyCommanderDamage({}, 2, -1);
    expect(floor.applied).toBe(0);
  });

  it('não mexe no objeto de entrada', () => {
    const damage = { 2: 5 };
    applyCommanderDamage(damage, 2, 3);
    expect(damage).toEqual({ 2: 5 });
  });

  it('elimina com 21 do mesmo comandante, não com a soma de dois', () => {
    expect(isCommanderLethal({ 2: 10, 3: 12 })).toBe(false);
    expect(isCommanderLethal({ 2: COMMANDER_LETHAL })).toBe(true);
    expect(isCommanderLethal(undefined)).toBe(false);
  });

  it('níveis do chip: aviso a partir de 15, letal em 21', () => {
    expect(damageLevel(14)).toBe('ok');
    expect(damageLevel(15)).toBe('warn');
    expect(damageLevel(21)).toBe('lethal');
  });

  it('um chip por fonte, do maior para o menor', () => {
    expect(damageChips({ 2: 4, 3: 17 })).toEqual([
      { sourceId: 3, value: 17, level: 'warn' },
      { sourceId: 2, value: 4, level: 'ok' },
    ]);
  });

  it('compara dano com chave número ou string, ignorando zeros', () => {
    expect(sameCommanderDamage({ 2: 5 }, { '2': 5, '3': 0 })).toBe(true);
    expect(sameCommanderDamage({ 2: 5 }, { 2: 6 })).toBe(false);
    expect(sameCommanderDamage(undefined, {})).toBe(true);
  });

  it('nome curto do comandante para a fatia', () => {
    expect(shortCommander("Atraxa, Praetors' Voice")).toBe('Atraxa');
    expect(shortCommander('Krenko')).toBe('Krenko');
    expect(shortCommander('')).toBe('');
  });
});

describe('C5.1 dano de comandante no assento: dano e vida no mesmo gesto', () => {
  // O que match.onSeatCommander faz com o resultado: vida = vida − aplicado.
  const hit = (seat: { life: number; damage: CommanderDamage }, delta: number) => {
    const { damage, applied } = applyCommanderDamage(seat.damage, 7, delta);
    return { seat: { life: seat.life - applied, damage }, applied };
  };

  it('+ soma 1 de dano e tira 1 de vida; − cura 1 e devolve 1', () => {
    const a = hit({ life: 40, damage: {} }, 1).seat;
    expect(a).toEqual({ life: 39, damage: { 7: 1 } });
    expect(hit(a, -1).seat).toEqual({ life: 40, damage: {} });
  });

  it('segurar aplica 5 de uma vez', () => {
    expect(hit({ life: 40, damage: { 7: 2 } }, 5).seat).toEqual({ life: 35, damage: { 7: 7 } });
  });

  it('o dano não fica negativo: curar além do zero devolve só o que havia', () => {
    const r = hit({ life: 38, damage: { 7: 2 } }, -5);
    expect(r.applied).toBe(-2);
    expect(r.seat).toEqual({ life: 40, damage: {} });
    expect(hit({ life: 40, damage: {} }, -1).applied).toBe(0);
  });

  it('desfazer a variação (+6) devolve dano e vida juntos', () => {
    const before: { life: number; damage: CommanderDamage } = { life: 30, damage: { 7: 4 } };
    let s = before;
    for (let i = 0; i < 6; i++) s = hit(s, 1).seat;
    expect(s).toEqual({ life: 24, damage: { 7: 10 } });
    expect(hit(s, -6).seat).toEqual(before);
  });
});

describe('firstCommanderName (mesa de 5 e 6)', () => {
  it('fica só com o primeiro nome, sem artigo nem epíteto', () => {
    expect(firstCommanderName('Edgar Markov')).toBe('Edgar');
    expect(firstCommanderName("Atraxa, Praetors' Voice")).toBe('Atraxa');
    expect(firstCommanderName('The Ur-Dragon')).toBe('Ur-Dragon');
    expect(firstCommanderName('Krenko')).toBe('Krenko');
    expect(firstCommanderName('')).toBe('');
    expect(firstCommanderName(null)).toBe('');
  });
});
