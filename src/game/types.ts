export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
}

export type PlayerStatus = 'playing' | 'stood' | 'busted';

export interface Player {
  name: string;
  hand: Card[];
  status: PlayerStatus;
  roundWins: number;
}

export type DeckCount = 1 | 2 | 3;

export interface GameSettings {
  playerNames: string[];
  deckCount: DeckCount;
  totalRounds: number;
}

/**
 * handoff: cards hidden, waiting for the current player to take the computer.
 * turn: current player sees the hand and chooses to draw or stand.
 * turnResult: outcome of the action is shown before handing off.
 */
export type GamePhase = 'handoff' | 'turn' | 'turnResult' | 'roundOver' | 'gameOver';

export type LastAction =
  | { type: 'draw'; card: Card; busted: boolean }
  | { type: 'stand' };

export interface GameState {
  settings: GameSettings;
  players: Player[];
  deck: Card[];
  currentRound: number;
  startingPlayerIndex: number;
  currentPlayerIndex: number;
  phase: GamePhase;
  lastAction: LastAction | null;
  roundWinners: number[];
  roundHistory: number[][];
}
