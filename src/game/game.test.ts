import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateHandValue,
  createGame,
  determineRoundWinners,
  drawCard,
  endTurn,
  getGameWinners,
  nextRound,
  revealTurn,
  stand,
} from './game.ts';
import type { Card, GameState, Player, PlayerStatus, Rank } from './types.ts';

let cardSequence = 0;

function card(rank: Rank): Card {
  cardSequence++;
  return { id: `test-${cardSequence}`, rank, suit: 'spades' };
}

function player(name: string, ranks: Rank[], status: PlayerStatus = 'playing', roundWins = 0): Player {
  return { name, hand: ranks.map(card), status, roundWins };
}

function createTestState(players: Player[], overrides: Partial<GameState> = {}): GameState {
  return {
	settings: { playerNames: players.map((p) => p.name), deckCount: 1, totalRounds: 3 },
	players,
	deck: [card('5'), card('2')],
	currentRound: 1,
	startingPlayerIndex: 0,
	currentPlayerIndex: 0,
	phase: 'turn',
	lastAction: null,
	roundWinners: [],
	roundHistory: [],
	...overrides,
  };
}

const fixedRandom = () => 0.42;

describe('calculateHandValue', () => {
  test('calculateHandValue counts aces as 1', () => {
	assert.equal(calculateHandValue([card('A'), card('A')]), 2);
  });

  test('calculateHandValue returns 10 for face cards', () => {
	assert.equal(calculateHandValue([card('J')]), 10);
	assert.equal(calculateHandValue([card('Q')]), 10);
	assert.equal(calculateHandValue([card('K')]), 10);
  });

  test('calculateHandValue sums number cards by their face value', () => {
	assert.equal(calculateHandValue([card('2'), card('7'), card('10')]), 19);
  });

  test('calculateHandValue returns 0 for an empty hand', () => {
	assert.equal(calculateHandValue([]), 0);
  });
});

describe('createGame', () => {
  test('createGame deals two cards to each player and starts in handoff', () => {
	const game = createGame({ playerNames: ['Ana', 'Bia', 'Caio'], deckCount: 1, totalRounds: 3 }, fixedRandom);
	assert.equal(game.phase, 'handoff');
	assert.equal(game.currentRound, 1);
	for (const p of game.players) {
	  assert.equal(p.hand.length, 2);
	  assert.equal(p.status, 'playing');
	}
	assert.equal(game.deck.length, 52 - 6);
  });

  test('createGame uses the configured number of decks', () => {
	const game = createGame({ playerNames: ['Ana', 'Bia'], deckCount: 3, totalRounds: 1 }, fixedRandom);
	assert.equal(game.deck.length, 156 - 4);
  });

  test('createGame rejects fewer than 2 or more than 6 players', () => {
	assert.throws(() => createGame({ playerNames: ['Ana'], deckCount: 1, totalRounds: 1 }));
	assert.throws(() =>
	  createGame({ playerNames: ['1', '2', '3', '4', '5', '6', '7'], deckCount: 1, totalRounds: 1 }),
	);
  });

  test('createGame rejects more than 5 rounds', () => {
	assert.throws(() => createGame({ playerNames: ['Ana', 'Bia'], deckCount: 1, totalRounds: 6 }));
	assert.throws(() => createGame({ playerNames: ['Ana', 'Bia'], deckCount: 1, totalRounds: 0 }));
  });
});

