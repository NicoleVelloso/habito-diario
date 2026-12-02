import {
  bestStreak,
  currentStreak,
  dayProgress,
  dayStatus,
  describeDays,
  habitsForDate,
  monthCalendar,
  toggleCompletion,
  validateHabit,
  weekProgress,
  type Completions,
  type Habit,
} from '@/domain/habits';

// Semana de referência: segunda 30/11/2026 a domingo 06/12/2026. "Hoje" é quarta, 02/12.
const today = new Date(2026, 11, 2);

const daily: Habit = { id: 'agua', name: 'Beber água', color: '#000', days: [0, 1, 2, 3, 4, 5, 6], createdAt: '2026-11-01' };
const weekdays: Habit = { id: 'ler', name: 'Ler', color: '#000', days: [1, 2, 3, 4, 5], createdAt: '2026-11-01' };
const weekend: Habit = { id: 'correr', name: 'Correr', color: '#000', days: [0, 6], createdAt: '2026-11-01' };

describe('validateHabit', () => {
  it('exige nome e pelo menos um dia', () => {
    expect(validateHabit({ name: '   ', color: '#000', days: [] })).toEqual({
      name: 'Dê um nome ao hábito.',
      days: 'Escolha pelo menos um dia da semana.',
    });
  });

  it('aceita um hábito válido', () => {
    expect(validateHabit({ name: 'Meditar', color: '#000', days: [1] })).toEqual({});
  });

  it('limita o nome a 40 caracteres', () => {
    expect(validateHabit({ name: 'a'.repeat(41), color: '#000', days: [1] }).name).toBeDefined();
  });
});

describe('programação dos hábitos', () => {
  it('mostra só os hábitos programados para o dia', () => {
    expect(habitsForDate([daily, weekdays, weekend], today).map((h) => h.id)).toEqual(['agua', 'ler']);
    expect(habitsForDate([daily, weekdays, weekend], new Date(2026, 11, 5)).map((h) => h.id)).toEqual([
      'agua',
      'correr',
    ]);
  });

  it('não programa um hábito antes da data de criação', () => {
    const novo: Habit = { ...daily, createdAt: '2026-12-02' };
    expect(habitsForDate([novo], new Date(2026, 11, 1))).toHaveLength(0);
    expect(habitsForDate([novo], today)).toHaveLength(1);
  });
});

describe('toggleCompletion', () => {
  it('marca e desmarca um dia sem alterar o objeto original', () => {
    const empty: Completions = {};
    const marked = toggleCompletion(empty, 'agua', '2026-12-02');
    expect(marked.agua).toEqual(['2026-12-02']);
    expect(empty).toEqual({});
    expect(toggleCompletion(marked, 'agua', '2026-12-02').agua).toEqual([]);
  });
});

describe('currentStreak', () => {
  it('conta dias seguidos até hoje', () => {
    const c: Completions = { agua: ['2026-11-30', '2026-12-01', '2026-12-02'] };
    expect(currentStreak(daily, c, today)).toBe(3);
  });

  it('não zera a sequência só porque hoje ainda não foi marcado', () => {
    const c: Completions = { agua: ['2026-11-30', '2026-12-01'] };
    expect(currentStreak(daily, c, today)).toBe(2);
  });

  it('quebra a sequência quando um dia programado foi perdido', () => {
    const c: Completions = { agua: ['2026-11-28', '2026-12-01', '2026-12-02'] };
    expect(currentStreak(daily, c, today)).toBe(2);
  });

  it('ignora dias fora da programação', () => {
    const c: Completions = { ler: ['2026-11-27', '2026-11-30', '2026-12-01', '2026-12-02'] };
    expect(currentStreak(weekdays, c, today)).toBe(4);
  });

  it('é zero quando nada foi feito', () => {
    expect(currentStreak(daily, {}, today)).toBe(0);
  });
});

describe('bestStreak', () => {
  it('guarda o recorde mesmo depois de a sequência quebrar', () => {
    const c: Completions = {
      agua: ['2026-11-10', '2026-11-11', '2026-11-12', '2026-11-13', '2026-11-20', '2026-12-02'],
    };
    expect(bestStreak(daily, c, today)).toBe(4);
    expect(currentStreak(daily, c, today)).toBe(1);
  });
});

describe('progresso', () => {
  const c: Completions = {
    agua: ['2026-11-30', '2026-12-01', '2026-12-02'],
    ler: ['2026-11-30', '2026-12-02'],
  };

  it('calcula o progresso do dia', () => {
    expect(dayProgress([daily, weekdays, weekend], c, today)).toEqual({ done: 2, total: 2, percent: 100 });
    expect(dayProgress([daily, weekdays], c, new Date(2026, 11, 1))).toEqual({ done: 1, total: 2, percent: 50 });
  });

  it('calcula a semana só até hoje', () => {
    expect(weekProgress([daily, weekdays, weekend], c, today)).toEqual({ done: 5, total: 6, percent: 83 });
  });

  it('retorna 0% quando não há nada programado', () => {
    expect(weekProgress([], {}, today)).toEqual({ done: 0, total: 0, percent: 0 });
  });
});

describe('calendário do mês', () => {
  const c: Completions = { agua: ['2026-11-30', '2026-12-01'], ler: ['2026-11-30'] };
  const habits = [daily, weekdays];

  it('classifica cada dia', () => {
    expect(dayStatus(habits, c, new Date(2026, 10, 30), today)).toBe('complete');
    expect(dayStatus(habits, c, new Date(2026, 11, 1), today)).toBe('partial');
    expect(dayStatus(habits, c, new Date(2026, 10, 29), today)).toBe('missed');
    expect(dayStatus(habits, c, today, today)).toBe('empty');
    expect(dayStatus(habits, c, new Date(2026, 11, 3), today)).toBe('future');
  });

  it('gera todos os dias do mês', () => {
    const days = monthCalendar(habits, c, 2026, 11, today);
    expect(days).toHaveLength(31);
    expect(days[0]?.key).toBe('2026-12-01');
    expect(days[0]?.status).toBe('partial');
    expect(days[30]?.status).toBe('future');
  });
});

describe('describeDays', () => {
  it('descreve os dias de forma amigável', () => {
    expect(describeDays([0, 1, 2, 3, 4, 5, 6])).toBe('Todos os dias');
    expect(describeDays([5, 1, 2, 3, 4])).toBe('Dias úteis');
    expect(describeDays([6, 0])).toBe('Fins de semana');
    expect(describeDays([1, 3])).toBe('Seg, Qua');
  });
});
