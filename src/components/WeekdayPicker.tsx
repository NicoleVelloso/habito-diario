import { Pressable, StyleSheet, Text, View } from 'react-native';

import { WEEKDAY_LONG, WEEKDAY_SHORT } from '@/domain/dates';
import { ALL_WEEKDAYS, type Weekday } from '@/domain/habits';
import { colors, radius, spacing } from '@/theme';

// Exibe a semana começando na segunda-feira
const ORDER: Weekday[] = [1, 2, 3, 4, 5, 6, 0];

interface Props {
  value: Weekday[];
  onChange: (days: Weekday[]) => void;
}

export function WeekdayPicker({ value, onChange }: Props) {
  const toggle = (day: Weekday) =>
    onChange(value.includes(day) ? value.filter((d) => d !== day) : [...value, day].sort());

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        {ORDER.map((day) => {
          const selected = value.includes(day);
          return (
            <Pressable
              key={day}
              onPress={() => toggle(day)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={WEEKDAY_LONG[day]}
              style={[styles.day, selected && styles.daySelected]}
            >
              <Text style={[styles.dayText, selected && styles.dayTextSelected]}>{WEEKDAY_SHORT[day]}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.shortcuts}>
        <Shortcut label="Todos" onPress={() => onChange([...ALL_WEEKDAYS])} />
        <Shortcut label="Dias úteis" onPress={() => onChange([1, 2, 3, 4, 5])} />
        <Shortcut label="Fins de semana" onPress={() => onChange([0, 6])} />
      </View>
    </View>
  );
}

function Shortcut({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={styles.shortcut}>
      <Text style={styles.shortcutText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing(3) },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing(1) },
  day: {
    flex: 1,
    paddingVertical: spacing(3),
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  daySelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  dayText: { fontSize: 13, fontWeight: '600', color: colors.muted },
  dayTextSelected: { color: '#fff' },
  shortcuts: { flexDirection: 'row', gap: spacing(2) },
  shortcut: {
    paddingVertical: spacing(1.5),
    paddingHorizontal: spacing(3),
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  shortcutText: { fontSize: 13, color: colors.primary, fontWeight: '600' },
});
