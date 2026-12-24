import { pluralize } from './labels';

interface DeckPileProps {
  remaining: number;
  canDraw: boolean;
  onDraw: () => void;
}

const CARDS_PER_LAYER = 10;
const MAX_LAYERS = 8;

export function DeckPile({ remaining, canDraw, onDraw }: DeckPileProps) {
  const layerCount = Math.max(1, Math.min(MAX_LAYERS, Math.ceil(remaining / CARDS_PER_LAYER)));

  return (
	<div className="deck-pile">
	  <button
		type="button"
		className={`deck-stack${canDraw ? ' deck-stack--active' : ''}`}
		onClick={onDraw}
		disabled={!canDraw}
		title={canDraw ? 'Comprar carta' : undefined}
		aria-label="Baralho"
	  >
		{Array.from({ length: layerCount }, (_, index) => (
		  <span key={index} className="deck-stack__layer" style={{ transform: `translate(${-index * 2}px, ${-index * 2}px)` }} />
		))}
	  </button>
	  <span className="deck-pile__count">{pluralize(remaining, 'carta', 'cartas')} no monte</span>
	</div>
  );
}
