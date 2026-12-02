import AsyncStorage from '@react-native-async-storage/async-storage';
import { cleanup, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { Alert } from 'react-native';


import RootLayout from '@/app/_layout';
import TabLayout from '@/app/(tabs)/_layout';
import StatsScreen from '@/app/(tabs)/estatisticas';
import HabitsScreen from '@/app/(tabs)/habitos';
import TodayScreen from '@/app/(tabs)/index';
import HabitFormScreen from '@/app/habito';

const routes = {
  _layout: RootLayout,
  '(tabs)/_layout': TabLayout,
  '(tabs)/index': TodayScreen,
  '(tabs)/habitos': HabitsScreen,
  '(tabs)/estatisticas': StatsScreen,
  habito: HabitFormScreen,
};

async function createHabit(name: string) {
  await fireEvent.changeText(await screen.findByLabelText('Nome do hábito'), name);
  await fireEvent.press(screen.getByText('Criar hábito'));
}

beforeEach(async () => {
  await AsyncStorage.clear();
});

afterEach(async () => {
  await cleanup();
  jest.clearAllTimers();
  await AsyncStorage.clear();
});

describe('Hábito Diário', () => {
  it('mostra o estado vazio na primeira abertura', async () => {
    await renderRouter(routes, { initialUrl: '/' });
    expect(await screen.findByText('Comece seu primeiro hábito')).toBeTruthy();
  });

  it('cria um hábito e marca como feito hoje', async () => {
    await renderRouter(routes, { initialUrl: '/' });

    await fireEvent.press(await screen.findByText('Criar hábito'));
    await waitFor(() => expect(screen).toHavePathname('/habito'));

    await createHabit('Beber água');

    const item = await screen.findByRole('checkbox', { name: 'Beber água' });
    expect(screen.getByText('0 de 1 concluídos')).toBeTruthy();

    await fireEvent.press(item);

    expect(await screen.findByText('Tudo feito por hoje. Mandou bem!')).toBeTruthy();
    expect(screen.getByRole('checkbox', { name: 'Beber água' })).toBeChecked();
    expect(screen.getByText('1 dia seguido')).toBeTruthy();
  });

  it('não deixa salvar sem nome e sem dias', async () => {
    await renderRouter(routes, { initialUrl: '/habito' });

    await fireEvent.press(await screen.findByText('Fins de semana'));
    await fireEvent.press(screen.getByLabelText('sábado'));
    await fireEvent.press(screen.getByLabelText('domingo'));
    await fireEvent.press(screen.getByText('Criar hábito'));

    expect(await screen.findByText('Dê um nome ao hábito.')).toBeTruthy();
    expect(screen.getByText('Escolha pelo menos um dia da semana.')).toBeTruthy();
    expect(screen).toHavePathname('/habito');
  });

  it('salva os dados no aparelho', async () => {
    await renderRouter(routes, { initialUrl: '/' });
    await fireEvent.press(await screen.findByText('Criar hábito'));
    await createHabit('Meditar');
    await screen.findByRole('checkbox', { name: 'Meditar' });

    const saved = JSON.parse((await AsyncStorage.getItem('habito-diario:v1')) ?? '{}');
    expect(saved.habits?.[0]?.name).toBe('Meditar');
  });

  it('edita o nome de um hábito', async () => {
    await AsyncStorage.setItem(
      'habito-diario:v1',
      JSON.stringify({
        habits: [{ id: 'h1', name: 'Ler', color: '#5B5BD6', days: [0, 1, 2, 3, 4, 5, 6], createdAt: '2026-01-01' }],
        completions: {},
      }),
    );
    await renderRouter(routes, { initialUrl: '/habitos' });

    await fireEvent.press(await screen.findByLabelText('Editar Ler'));
    const input = await screen.findByLabelText('Nome do hábito');
    await fireEvent.changeText(input, 'Ler 20 páginas');
    await fireEvent.press(screen.getByText('Salvar alterações'));

    expect(await screen.findByText('Ler 20 páginas')).toBeTruthy();
    expect(screen.queryByText('Ler')).toBeNull();
  });

  it('exclui um hábito depois da confirmação', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation((_title, _msg, buttons) => {
      buttons?.find((b) => b.style === 'destructive')?.onPress?.();
    });
    await AsyncStorage.setItem(
      'habito-diario:v1',
      JSON.stringify({
        habits: [{ id: 'h1', name: 'Correr', color: '#5B5BD6', days: [0, 6], createdAt: '2026-01-01' }],
        completions: { h1: ['2026-01-03'] },
      }),
    );
    await renderRouter(routes, { initialUrl: '/habitos' });

    await fireEvent.press(await screen.findByLabelText('Editar Correr'));
    await fireEvent.press(await screen.findByText('Excluir hábito'));

    expect(alertSpy).toHaveBeenCalled();
    expect(await screen.findByText('Nenhum hábito ainda')).toBeTruthy();
    alertSpy.mockRestore();
  });

  it('lista os hábitos com a descrição dos dias', async () => {
    await AsyncStorage.setItem(
      'habito-diario:v1',
      JSON.stringify({
        habits: [{ id: 'h1', name: 'Ler', color: '#5B5BD6', days: [1, 2, 3, 4, 5], createdAt: '2026-01-01' }],
        completions: {},
      }),
    );
    await renderRouter(routes, { initialUrl: '/habitos' });

    expect(await screen.findByText('Ler')).toBeTruthy();
    expect(screen.getByText('Dias úteis')).toBeTruthy();
  });
});
