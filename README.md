# 21 - Jogo de cartas local

Site para jogar 21 no mesmo computador, com mesa verde, baralho na mesa e placar das partidas.

## Requisitos

- Node.js 22.18 ou superior (os testes rodam TypeScript direto no Node).

## Como rodar

```bash
npm install
npm run dev
```

Abra o endereço mostrado no terminal (padrão `http://localhost:5173`).

Outros comandos:

- `npm test`: testes da lógica do jogo (`src/game/*.test.ts`).
- `npm run build`: checagem de tipos e build de produção em `dist/`.

## Regras

- 2 a 6 jogadores, com 1, 2 ou 3 baralhos (sem coringas) e de 1 a 5 partidas.
- Cada jogador começa com 2 cartas e só vê as próprias cartas.
- Na sua vez, o jogador compra uma carta ou para. Se a soma passar de 21, ele é eliminado da partida.
- Quem parou espera os outros pararem ou serem eliminados.
- Vence a partida quem chegar a 21 ou mais perto. Em empate, todos os empatados pontuam.
- Valores: A = 1, cartas numéricas valem o número, J, Q e K valem 10.
- Ao fim de cada turno, o botão **Próximo jogador** esconde as cartas; o próximo jogador clica em **Mostrar minhas cartas** para vê-las.

## Estrutura

- `src/game/`: regras do jogo (sem React) e testes.
- `src/components/`: telas e componentes visuais.
