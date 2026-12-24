import { createShoe, rebuildShoe, shuffle, type RandomSource } from './deck.ts';
import type { Card, GamePhase, GameSettings, GameState, Player } from './types.ts';

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 6;
export const MIN_ROUNDS = 1;
export const MAX_ROUNDS = 5;
export const DECK_COUNT_OPTIONS = [1, 2, 3] as const;
export const TARGET_SCORE = 21;
export const INITIAL_HAND_SIZE = 2;

export function getCardValue(card: Card): number {
  switch (card.rank) {
	case 'A':
	  return 1;
	case 'J':
	case 'Q':
	case 'K':
	  return 10;
	default:
	  return Number(card.rank);
  }
}

export function calculateHandValue(cards: readonly Card[]): number {
  return cards.reduce((total, card) => total + getCardValue(card), 0);
}

export function validateSettings(settings: GameSettings): void {
  const playerCount = settings.playerNames.length;
  if (playerCount < MIN_PLAYERS || playerCount > MAX_PLAYERS) {
	throw new Error(`Player count must be between ${MIN_PLAYERS} and ${MAX_PLAYERS}.`);
  }
  if (!DECK_COUNT_OPTIONS.includes(settings.deckCount)) {
	throw new Error('Deck count must be 1, 2 or 3.');
  }
  if (!Number.isInteger(settings.totalRounds) || settings.totalRounds < MIN_ROUNDS || settings.totalRounds > MAX_ROUNDS) {
	throw new Error(`Total rounds must be between ${MIN_ROUNDS} and ${MAX_ROUNDS}.`);
  }
}

export function createGame(settings: GameSettings, random: RandomSource = Math.random): GameState {
  validateSettings(settings);
  const players = settings.playerNames.map((name): Player => ({
	name,
	hand: [],
	status: 'playing',
	roundWins: 0,
  }));

  return startRound(
	{
	  settings,
	  players,
	  deck: [],
	  currentRound: 1,
	  startingPlayerIndex: 0,
	  currentPlayerIndex: 0,
	  phase: 'handoff',
	  lastAction: null,
	  roundWinners: [],
	  roundHistory: [],
	},
	random,
  );
}

function startRound(state: GameState, random: RandomSource): GameState {
  const deck = shuffle(createShoe(state.settings.deckCount), random);
  const playerCount = state.players.length;
  const hands: Card[][] = state.players.map(() => []);

  for (let cardNumber = 0; cardNumber < INITIAL_HAND_SIZE; cardNumber++) {
	for (let offset = 0; offset < playerCount; offset++) {
	  const playerIndex = (state.startingPlayerIndex + offset) % playerCount;
	  const card = deck.pop();
	  if (!card) {
		throw new Error('Not enough cards to deal.');
	  }
	  hands[playerIndex].push(card);
	}
  }

  return {
	...state,
	deck,
	players: state.players.map((player, index): Player => ({ ...player, hand: hands[index], status: 'playing' })),
	currentPlayerIndex: state.startingPlayerIndex,
	phase: 'handoff',
	lastAction: null,
	roundWinners: [],
  };
}

function assertPhase(state: GameState, expected: GamePhase): void {
  if (state.phase !== expected) {
	throw new Error(`Invalid action for phase "${state.phase}" (expected "${expected}").`);
  }
}

function replacePlayer(players: readonly Player[], index: number, changes: Partial<Player>): Player[] {
  return players.map((player, playerIndex) => (playerIndex === index ? { ...player, ...changes } : player));
}

export function revealTurn(state: GameState): GameState {
  assertPhase(state, 'handoff');
  return { ...state, phase: 'turn' };
}

export function drawCard(state: GameState, random: RandomSource = Math.random): GameState {
  assertPhase(state, 'turn');
  const deck =
	state.deck.length > 0
	  ? [...state.deck]
	  : rebuildShoe(state.settings.deckCount, state.players.flatMap((player) => player.hand), random);
  const card = deck.pop();
  if (!card) {
	throw new Error('No cards left to draw.');
  }

  const player = state.players[state.currentPlayerIndex];
  const hand = [...player.hand, card];
  const busted = calculateHandValue(hand) > TARGET_SCORE;

  return {
	...state,
	deck,
	players: replacePlayer(state.players, state.currentPlayerIndex, {
	  hand,
	  status: busted ? 'busted' : 'playing',
	}),
	phase: 'turnResult',
	lastAction: { type: 'draw', card, busted },
  };
}

export function stand(state: GameState): GameState {
  assertPhase(state, 'turn');
  return {
	...state,
	players: replacePlayer(state.players, state.currentPlayerIndex, { status: 'stood' }),
	phase: 'turnResult',
	lastAction: { type: 'stand' },
  };
}

/** A round ends when nobody can play anymore or when only one player has not busted. */
export function isRoundFinished(players: readonly Player[]): boolean {
  const someonePlaying = players.some((player) => player.status === 'playing');
  const notBustedCount = players.filter((player) => player.status !== 'busted').length;
  return !someonePlaying || notBustedCount <= 1;
}

export function determineRoundWinners(players: readonly Player[]): number[] {
  let bestValue = -1;
  let winners: number[] = [];
  players.forEach((player, index) => {
	if (player.status === 'busted') {
	  return;
	}
	const value = calculateHandValue(player.hand);
	if (value > bestValue) {
	  bestValue = value;
	  winners = [index];
	} else if (value === bestValue) {
	  winners.push(index);
	}
  });
  return winners;
}

function findNextPlayingIndex(players: readonly Player[], fromIndex: number): number {
  for (let offset = 1; offset <= players.length; offset++) {
	const index = (fromIndex + offset) % players.length;
	if (players[index].status === 'playing') {
	  return index;
	}
  }
  return -1;
}

function finishRound(state: GameState): GameState {
  const winners = determineRoundWinners(state.players);
  return {
	...state,
	players: state.players.map((player, index) =>
	  winners.includes(index) ? { ...player, roundWins: player.roundWins + 1 } : player,
	),
	phase: 'roundOver',
	lastAction: null,
	roundWinners: winners,
	roundHistory: [...state.roundHistory, winners],
  };
}

export function endTurn(state: GameState): GameState {
  assertPhase(state, 'turnResult');
  if (isRoundFinished(state.players)) {
	return finishRound(state);
  }
  return {
	...state,
	currentPlayerIndex: findNextPlayingIndex(state.players, state.currentPlayerIndex),
	phase: 'handoff',
	lastAction: null,
  };
}

export function isLastRound(state: GameState): boolean {
  return state.currentRound >= state.settings.totalRounds;
}

export function nextRound(state: GameState, random: RandomSource = Math.random): GameState {
  assertPhase(state, 'roundOver');
  if (isLastRound(state)) {
	return { ...state, phase: 'gameOver' };
  }
  return startRound(
	{
	  ...state,
	  currentRound: state.currentRound + 1,
	  startingPlayerIndex: (state.startingPlayerIndex + 1) % state.players.length,
	},
	random,
  );
}

/** Players with the most round wins; empty when nobody won any round. */
export function getGameWinners(players: readonly Player[]): number[] {
  const bestWins = Math.max(0, ...players.map((player) => player.roundWins));
  if (bestWins === 0) {
	return [];
  }
  return players.flatMap((player, index) => (player.roundWins === bestWins ? [index] : []));
}
