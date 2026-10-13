import { describe, expect, it } from 'vitest';
import {
  applyCommanderDamage,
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
