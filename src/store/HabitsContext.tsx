import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';

import { toDateKey } from '@/domain/dates';
import type { Habit, HabitInput } from '@/domain/habits';

import { habitsReducer, initialState, type HabitsState } from './habitsReducer';
import { loadData, saveData } from './storage';

interface HabitsContextValue extends HabitsState {
  addHabit: (input: HabitInput) => Habit;
  updateHabit: (id: string, input: HabitInput) => void;
  removeHabit: (id: string) => void;
  toggleHabit: (id: string, date: Date) => void;
}

const HabitsContext = createContext<HabitsContextValue | null>(null);

let counter = 0;
function newId(): string {
  counter += 1;
  return `${Date.now().toString(36)}-${counter}`;
}

export function HabitsProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(habitsReducer, initialState);

  useEffect(() => {
    let active = true;
    loadData().then((data) => {
      if (active) dispatch({ type: 'load', ...data });
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (state.loaded) {
      saveData({ habits: state.habits, completions: state.completions }).catch(() => {});
    }
  }, [state]);

  const addHabit = useCallback((input: HabitInput) => {
    const habit: Habit = { id: newId(), ...input, name: input.name.trim(), createdAt: toDateKey(new Date()) };
    dispatch({ type: 'add', habit });
    return habit;
  }, []);

  const updateHabit = useCallback((id: string, input: HabitInput) => dispatch({ type: 'update', id, input }), []);
  const removeHabit = useCallback((id: string) => dispatch({ type: 'remove', id }), []);
  const toggleHabit = useCallback(
    (id: string, date: Date) => dispatch({ type: 'toggle', id, date: toDateKey(date) }),
    [],
  );

  const value = useMemo(
    () => ({ ...state, addHabit, updateHabit, removeHabit, toggleHabit }),
    [state, addHabit, updateHabit, removeHabit, toggleHabit],
  );

  return <HabitsContext.Provider value={value}>{children}</HabitsContext.Provider>;
}

export function useHabits(): HabitsContextValue {
  const ctx = useContext(HabitsContext);
  if (!ctx) throw new Error('useHabits precisa estar dentro de <HabitsProvider>');
  return ctx;
}
