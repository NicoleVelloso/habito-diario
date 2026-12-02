import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { ColorPicker } from '@/components/ColorPicker';
import { PrimaryButton } from '@/components/PrimaryButton';
import { WeekdayPicker } from '@/components/WeekdayPicker';
import { ALL_WEEKDAYS, validateHabit, type HabitInput, type ValidationErrors } from '@/domain/habits';
import { useHabits } from '@/store/HabitsContext';
import { colors, habitColors, radius, spacing } from '@/theme';
import { confirm } from '@/utils/confirm';

export default function HabitFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { habits, addHabit, updateHabit, removeHabit } = useHabits();
  const editing = habits.find((h) => h.id === id);

  const [form, setForm] = useState<HabitInput>(
    editing
      ? { name: editing.name, color: editing.color, days: editing.days }
      : { name: '', color: habitColors[0] ?? colors.primary, days: [...ALL_WEEKDAYS] },
  );
  const [errors, setErrors] = useState<ValidationErrors>({});

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const save = () => {
    const found = validateHabit(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    if (editing) updateHabit(editing.id, form);
    else addHabit(form);
    close();
  };

  const remove = async () => {
    if (!editing) return;
    const ok = await confirm('Excluir hábito', `"${editing.name}" e todo o histórico dele serão apagados.`);
    if (ok) {
      removeHabit(editing.id);
      close();
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: editing ? 'Editar hábito' : 'Novo hábito' }} />

      <View style={styles.field}>
        <Text style={styles.label}>Nome</Text>
        <TextInput
          value={form.name}
          onChangeText={(name) => setForm((f) => ({ ...f, name }))}
          placeholder="Ex.: Beber 2 litros de água"
          placeholderTextColor={colors.muted}
          accessibilityLabel="Nome do hábito"
          maxLength={40}
          style={[styles.input, errors.name && styles.inputError]}
        />
        {errors.name && <Text style={styles.error}>{errors.name}</Text>}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Cor</Text>
        <ColorPicker value={form.color} onChange={(color) => setForm((f) => ({ ...f, color }))} />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Dias da semana</Text>
        <WeekdayPicker value={form.days} onChange={(days) => setForm((f) => ({ ...f, days }))} />
        {errors.days && <Text style={styles.error}>{errors.days}</Text>}
      </View>

      <View style={styles.actions}>
        <PrimaryButton label={editing ? 'Salvar alterações' : 'Criar hábito'} onPress={save} />
        {editing && <PrimaryButton label="Excluir hábito" variant="danger" onPress={remove} />}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing(5), gap: spacing(6) },
  field: { gap: spacing(2) },
  label: { fontSize: 14, fontWeight: '700', color: colors.text },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing(4),
    fontSize: 16,
    color: colors.text,
  },
  inputError: { borderColor: colors.danger },
  error: { color: colors.danger, fontSize: 13 },
  actions: { gap: spacing(3), marginTop: spacing(2) },
});
