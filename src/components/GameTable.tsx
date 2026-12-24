import { formatCard } from '../game/deck';
import {
  calculateHandValue,
  drawCard,
  endTurn,
  isRoundFinished,
  nextRound,
  revealTurn,
  stand,
  TARGET_SCORE,
} from '../game/game';
import type { GameState } from '../game/types';
import { DeckPile } from './DeckPile';
import { FinalResult } from './FinalResult';
import { PlayerSeat } from './PlayerSeat';
import { PlayingCard } from './PlayingCard';
import { RoundResult } from './RoundResult';
import { Scoreboard } from './Scoreboard';

interface GameTableProps {
  game: GameState;
  onGameChange: (game: GameState) => void;
  onPlayAgain: () => void;
  onExit: () => void;
}

export function GameTable({ game, onGameChange, onPlayAgain, onExit }: GameTableProps) {
  const { players, phase, currentPlayerIndex, lastAction } = game;
  const currentPlayer = players[currentPlayerIndex];
  const isTurnPhase = phase === 'handoff' || phase === 'turn' || phase === 'turnResult';
  const isHandVisible = phase === 'turn' || phase === 'turnResult';
  const handValue = calculateHandValue(currentPlayer.hand);
  const lastDrawnCardId = lastAction?.type === 'draw' ? lastAction.card.id : null;

  function handleExit() {
	if (phase === 'gameOver' || window.confirm('Sair do jogo atual? A pontuação será perdida.')) {
	  onExit();
	}
  }

  function renderActionPanel() {
	if (phase === 'handoff') {
	  return (
		<div className="action-panel">
		  <h2>Vez de {currentPlayer.name}</h2>
		  <p>
			Passe o computador para <strong>{currentPlayer.name}</strong>. Os outros jogadores não devem olhar a tela.
		  </p>
		  <button type="button" className="primary-button" onClick={() => onGameChange(revealTurn(game))}>
			Mostrar minhas cartas
		  </button>
		</div>
	  );
	}

	if (phase === 'turn') {
	  return (
		<div className="action-panel">
		  <h2>{currentPlayer.name}, sua vez</h2>
		  <p>
			Sua soma é <strong>{handValue}</strong>. Compre uma carta ou pare.
		  </p>
		  <div className="button-row">
			<button type="button" className="primary-button" onClick={() => onGameChange(drawCard(game))}>
			  Comprar carta
			</button>
			<button type="button" className="secondary-button" onClick={() => onGameChange(stand(game))}>
			  Parar
			</button>
		  </div>
		</div>
	  );
	}

	if (phase === 'turnResult' && lastAction) {
	  let message: string;
	  let messageClass = '';
	  if (lastAction.type === 'stand') {
		message = `Você parou com ${handValue}. Aguarde os outros jogadores.`;
	  } else if (lastAction.busted) {
		message = `Você comprou ${formatCard(lastAction.card)} e estourou com ${handValue}! Está eliminado desta partida.`;
		messageClass = 'message--danger';
	  } else {
		message = `Você comprou ${formatCard(lastAction.card)}. Sua soma agora é ${handValue}.`;
		if (handValue === TARGET_SCORE) {
		  messageClass = 'message--success';
		}
	  }

	  return (
		<div className="action-panel">
		  <h2>Fim do turno de {currentPlayer.name}</h2>
		  <p className={messageClass}>{message}</p>
		  <button type="button" className="primary-button" onClick={() => onGameChange(endTurn(game))}>
			{isRoundFinished(players) ? 'Ver resultado da partida' : 'Próximo jogador'}
		  </button>
		</div>
	  );
	}

	return null;
  }

  return (
	<div className="game-screen">
	  <section className="table felt">
		{isTurnPhase && (
		  <div className="table__seats">
			{players.map((player, index) => (
			  <PlayerSeat key={index} player={player} isCurrent={index === currentPlayerIndex} />
			))}
		  </div>
		)}

		<div className="table__center">
		  <DeckPile
			remaining={game.deck.length}
			canDraw={phase === 'turn'}
			onDraw={() => onGameChange(drawCard(game))}
		  />
		  {isTurnPhase && renderActionPanel()}
		</div>

		{isTurnPhase && (
		  <div className="hand-area">
			<div className="hand-area__title">
			  Cartas de <strong>{currentPlayer.name}</strong>
			  {isHandVisible && <span className="hand-area__value">Soma: {handValue}</span>}
			</div>
			<div className="hand-area__cards">
			  {currentPlayer.hand.map((card) => (
				<PlayingCard
				  key={card.id}
				  card={card}
				  faceDown={!isHandVisible}
				  highlighted={isHandVisible && card.id === lastDrawnCardId}
				  animated={card.id === lastDrawnCardId}
				/>
			  ))}
			</div>
		  </div>
		)}

		{phase === 'roundOver' && <RoundResult game={game} onContinue={() => onGameChange(nextRound(game))} />}

		{phase === 'gameOver' && <FinalResult players={players} onPlayAgain={onPlayAgain} onNewSetup={onExit} />}
	  </section>

	  <Scoreboard game={game} onExit={handleExit} />
	</div>
  );
}
