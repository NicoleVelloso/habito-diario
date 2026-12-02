import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, radius, spacing } from '@/theme';

interface Props {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'danger';
}

export function PrimaryButton({ label, onPress, variant = 'primary' }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        variant === 'danger' && styles.danger,
        pressed && { opacity: 0.85 },
      ]}
    >
      <Text style={[styles.label, variant === 'danger' && styles.dangerLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing(4),
    alignItems: 'center',
  },
  danger: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.danger },
  label: { color: '#fff', fontSize: 16, fontWeight: '700' },
  dangerLabel: { color: colors.danger },
});
