import type { DateKey } from '@/domain/dates';
import { toggleCompletion, type Completions, type Habit, type HabitInput } from '@/domain/habits';

export interface HabitsState {
  habits: Habit[];
  completions: Completions;
  loaded: boolean;
}

export const initialState: HabitsState = { habits: [], completions: {}, loaded: false };

export type HabitsAction =
  | { type: 'load'; habits: Habit[]; completions: Completions }
  | { type: 'add'; habit: Habit }
  | { type: 'update'; id: string; input: HabitInput }
  | { type: 'remove'; id: string }
  | { type: 'toggle'; id: string; date: DateKey };

export function habitsReducer(state: HabitsState, action: HabitsAction): HabitsState {
  switch (action.type) {
    case 'load':
      return { habits: action.habits, completions: action.completions, loaded: true };
    case 'add':
      return { ...state, habits: [...state.habits, action.habit] };
    case 'update':
      return {
        ...state,
        habits: state.habits.map((h) =>
          h.id === action.id ? { ...h, ...action.input, name: action.input.name.trim() } : h,
        ),
      };
    case 'remove': {
      const { [action.id]: _removed, ...completions } = state.completions;
      return { ...state, habits: state.habits.filter((h) => h.id !== action.id), completions };
    }
    case 'toggle':
      return { ...state, completions: toggleCompletion(state.completions, action.id, action.date) };
    default:
      return state;
  }
}
