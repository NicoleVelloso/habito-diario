import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Habit } from '@/domain/habits';
import { habitsReducer, initialState } from '@/store/habitsReducer';
import { loadData, saveData } from '@/store/storage';

const habit: Habit = { id: 'h1', name: 'Ler', color: '#000', days: [1], createdAt: '2026-12-01' };

describe('habitsReducer', () => {
  it('adiciona, edita e marca um hábito', () => {
    let state = habitsReducer(initialState, { type: 'load', habits: [], completions: {} });
    expect(state.loaded).toBe(true);

    state = habitsReducer(state, { type: 'add', habit });
    expect(state.habits).toHaveLength(1);

    state = habitsReducer(state, { type: 'update', id: 'h1', input: { name: '  Ler 20 páginas  ', color: '#fff', days: [1, 3] } });
    expect(state.habits[0]).toMatchObject({ name: 'Ler 20 páginas', color: '#fff', days: [1, 3], createdAt: '2026-12-01' });

    state = habitsReducer(state, { type: 'toggle', id: 'h1', date: '2026-12-02' });
    expect(state.completions.h1).toEqual(['2026-12-02']);
  });

  it('ao excluir, remove também o histórico do hábito', () => {
    const state = habitsReducer(
      { habits: [habit], completions: { h1: ['2026-12-01'], outro: ['2026-12-01'] }, loaded: true },
      { type: 'remove', id: 'h1' },
    );
    expect(state.habits).toEqual([]);
    expect(state.completions).toEqual({ outro: ['2026-12-01'] });
  });
});

describe('storage', () => {
  beforeEach(() => AsyncStorage.clear());

  it('começa vazio quando não há nada salvo', async () => {
    await expect(loadData()).resolves.toEqual({ habits: [], completions: {} });
  });

  it('salva e carrega os dados', async () => {
    await saveData({ habits: [habit], completions: { h1: ['2026-12-01'] } });
    await expect(loadData()).resolves.toEqual({ habits: [habit], completions: { h1: ['2026-12-01'] } });
  });

  it('ignora dados corrompidos em vez de travar o app', async () => {
    await AsyncStorage.setItem('habito-diario:v1', '{isso não é json');
    await expect(loadData()).resolves.toEqual({ habits: [], completions: {} });
  });
});
