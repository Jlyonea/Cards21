import { useState, type FormEvent } from 'react';
import { DECK_COUNT_OPTIONS, MAX_PLAYERS, MAX_ROUNDS, MIN_PLAYERS, MIN_ROUNDS } from '../game/game';
import type { DeckCount, GameSettings } from '../game/types';
import { pluralize } from './labels';

interface SetupScreenProps {
  initialSettings: GameSettings;
  onStart: (settings: GameSettings) => void;
}

const MAX_NAME_LENGTH = 20;
const ROUND_OPTIONS = Array.from({ length: MAX_ROUNDS - MIN_ROUNDS + 1 }, (_, index) => MIN_ROUNDS + index);

function defaultPlayerName(index: number): string {
  return `Jogador ${index + 1}`;
}

export function SetupScreen({ initialSettings, onStart }: SetupScreenProps) {
  const [playerNames, setPlayerNames] = useState<string[]>(initialSettings.playerNames);
  const [deckCount, setDeckCount] = useState<DeckCount>(initialSettings.deckCount);
  const [totalRounds, setTotalRounds] = useState(initialSettings.totalRounds);

  function addPlayer() {
	if (playerNames.length < MAX_PLAYERS) {
	  setPlayerNames([...playerNames, defaultPlayerName(playerNames.length)]);
	}
  }

  function removePlayer() {
	if (playerNames.length > MIN_PLAYERS) {
	  setPlayerNames(playerNames.slice(0, -1));
	}
  }

  function renamePlayer(index: number, name: string) {
	setPlayerNames(playerNames.map((current, currentIndex) => (currentIndex === index ? name : current)));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
	event.preventDefault();
	onStart({
	  playerNames: playerNames.map((name, index) => name.trim() || defaultPlayerName(index)),
	  deckCount,
	  totalRounds,
	});
  }

  return (
	<form className="setup felt" onSubmit={handleSubmit}>
	  <h1 className="setup__title">21</h1>
	  <p className="setup__subtitle">Jogo de cartas para jogar no mesmo computador</p>

	  <section className="setup__section">
		<h2>Jogadores</h2>
		<div className="stepper">
		  <button
			type="button"
			className="stepper__button"
			onClick={removePlayer}
			disabled={playerNames.length <= MIN_PLAYERS}
			aria-label="Remover jogador"
		  >
			−
		  </button>
		  <span className="stepper__value">{playerNames.length}</span>
		  <button
			type="button"
			className="stepper__button"
			onClick={addPlayer}
			disabled={playerNames.length >= MAX_PLAYERS}
			aria-label="Adicionar jogador"
		  >
			+
		  </button>
		</div>
		<ol className="player-name-list">
		  {playerNames.map((name, index) => (
			<li key={index}>
			  <label className="player-name-field">
				<span>Jogador {index + 1}</span>
				<input
				  type="text"
				  value={name}
				  maxLength={MAX_NAME_LENGTH}
				  placeholder={defaultPlayerName(index)}
				  onChange={(event) => renamePlayer(index, event.target.value)}
				/>
			  </label>
			</li>
		  ))}
		</ol>
	  </section>

	  <section className="setup__section">
		<h2>Baralhos</h2>
		<div className="option-group">
		  {DECK_COUNT_OPTIONS.map((count) => (
			<button
			  key={count}
			  type="button"
			  className={`option-button${count === deckCount ? ' option-button--selected' : ''}`}
			  aria-pressed={count === deckCount}
			  onClick={() => setDeckCount(count)}
			>
			  {pluralize(count, 'baralho', 'baralhos')}
			</button>
		  ))}
		</div>
		<p className="setup__hint">{deckCount * 52} cartas no monte (sem coringas).</p>
	  </section>

	  <section className="setup__section">
		<h2>Partidas</h2>
		<div className="option-group">
		  {ROUND_OPTIONS.map((rounds) => (
			<button
			  key={rounds}
			  type="button"
			  className={`option-button${rounds === totalRounds ? ' option-button--selected' : ''}`}
			  aria-pressed={rounds === totalRounds}
			  onClick={() => setTotalRounds(rounds)}
			>
			  {rounds}
			</button>
		  ))}
		</div>
		<p className="setup__hint">O jogo termina após {pluralize(totalRounds, 'partida', 'partidas')}.</p>
	  </section>

	  <details className="rules">
		<summary>Regras</summary>
		<ul>
		  <li>Cada jogador começa com 2 cartas e só vê as próprias cartas.</li>
		  <li>Na sua vez, compre uma carta ou pare.</li>
		  <li>Se a soma passar de 21, você é eliminado da partida.</li>
		  <li>Quem parou espera os outros pararem ou serem eliminados.</li>
		  <li>Vence a partida quem chegar a 21 ou mais perto (empates pontuam para todos).</li>
		  <li>Valores: A = 1, cartas numéricas = seu número, J, Q e K = 10.</li>
		</ul>
	  </details>

	  <button type="submit" className="primary-button setup__start">
		Começar jogo
	  </button>
	</form>
  );
}
