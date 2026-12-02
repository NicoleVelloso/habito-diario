import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Completions, Habit } from '@/domain/habits';

const STORAGE_KEY = 'habito-diario:v1';

export interface StoredData {
  habits: Habit[];
  completions: Completions;
}

const EMPTY: StoredData = { habits: [], completions: {} };

export async function loadData(): Promise<StoredData> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<StoredData>;
    return {
      habits: Array.isArray(parsed.habits) ? parsed.habits : [],
      completions: parsed.completions && typeof parsed.completions === 'object' ? parsed.completions : {},
    };
  } catch {
    // Dados corrompidos não devem travar o app: começa do zero.
    return EMPTY;
  }
}

export async function saveData(data: StoredData): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
