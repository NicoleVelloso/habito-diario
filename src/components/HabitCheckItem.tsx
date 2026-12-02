import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Habit } from '@/domain/habits';
import { colors, radius, spacing } from '@/theme';

interface Props {
  habit: Habit;
  done: boolean;
  streak: number;
  onToggle: () => void;
}

export function HabitCheckItem({ habit, done, streak, onToggle }: Props) {
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      accessibilityLabel={habit.name}
      style={({ pressed }) => [styles.card, done && styles.cardDone, pressed && styles.pressed]}
    >
      <View style={[styles.colorBar, { backgroundColor: habit.color }]} />
      <View style={styles.info}>
        <Text style={[styles.name, done && styles.nameDone]}>{habit.name}</Text>
        <View style={styles.streakRow}>
          <Ionicons name="flame" size={14} color={streak > 0 ? colors.flame : colors.muted} />
          <Text style={styles.streak}>
            {streak === 1 ? '1 dia seguido' : `${streak} dias seguidos`}
          </Text>
        </View>
      </View>
      <View style={[styles.check, done && { backgroundColor: habit.color, borderColor: habit.color }]}>
        {done && <Ionicons name="checkmark" size={20} color="#fff" />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing(4),
    gap: spacing(3),
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardDone: { backgroundColor: '#FBFBFE' },
  pressed: { opacity: 0.85 },
  colorBar: { width: 6, alignSelf: 'stretch', borderRadius: radius.pill },
  info: { flex: 1, gap: spacing(1) },
  name: { fontSize: 17, fontWeight: '600', color: colors.text },
  nameDone: { color: colors.muted, textDecorationLine: 'line-through' },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: spacing(1) },
  streak: { fontSize: 13, color: colors.muted },
  check: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
