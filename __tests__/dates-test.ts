import { addDays, capitalize, daysInMonth, formatLongDate, fromDateKey, startOfWeek, toDateKey } from '@/domain/dates';

describe('datas', () => {
  it('converte data em chave AAAA-MM-DD e de volta', () => {
    const date = new Date(2026, 0, 5);
    expect(toDateKey(date)).toBe('2026-01-05');
    expect(toDateKey(fromDateKey('2026-01-05'))).toBe('2026-01-05');
  });

  it('soma dias atravessando o mês e o ano', () => {
    expect(toDateKey(addDays(new Date(2026, 11, 31), 1))).toBe('2027-01-01');
    expect(toDateKey(addDays(new Date(2026, 2, 1), -1))).toBe('2026-02-28');
  });

  it('considera a segunda-feira como início da semana', () => {
    expect(toDateKey(startOfWeek(new Date(2026, 11, 2)))).toBe('2026-11-30');
    expect(toDateKey(startOfWeek(new Date(2026, 11, 6)))).toBe('2026-11-30');
  });

  it('calcula os dias do mês, incluindo ano bissexto', () => {
    expect(daysInMonth(2028, 1)).toBe(29);
    expect(daysInMonth(2026, 1)).toBe(28);
    expect(daysInMonth(2026, 11)).toBe(31);
  });

  it('formata a data por extenso em português', () => {
    expect(formatLongDate(new Date(2026, 11, 2))).toBe('quarta-feira, 2 de dezembro');
    expect(capitalize(formatLongDate(new Date(2026, 11, 2)))).toBe('Quarta-feira, 2 de dezembro');
  });
});
