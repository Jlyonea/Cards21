import { getGameWinners } from '../game/game';
import type { Player } from '../game/types';
import { formatNameList, pluralize } from './labels';

interface FinalResultProps {
  players: Player[];
  onPlayAgain: () => void;
  onNewSetup: () => void;
}

export function FinalResult({ players, onPlayAgain, onNewSetup }: FinalResultProps) {
  const winners = getGameWinners(players);
  const winnerNames = winners.map((index) => players[index].name);
  const ranking = players
	.map((player, index) => ({ player, index }))
	.sort((a, b) => b.player.roundWins - a.player.roundWins);

  let headline: string;
  if (winnerNames.length === 0) {
	headline = 'Ninguém venceu nenhuma partida.';
  } else if (winnerNames.length === 1) {
	headline = `🏆 ${winnerNames[0]} é o campeão!`;
  } else {
	headline = `🏆 Empate entre ${formatNameList(winnerNames)}!`;
  }

  return (
	<div className="result-panel">
	  <h2>Fim de jogo</h2>
	  <p className="result-panel__headline">{headline}</p>
	  <ol className="ranking">
		{ranking.map(({ player, index }) => {
		  const position = 1 + players.filter((other) => other.roundWins > player.roundWins).length;
		  return (
			<li key={index} className={`ranking__item${winners.includes(index) ? ' ranking__item--winner' : ''}`}>
			  <span>
				{position}º {player.name}
			  </span>
			  <span>{pluralize(player.roundWins, 'vitória', 'vitórias')}</span>
			</li>
		  );
		})}
	  </ol>
	  <div className="button-row">
		<button type="button" className="primary-button" onClick={onPlayAgain}>
		  Jogar novamente
		</button>
		<button type="button" className="secondary-button" onClick={onNewSetup}>
		  Nova configuração
		</button>
	  </div>
	</div>
  );
}
