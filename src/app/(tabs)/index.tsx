import { router } from 'expo-router';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/components/EmptyState';
import { HabitCheckItem } from '@/components/HabitCheckItem';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ProgressBar } from '@/components/ProgressBar';
import { capitalize, formatLongDate } from '@/domain/dates';
import { currentStreak, dayProgress, habitsForDate, isDone } from '@/domain/habits';
import { useHabits } from '@/store/HabitsContext';
import { colors, radius, spacing } from '@/theme';

export default function TodayScreen() {
  const { habits, completions, toggleHabit, loaded } = useHabits();
  const today = new Date();
  const todays = habitsForDate(habits, today);
  const progress = dayProgress(habits, completions, today);

  if (!loaded) return null;

  if (habits.length === 0) {
    return (
      <EmptyState
        icon="sparkles-outline"
        title="Comece seu primeiro hábito"
        message="Crie um hábito, escolha os dias da semana e marque aqui quando cumprir."
      >
        <View style={styles.emptyButton}>
          <PrimaryButton label="Criar hábito" onPress={() => router.push('/habito')} />
        </View>
      </EmptyState>
    );
  }

  const message =
    progress.total === 0
      ? 'Nenhum hábito programado para hoje.'
      : progress.done === progress.total
        ? 'Tudo feito por hoje. Mandou bem!'
        : `${progress.done} de ${progress.total} concluídos`;

  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={todays}
      keyExtractor={(h) => h.id}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.date}>{capitalize(formatLongDate(today))}</Text>
          <View style={styles.summary}>
            <Text style={styles.summaryText}>{message}</Text>
            {progress.total > 0 && (
              <>
                <ProgressBar percent={progress.percent} />
                <Text style={styles.percent}>{progress.percent}%</Text>
              </>
            )}
          </View>
        </View>
      }
      renderItem={({ item }) => (
        <HabitCheckItem
          habit={item}
          done={isDone(completions, item.id, today)}
          streak={currentStreak(item, completions, today)}
          onToggle={() => toggleHabit(item.id, today)}
        />
      )}
      ItemSeparatorComponent={() => <View style={{ height: spacing(3) }} />}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing(4), paddingBottom: spacing(10) },
  header: { gap: spacing(3), marginBottom: spacing(5) },
  date: { fontSize: 15, color: colors.muted },
  summary: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing(5),
    gap: spacing(3),
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryText: { fontSize: 20, fontWeight: '700', color: colors.text },
  percent: { fontSize: 13, color: colors.muted, alignSelf: 'flex-end' },
  emptyButton: { alignSelf: 'stretch', marginTop: spacing(4) },
});
