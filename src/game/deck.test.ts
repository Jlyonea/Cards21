import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createShoe, formatCard, rebuildShoe, shuffle } from './deck.ts';

describe('deck', () => {
  test('createShoe builds 52 cards per deck without jokers', () => {
	for (const deckCount of [1, 2, 3]) {
	  const shoe = createShoe(deckCount);
	  assert.equal(shoe.length, 52 * deckCount);
	}
  });

  test('createShoe gives every card a unique id across multiple decks', () => {
	const shoe = createShoe(3);
	assert.equal(new Set(shoe.map((card) => card.id)).size, shoe.length);
  });

  test('createShoe has four copies of each rank per deck', () => {
	const shoe = createShoe(2);
	const aces = shoe.filter((card) => card.rank === 'A');
	assert.equal(aces.length, 8);
  });

  test('shuffle keeps all items and does not mutate the input', () => {
	const original = createShoe(1);
	const copy = [...original];
	const shuffled = shuffle(original, () => 0.3);
	assert.deepEqual(original, copy);
	assert.equal(shuffled.length, original.length);
	assert.deepEqual(
	  [...shuffled].map((card) => card.id).sort(),
	  [...original].map((card) => card.id).sort(),
	);
  });

  test('rebuildShoe excludes the cards that are in use', () => {
	const inUse = createShoe(1).slice(0, 5);
	const shoe = rebuildShoe(1, inUse, () => 0.5);
	assert.equal(shoe.length, 47);
	const ids = new Set(shoe.map((card) => card.id));
	for (const card of inUse) {
	  assert.equal(ids.has(card.id), false);
	}
  });

  test('formatCard shows rank and suit symbol', () => {
	assert.equal(formatCard({ id: 'x', rank: '10', suit: 'hearts' }), '10♥');
	assert.equal(formatCard({ id: 'y', rank: 'K', suit: 'spades' }), 'K♠');
  });
});