describe('turns', () => {
  test('revealTurn shows the cards of the current player', () => {
	const state = createTestState([player('Ana', ['2', '3']), player('Bia', ['4', '5'])], { phase: 'handoff' });
	assert.equal(revealTurn(state).phase, 'turn');
  });

  test('drawCard adds the top card and keeps the player in when the sum is 21 or less', () => {
	const state = createTestState([player('Ana', ['K', '4']), player('Bia', ['4', '5'])], {
	  deck: [card('3'), card('7')],
	});
	const result = drawCard(state);
	assert.equal(calculateHandValue(result.players[0].hand), 21);
	assert.equal(result.players[0].status, 'playing');
	assert.equal(result.phase, 'turnResult');
	assert.equal(result.deck.length, 1);
	assert.deepEqual(result.lastAction?.type, 'draw');
  });

  test('drawCard eliminates the player when the sum goes over 21', () => {
	const state = createTestState([player('Ana', ['K', '9']), player('Bia', ['4', '5'])], {
	  deck: [card('3')],
	});
	const result = drawCard(state);
	assert.equal(result.players[0].status, 'busted');
	assert.deepEqual(result.lastAction, { type: 'draw', card: result.players[0].hand[2], busted: true });
  });

  test('drawCard rebuilds the shoe when the deck is empty', () => {
	const state = createTestState([player('Ana', ['2', '3']), player('Bia', ['4', '5'])], { deck: [] });
	const result = drawCard(state, fixedRandom);
	assert.equal(result.players[0].hand.length, 3);
	assert.ok(result.deck.length > 0);
  });

  test('stand marks the player as stood', () => {
	const state = createTestState([player('Ana', ['K', '8']), player('Bia', ['4', '5'])]);
	const result = stand(state);
	assert.equal(result.players[0].status, 'stood');
	assert.equal(result.phase, 'turnResult');
  });

  test('endTurn passes to the next player who is still playing', () => {
	const state = createTestState(
	  [player('Ana', ['2', '3']), player('Bia', ['K', '9'], 'stood'), player('Caio', ['4', '5'])],
	  { phase: 'turnResult' },
	);
	const result = endTurn(state);
	assert.equal(result.currentPlayerIndex, 2);
	assert.equal(result.phase, 'handoff');
  });

  test('endTurn wraps around to the first player', () => {
	const state = createTestState(
	  [player('Ana', ['2', '3']), player('Bia', ['K', '9'], 'stood'), player('Caio', ['4', '5'])],
	  { phase: 'turnResult', currentPlayerIndex: 2 },
	);
	assert.equal(endTurn(state).currentPlayerIndex, 0);
  });

  test('endTurn keeps the same player when everyone else stopped', () => {
	const state = createTestState(
	  [player('Ana', ['2', '3']), player('Bia', ['K', '9'], 'stood'), player('Caio', ['4', '5'], 'stood')],
	  { phase: 'turnResult' },
	);
	const result = endTurn(state);
	assert.equal(result.phase, 'handoff');
	assert.equal(result.currentPlayerIndex, 0);
  });
});

describe('rounds', () => {
  test('endTurn finishes the round when everyone stopped and the closest to 21 wins', () => {
	const state = createTestState(
	  [player('Ana', ['K', '8'], 'stood'), player('Bia', ['K', 'A', '5'], 'stood'), player('Caio', ['K', 'Q', '5'], 'busted')],
	  { phase: 'turnResult' },
	);
	const result = endTurn(state);
	assert.equal(result.phase, 'roundOver');
	assert.deepEqual(result.roundWinners, [0]);
	assert.equal(result.players[0].roundWins, 1);
	assert.deepEqual(result.roundHistory, [[0]]);
  });

  test('endTurn finishes the round when only one player is not eliminated', () => {
	const state = createTestState(
	  [player('Ana', ['2', '3']), player('Bia', ['K', 'Q', '2'], 'busted'), player('Caio', ['K', 'Q', '5'], 'busted')],
	  { phase: 'turnResult', currentPlayerIndex: 2 },
	);
	const result = endTurn(state);
	assert.equal(result.phase, 'roundOver');
	assert.deepEqual(result.roundWinners, [0]);
  });

  test('determineRoundWinners returns every tied player', () => {
	const players = [player('Ana', ['K', '9'], 'stood'), player('Bia', ['9', 'Q'], 'stood'), player('Caio', ['2'], 'stood')];
	assert.deepEqual(determineRoundWinners(players), [0, 1]);
  });

  test('determineRoundWinners returns nobody when everyone busted', () => {
	const players = [player('Ana', ['K', 'Q', '5'], 'busted'), player('Bia', ['K', 'Q', '2'], 'busted')];
	assert.deepEqual(determineRoundWinners(players), []);
  });

  test('nextRound deals a new round and rotates the starting player', () => {
	const state = createTestState([player('Ana', ['K', '8'], 'stood', 1), player('Bia', ['2'], 'stood')], {
	  phase: 'roundOver',
	});
	const result = nextRound(state, fixedRandom);
	assert.equal(result.currentRound, 2);
	assert.equal(result.startingPlayerIndex, 1);
	assert.equal(result.currentPlayerIndex, 1);
	assert.equal(result.phase, 'handoff');
	assert.equal(result.players[0].roundWins, 1);
	assert.equal(result.players[0].hand.length, 2);
	assert.equal(result.players[0].status, 'playing');
  });

  test('nextRound ends the game after the configured number of rounds', () => {
	const state = createTestState([player('Ana', ['K'], 'stood'), player('Bia', ['2'], 'stood')], {
	  phase: 'roundOver',
	  currentRound: 3,
	});
	assert.equal(nextRound(state).phase, 'gameOver');
  });

  test('getGameWinners returns the players with most round wins', () => {
	const players = [player('Ana', [], 'stood', 2), player('Bia', [], 'stood', 2), player('Caio', [], 'stood', 1)];
	assert.deepEqual(getGameWinners(players), [0, 1]);
  });

  test('getGameWinners returns nobody when no round was won', () => {
	const players = [player('Ana', [], 'stood'), player('Bia', [], 'stood')];
	assert.deepEqual(getGameWinners(players), []);
  });
});
