import { addDays, daysInMonth, startOfWeek, toDateKey, type DateKey } from './dates';

/** 0 = domingo ... 6 = sábado (mesmo padrão de Date.getDay) */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export const ALL_WEEKDAYS: Weekday[] = [0, 1, 2, 3, 4, 5, 6];

export interface Habit {
  id: string;
  name: string;
  color: string;
  days: Weekday[];
  createdAt: DateKey;
}

/** Para cada hábito, os dias em que ele foi concluído. */
export type Completions = Record<string, DateKey[]>;

export interface HabitInput {
  name: string;
  color: string;
  days: Weekday[];
}

export type ValidationErrors = Partial<Record<'name' | 'days', string>>;

export function validateHabit(input: HabitInput): ValidationErrors {
  const errors: ValidationErrors = {};
  if (input.name.trim().length === 0) errors.name = 'Dê um nome ao hábito.';
  else if (input.name.trim().length > 40) errors.name = 'Use no máximo 40 caracteres.';
  if (input.days.length === 0) errors.days = 'Escolha pelo menos um dia da semana.';
  return errors;
}

export function isScheduledOn(habit: Habit, date: Date): boolean {
  if (toDateKey(date) < habit.createdAt) return false;
  return habit.days.includes(date.getDay() as Weekday);
}

export function habitsForDate(habits: Habit[], date: Date): Habit[] {
  return habits.filter((h) => isScheduledOn(h, date));
}

export function isDone(completions: Completions, habitId: string, date: Date): boolean {
  return completions[habitId]?.includes(toDateKey(date)) ?? false;
}

export function toggleCompletion(completions: Completions, habitId: string, key: DateKey): Completions {
  const current = completions[habitId] ?? [];
  const next = current.includes(key) ? current.filter((k) => k !== key) : [...current, key].sort();
  return { ...completions, [habitId]: next };
}

/**
 * Sequência atual: dias programados seguidos em que o hábito foi cumprido.
 * Dias fora da programação não quebram a sequência.
 * Se hoje ainda não foi marcado, a contagem começa de ontem, porque o dia não acabou.
 */
export function currentStreak(habit: Habit, completions: Completions, today: Date): number {
  const done = new Set(completions[habit.id] ?? []);
  let cursor = today;
  if (isScheduledOn(habit, today) && !done.has(toDateKey(today))) {
    cursor = addDays(today, -1);
  }

  let streak = 0;
  while (toDateKey(cursor) >= habit.createdAt) {
    if (isScheduledOn(habit, cursor)) {
      if (!done.has(toDateKey(cursor))) break;
      streak += 1;
    }
    cursor = addDays(cursor, -1);
  }
  return streak;
}

/** Maior sequência já alcançada, do dia de criação até hoje. */
export function bestStreak(habit: Habit, completions: Completions, today: Date): number {
  const done = new Set(completions[habit.id] ?? []);
  let best = 0;
  let run = 0;
  let cursor = new Date(today);
  const start = habit.createdAt;
  const days: Date[] = [];
  while (toDateKey(cursor) >= start) {
    days.unshift(cursor);
    cursor = addDays(cursor, -1);
  }
  for (const day of days) {
    if (!isScheduledOn(habit, day)) continue;
    if (done.has(toDateKey(day))) {
      run += 1;
      best = Math.max(best, run);
    } else if (toDateKey(day) !== toDateKey(today)) {
      run = 0;
    }
  }
  return best;
}

export interface Progress {
  done: number;
  total: number;
  /** 0 a 100, arredondado */
  percent: number;
}

function progress(done: number, total: number): Progress {
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

export function dayProgress(habits: Habit[], completions: Completions, date: Date): Progress {
  const scheduled = habitsForDate(habits, date);
  const done = scheduled.filter((h) => isDone(completions, h.id, date)).length;
  return progress(done, scheduled.length);
}

/** Progresso da semana (segunda a domingo) contando só até hoje. */
export function weekProgress(habits: Habit[], completions: Completions, today: Date): Progress {
  let done = 0;
  let total = 0;
  const monday = startOfWeek(today);
  for (let i = 0; i < 7; i += 1) {
    const day = addDays(monday, i);
    if (toDateKey(day) > toDateKey(today)) break;
    const p = dayProgress(habits, completions, day);
    done += p.done;
    total += p.total;
  }
  return progress(done, total);
}

export type DayStatus = 'empty' | 'future' | 'missed' | 'partial' | 'complete';

export interface CalendarDay {
  date: Date;
  key: DateKey;
  status: DayStatus;
}

export function dayStatus(habits: Habit[], completions: Completions, date: Date, today: Date): DayStatus {
  if (toDateKey(date) > toDateKey(today)) return 'future';
  const p = dayProgress(habits, completions, date);
  if (p.total === 0) return 'empty';
  if (p.done === 0) return toDateKey(date) === toDateKey(today) ? 'empty' : 'missed';
  return p.done === p.total ? 'complete' : 'partial';
}

export function monthCalendar(
  habits: Habit[],
  completions: Completions,
  year: number,
  month: number,
  today: Date,
): CalendarDay[] {
  const result: CalendarDay[] = [];
  for (let d = 1; d <= daysInMonth(year, month); d += 1) {
    const date = new Date(year, month, d);
    result.push({ date, key: toDateKey(date), status: dayStatus(habits, completions, date, today) });
  }
  return result;
}

export function describeDays(days: Weekday[]): string {
  const sorted = [...days].sort();
  if (sorted.length === 7) return 'Todos os dias';
  if (sorted.join() === '1,2,3,4,5') return 'Dias úteis';
  if (sorted.join() === '0,6') return 'Fins de semana';
  const names = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  return sorted.map((d) => names[d]).join(', ');
}
