import { StyleSheet, Text, View } from 'react-native';

import type { CalendarDay, DayStatus } from '@/domain/habits';
import { colors, radius, spacing } from '@/theme';

const HEADER = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];

const STATUS_STYLE: Record<DayStatus, { bg: string; fg: string }> = {
  complete: { bg: colors.success, fg: '#fff' },
  partial: { bg: '#A7E3C6', fg: colors.text },
  missed: { bg: '#FBDADB', fg: colors.text },
  empty: { bg: 'transparent', fg: colors.text },
  future: { bg: 'transparent', fg: '#C4C7CF' },
};

const STATUS_LABEL: Record<DayStatus, string> = {
  complete: 'tudo concluído',
  partial: 'concluído em parte',
  missed: 'nada concluído',
  empty: 'sem hábitos',
  future: 'ainda não chegou',
};

export function MonthCalendar({ days }: { days: CalendarDay[] }) {
  const first = days[0];
  const leading = first ? (first.date.getDay() + 6) % 7 : 0;

  return (
    <View>
      <View style={styles.row}>
        {HEADER.map((h, i) => (
          <Text key={i} style={styles.header}>
            {h}
          </Text>
        ))}
      </View>
      <View style={styles.grid}>
        {Array.from({ length: leading }).map((_, i) => (
          <View key={`blank-${i}`} style={styles.cell} />
        ))}
        {days.map((day) => {
          const s = STATUS_STYLE[day.status];
          return (
            <View key={day.key} style={styles.cell}>
              <View
                style={[styles.dot, { backgroundColor: s.bg }]}
                accessibilityLabel={`Dia ${day.date.getDate()}: ${STATUS_LABEL[day.status]}`}
              >
                <Text style={[styles.dayText, { color: s.fg }]}>{day.date.getDate()}</Text>
              </View>
            </View>
          );
        })}
      </View>
      <View style={styles.legend}>
        <Legend color={colors.success} label="Tudo feito" />
        <Legend color="#A7E3C6" label="Parcial" />
        <Legend color="#FBDADB" label="Não feito" />
      </View>
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  header: { width: `${100 / 7}%`, textAlign: 'center', color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: spacing(2) },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, aspectRatio: 1, padding: 3 },
  dot: { flex: 1, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  dayText: { fontSize: 13, fontWeight: '600' },
  legend: { flexDirection: 'row', gap: spacing(4), marginTop: spacing(3), justifyContent: 'center' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing(1.5) },
  legendDot: { width: 10, height: 10, borderRadius: radius.pill },
  legendText: { fontSize: 12, color: colors.muted },
});
