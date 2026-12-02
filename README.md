# Hábito Diário

Aplicativo mobile para criar hábitos, marcar o que foi cumprido no dia e acompanhar a evolução com sequências e estatísticas. Desenvolvido em React Native com Expo e TypeScript, com testes automatizados.

<p align="center">
  <img src="docs/1_hoje.png" width="200" alt="Tela Hoje" />
  <img src="docs/2_habitos.png" width="200" alt="Tela Hábitos" />
  <img src="docs/3_estatisticas.png" width="200" alt="Tela Estatísticas" />
  <img src="docs/4_novo_habito.png" width="200" alt="Tela Novo hábito" />
</p>

## Funcionalidades

- **Hoje:** lista os hábitos programados para o dia, com progresso e marcação de concluído
- **Sequências:** contagem de dias seguidos em que cada hábito foi cumprido e o recorde de cada um
- **Hábitos:** criação, edição e exclusão, com nome, cor e dias da semana
- **Estatísticas:** desempenho da semana e calendário do mês com os dias concluídos
- **Dados salvos no aparelho:** nada se perde ao fechar o app

### Regras de negócio

- Cada hábito vale apenas nos dias da semana escolhidos e a partir do dia em que foi criado.
- Dias fora da programação não quebram a sequência. Um hábito de dias úteis cumprido na sexta e na segunda continua com a sequência ativa.
- Se o hábito de hoje ainda não foi marcado, a sequência não zera, porque o dia ainda não terminou.
- O progresso da semana considera de segunda-feira até hoje.

## Tecnologias

- React Native e Expo
- TypeScript em modo estrito
- Expo Router (navegação por abas e modal)
- Context API com `useReducer` para o estado global
- AsyncStorage para persistência local
- Jest e React Native Testing Library
- ESLint
- GitHub Actions (checagem de tipos, lint e testes a cada push)

## Arquitetura

```
src/
  app/          telas e navegação (Expo Router)
  components/   componentes reutilizáveis
  domain/       regras de negócio em funções puras, sem dependência de React
  store/        estado global (reducer + context) e persistência
  utils/        utilitários
__tests__/      testes unitários e de fluxo
```

As regras de negócio (sequências, progresso, calendário) ficam em `src/domain` como funções puras. Isso permite testá-las isoladamente e mantém as telas simples, responsáveis só por exibir os dados.

## Testes

São 35 testes:

- **Regras de negócio:** cálculo de sequência e recorde, progresso do dia e da semana, calendário do mês, validação do formulário e datas
- **Estado e persistência:** reducer, salvamento e carregamento dos dados, incluindo dados corrompidos
- **Fluxos de tela:** criar um hábito, marcar como feito, validar o formulário, editar, excluir e conferir o salvamento

```bash
npm test
```

## Como executar

Pré-requisitos: Node.js 20 ou superior e o app Expo Go no celular (ou um emulador).

```bash
git clone https://github.com/NicoleVelloso/habito-diario.git
cd habito-diario
npm install
npx expo start
```

Escaneie o QR Code com o Expo Go (Android) ou com a câmera (iOS). Para abrir no navegador, pressione `w`.

### Outros comandos

| Comando | O que faz |
|---|---|
| `npm test` | Roda os testes |
| `npm run typecheck` | Checa os tipos do TypeScript |
| `npm run lint` | Roda o ESLint |

## Próximos passos

- Lembretes com notificações
- Tema escuro
- Sincronização na nuvem com login

## Autora

Nicole Velloso · [LinkedIn](https://www.linkedin.com/in/nicole-v-509b85205) · [GitHub](https://github.com/NicoleVelloso)
