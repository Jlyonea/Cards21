import { calculateHandValue, isLastRound } from '../game/game';
import type { GameState } from '../game/types';
import { formatNameList } from './labels';
import { PlayingCard } from './PlayingCard';

interface RoundResultProps {
  game: GameState;
  onContinue: () => void;
}

export function RoundResult({ game, onContinue }: RoundResultProps) {
  const { players, roundWinners, currentRound, settings } = game;
  const winnerNames = roundWinners.map((index) => players[index].name);

  let headline: string;
  if (winnerNames.length === 0) {
	headline = 'Todos estouraram! Ninguém pontua nesta partida.';
  } else if (winnerNames.length === 1) {
	headline = `🏆 ${winnerNames[0]} venceu a partida!`;
  } else {
	headline = `🏆 Empate entre ${formatNameList(winnerNames)}!`;
  }

  return (
	<div className="result-panel">
	  <h2>
		Fim da partida {currentRound} de {settings.totalRounds}
	  </h2>
	  <p className="result-panel__headline">{headline}</p>
	  <div className="revealed-hands">
		{players.map((player, index) => {
		  const isWinner = roundWinners.includes(index);
		  const isBusted = player.status === 'busted';
		  return (
			<div
			  key={index}
			  className={`revealed-hand${isWinner ? ' revealed-hand--winner' : ''}${isBusted ? ' revealed-hand--busted' : ''}`}
			>
			  <div className="revealed-hand__header">
				<span className="revealed-hand__name" title={player.name}>
				  {isWinner ? '🏆 ' : ''}
				  {player.name}
				</span>
				<span className="revealed-hand__value">
				  {calculateHandValue(player.hand)}
				  {isBusted ? ' (estourou)' : ''}
				</span>
			  </div>
			  <div className="revealed-hand__cards">
				{player.hand.map((card) => (
				  <PlayingCard key={card.id} card={card} size="small" />
				))}
			  </div>
			</div>
		  );
		})}
	  </div>
	  <button type="button" className="primary-button" onClick={onContinue}>
		{isLastRound(game) ? 'Ver resultado final' : 'Próxima partida'}
	  </button>
	</div>
  );
}
