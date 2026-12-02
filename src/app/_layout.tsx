import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { HabitsProvider } from '@/store/HabitsContext';
import { colors } from '@/theme';

export default function RootLayout() {
  return (
    <HabitsProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.primary,
          headerTitleStyle: { color: colors.text },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="habito" options={{ presentation: 'modal', title: 'Hábito' }} />
      </Stack>
    </HabitsProvider>
  );
}
