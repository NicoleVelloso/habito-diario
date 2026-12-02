import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/components/EmptyState';
import { describeDays } from '@/domain/habits';
import { useHabits } from '@/store/HabitsContext';
import { colors, radius, spacing } from '@/theme';

export default function HabitsScreen() {
  const { habits, loaded } = useHabits();
  if (!loaded) return null;

  return (
    <View style={styles.container}>
      <FlatList
        contentContainerStyle={styles.list}
        data={habits}
        keyExtractor={(h) => h.id}
        ListEmptyComponent={
          <EmptyState
            icon="list-outline"
            title="Nenhum hábito ainda"
            message="Toque no botão + para criar o primeiro."
          />
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push({ pathname: '/habito', params: { id: item.id } })}
            accessibilityRole="button"
            accessibilityLabel={`Editar ${item.name}`}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.85 }]}
          >
            <View style={[styles.dot, { backgroundColor: item.color }]} />
            <View style={styles.info}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.days}>{describeDays(item.days)}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.muted} />
          </Pressable>
        )}
        ItemSeparatorComponent={() => <View style={{ height: spacing(3) }} />}
      />
      <Pressable
        onPress={() => router.push('/habito')}
        accessibilityRole="button"
        accessibilityLabel="Novo hábito"
        style={({ pressed }) => [styles.fab, pressed && { opacity: 0.9 }]}
      >
        <Ionicons name="add" size={30} color="#fff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: spacing(4), paddingBottom: spacing(28) },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(3),
    backgroundColor: colors.surface,
    padding: spacing(4),
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dot: { width: 14, height: 14, borderRadius: radius.pill },
  info: { flex: 1, gap: 2 },
  name: { fontSize: 16, fontWeight: '600', color: colors.text },
  days: { fontSize: 13, color: colors.muted },
  fab: {
    position: 'absolute',
    right: spacing(5),
    bottom: spacing(6),
    width: 60,
    height: 60,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
});
