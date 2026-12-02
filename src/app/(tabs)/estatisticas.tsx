import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/components/EmptyState';
import { MonthCalendar } from '@/components/MonthCalendar';
import { ProgressBar } from '@/components/ProgressBar';
import { capitalize, MONTHS } from '@/domain/dates';
import { bestStreak, currentStreak, monthCalendar, weekProgress } from '@/domain/habits';
import { useHabits } from '@/store/HabitsContext';
import { colors, radius, spacing } from '@/theme';

export default function StatsScreen() {
  const { habits, completions, loaded } = useHabits();
  const today = new Date();
  const [month, setMonth] = useState({ year: today.getFullYear(), month: today.getMonth() });

  if (!loaded) return null;
  if (habits.length === 0) {
    return (
      <EmptyState
        icon="stats-chart-outline"
        title="Sem estatísticas ainda"
        message="Crie hábitos e marque o que cumprir para acompanhar sua evolução aqui."
      />
    );
  }

  const week = weekProgress(habits, completions, today);
  const days = monthCalendar(habits, completions, month.year, month.month, today);
  const isCurrentMonth = month.year === today.getFullYear() && month.month === today.getMonth();

  const shiftMonth = (delta: number) =>
    setMonth(({ year, month: m }) => {
      const d = new Date(year, m + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Esta semana</Text>
        <Text style={styles.big}>{week.percent}%</Text>
        <ProgressBar percent={week.percent} color={colors.success} />
        <Text style={styles.muted}>
          {week.done} de {week.total} hábitos programados concluídos
        </Text>
      </View>

      <View style={styles.card}>
        <View style={styles.monthHeader}>
          <Pressable onPress={() => shiftMonth(-1)} accessibilityRole="button" accessibilityLabel="Mês anterior" hitSlop={10}>
            <Ionicons name="chevron-back" size={22} color={colors.primary} />
          </Pressable>
          <Text style={styles.cardTitle}>
            {capitalize(MONTHS[month.month] ?? '')} de {month.year}
          </Text>
          <Pressable
            onPress={() => shiftMonth(1)}
            disabled={isCurrentMonth}
            accessibilityRole="button"
            accessibilityLabel="Próximo mês"
            hitSlop={10}
          >
            <Ionicons name="chevron-forward" size={22} color={isCurrentMonth ? colors.border : colors.primary} />
          </Pressable>
        </View>
        <MonthCalendar days={days} />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Sequências</Text>
        {habits.map((habit) => (
          <View key={habit.id} style={styles.streakRow}>
            <View style={[styles.dot, { backgroundColor: habit.color }]} />
            <Text style={styles.habitName} numberOfLines={1}>
              {habit.name}
            </Text>
            <View style={styles.streakValue}>
              <Ionicons name="flame" size={16} color={colors.flame} />
              <Text style={styles.streakNumber}>{currentStreak(habit, completions, today)}</Text>
            </View>
            <Text style={styles.best}>recorde {bestStreak(habit, completions, today)}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing(4), gap: spacing(4), paddingBottom: spacing(10) },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing(5),
    gap: spacing(3),
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  big: { fontSize: 36, fontWeight: '800', color: colors.text },
  muted: { fontSize: 13, color: colors.muted },
  monthHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(3) },
  dot: { width: 12, height: 12, borderRadius: radius.pill },
  habitName: { flex: 1, fontSize: 15, color: colors.text },
  streakValue: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  streakNumber: { fontSize: 15, fontWeight: '700', color: colors.text, minWidth: 18 },
  best: { fontSize: 12, color: colors.muted, minWidth: 70, textAlign: 'right' },
});
