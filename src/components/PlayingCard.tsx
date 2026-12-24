import { formatCard, isRedSuit, SUIT_SYMBOLS } from '../game/deck';
import type { Card } from '../game/types';

interface PlayingCardProps {
  card?: Card;
  faceDown?: boolean;
  size?: 'normal' | 'small';
  highlighted?: boolean;
  animated?: boolean;
}

const FACE_RANKS = new Set(['J', 'Q', 'K']);

export function PlayingCard({ card, faceDown = false, size = 'normal', highlighted = false, animated = false }: PlayingCardProps) {
  const classNames = ['playing-card', `playing-card--${size}`];
  if (highlighted) {
	classNames.push('playing-card--highlighted');
  }
  if (animated) {
	classNames.push('playing-card--dealt');
  }

  if (faceDown || !card) {
	classNames.push('playing-card--back');
	return <div className={classNames.join(' ')} aria-label="Carta virada" />;
  }

  const symbol = SUIT_SYMBOLS[card.suit];
  classNames.push(isRedSuit(card.suit) ? 'playing-card--red' : 'playing-card--black');

  return (
	<div className={classNames.join(' ')} aria-label={formatCard(card)}>
	  <span className="playing-card__corner playing-card__corner--top">
		<span>{card.rank}</span>
		<span>{symbol}</span>
	  </span>
	  <span className="playing-card__center">{FACE_RANKS.has(card.rank) ? `${card.rank}${symbol}` : symbol}</span>
	  <span className="playing-card__corner playing-card__corner--bottom">
		<span>{card.rank}</span>
		<span>{symbol}</span>
	  </span>
	</div>
  );
}
