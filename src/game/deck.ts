import type { Card, Rank, Suit } from './types.ts';

export type RandomSource = () => number;

export const SUITS: readonly Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];

export const RANKS: readonly Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

export const SUIT_SYMBOLS: Record<Suit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};

export function createShoe(deckCount: number): Card[] {
  const cards: Card[] = [];
  for (let deckIndex = 0; deckIndex < deckCount; deckIndex++) {
	for (const suit of SUITS) {
	  for (const rank of RANKS) {
		cards.push({ id: `${deckIndex}-${rank}-${suit}`, suit, rank });
	  }
	}
  }
  return cards;
}

export function shuffle<T>(items: readonly T[], random: RandomSource = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
	const j = Math.floor(random() * (i + 1));
	[result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Builds a new shuffled shoe without the cards that are still in the players' hands. */
export function rebuildShoe(deckCount: number, cardsInUse: readonly Card[], random: RandomSource = Math.random): Card[] {
  const usedIds = new Set(cardsInUse.map((card) => card.id));
  return shuffle(
	createShoe(deckCount).filter((card) => !usedIds.has(card.id)),
	random,
  );
}

export function formatCard(card: Card): string {
  return `${card.rank}${SUIT_SYMBOLS[card.suit]}`;
}

export function isRedSuit(suit: Suit): boolean {
  return suit === 'hearts' || suit === 'diamonds';
}
