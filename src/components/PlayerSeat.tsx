import type { Player } from '../game/types';
import { STATUS_LABELS } from './labels';
import { PlayingCard } from './PlayingCard';

interface PlayerSeatProps {
  player: Player;
  isCurrent: boolean;
}

export function PlayerSeat({ player, isCurrent }: PlayerSeatProps) {
  return (
	<div className={`player-seat player-seat--${player.status}${isCurrent ? ' player-seat--current' : ''}`}>
	  <div className="player-seat__name" title={player.name}>
		{player.name}
	  </div>
	  <div className="player-seat__cards">
		{player.hand.map((card) => (
		  <PlayingCard key={card.id} faceDown size="small" />
		))}
	  </div>
	  <span className={`status-badge status-badge--${isCurrent ? 'current' : player.status}`}>
		{isCurrent ? 'Na vez' : STATUS_LABELS[player.status]}
	  </span>
	</div>
  );
}
