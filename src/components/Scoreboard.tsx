import type { GameState } from '../game/types';
import { pluralize } from './labels';

interface ScoreboardProps {
  game: GameState;
  onExit: () => void;
}

function getRoundCell(winners: readonly number[] | undefined, playerIndex: number): string {
  if (!winners) {
	return '';
  }
  return winners.includes(playerIndex) ? '🏆' : '–';
}

export function Scoreboard({ game, onExit }: ScoreboardProps) {
  const { settings, players, roundHistory, currentRound, currentPlayerIndex, phase } = game;
  const roundIndexes = Array.from({ length: settings.totalRounds }, (_, index) => index);
  const isTurnPhase = phase === 'handoff' || phase === 'turn' || phase === 'turnResult';

  return (
	<aside className="scoreboard panel">
	  <h2 className="scoreboard__title">Placar</h2>
	  <div className="scoreboard__info">
		<span>
		  Partida <strong>{currentRound}</strong> de {settings.totalRounds}
		</span>
		<span>{pluralize(settings.deckCount, 'baralho', 'baralhos')}</span>
	  </div>
	  <table className="scoreboard__table">
		<thead>
		  <tr>
			<th className="scoreboard__name">Jogador</th>
			{roundIndexes.map((roundIndex) => (
			  <th
				key={roundIndex}
				className={roundIndex + 1 === currentRound && phase !== 'gameOver' ? 'scoreboard__round--current' : undefined}
				title={`Partida ${roundIndex + 1}`}
			  >
				P{roundIndex + 1}
			  </th>
			))}
			<th title="Partidas vencidas">Total</th>
		  </tr>
		</thead>
		<tbody>
		  {players.map((player, playerIndex) => {
			const isCurrent = isTurnPhase && playerIndex === currentPlayerIndex;
			return (
			  <tr key={playerIndex} className={isCurrent ? 'scoreboard__row--current' : undefined}>
				<td className="scoreboard__name" title={player.name}>
				  {isCurrent ? '▶ ' : ''}
				  {player.name}
				</td>
				{roundIndexes.map((roundIndex) => (
				  <td key={roundIndex}>{getRoundCell(roundHistory[roundIndex], playerIndex)}</td>
				))}
				<td className="scoreboard__total">{player.roundWins}</td>
			  </tr>
			);
		  })}
		</tbody>
	  </table>
	  <div className="scoreboard__footer">
		<button type="button" className="link-button" onClick={onExit}>
		  Sair do jogo
		</button>
	  </div>
	</aside>
  );
}
