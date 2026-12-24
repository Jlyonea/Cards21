import { useState } from 'react';
import { GameTable } from './components/GameTable';
import { SetupScreen } from './components/SetupScreen';
import { createGame } from './game/game';
import type { GameSettings, GameState } from './game/types';
import './App.css';

const DEFAULT_SETTINGS: GameSettings = {
  playerNames: ['Jogador 1', 'Jogador 2'],
  deckCount: 1,
  totalRounds: 3,
};

export default function App() {
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [game, setGame] = useState<GameState | null>(null);

  function handleStart(newSettings: GameSettings) {
	setSettings(newSettings);
	setGame(createGame(newSettings));
  }

  return (
	<main className="app">
	  {game ? (
		<GameTable
		  game={game}
		  onGameChange={setGame}
		  onPlayAgain={() => setGame(createGame(settings))}
		  onExit={() => setGame(null)}
		/>
	  ) : (
		<SetupScreen initialSettings={settings} onStart={handleStart} />
	  )}
	</main>
  );
}
