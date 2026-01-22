
import React, { useState, useCallback } from 'react';
import { GameState, GameSettings } from './types';
import GameCanvas from './components/GameCanvas';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [settings, setSettings] = useState<GameSettings>({
    soundEnabled: true,
    highScore: Number(localStorage.getItem('nitro_highscore')) || 0
  });

  const startGame = () => {
    setScore(0);
    setCoins(0);
    setGameState(GameState.PLAYING);
  };

  const onGameOver = useCallback((finalScore: number, finalCoins: number) => {
    setScore(finalScore);
    setCoins(finalCoins);
    setGameState(GameState.GAMEOVER);
    if (finalScore > settings.highScore) {
      setSettings(prev => ({ ...prev, highScore: finalScore }));
      localStorage.setItem('nitro_highscore', finalScore.toString());
    }
  }, [settings.highScore]);

  const toggleSound = () => {
    setSettings(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-rose-600 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600 rounded-full blur-[120px]"></div>
      </div>

      <header className="mb-6 text-center z-10">
        <h1 className="text-4xl md:text-6xl font-game font-bold text-white tracking-tighter italic">
          NITRO<span className="text-rose-600">CYCLE</span>
        </h1>
        <p className="text-zinc-400 mt-2 uppercase tracking-widest text-sm font-semibold">Race through the neon night</p>
      </header>

      <div className="relative z-10">
        {gameState === GameState.START && (
          <div className="bg-zinc-900/80 backdrop-blur-md p-8 rounded-2xl border border-zinc-800 shadow-2xl text-center w-80">
            <h2 className="text-2xl font-game text-white mb-6">READY?</h2>
            <div className="space-y-4 mb-8 text-zinc-300 text-sm">
              <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                <span>MOVE LEFT/RIGHT</span>
                <span className="text-rose-500 font-bold">← →</span>
              </div>
              <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                <span>ACCELERATE</span>
                <span className="text-rose-500 font-bold">↑</span>
              </div>
              <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                <span>COLLECT COINS</span>
                <span className="text-amber-400 font-bold">$</span>
              </div>
            </div>
            <button
              onClick={startGame}
              className="w-full bg-rose-600 hover:bg-rose-500 text-white font-game py-4 rounded-xl transition-all transform hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(225,29,72,0.4)]"
            >
              START RACE
            </button>
            <div className="mt-6 text-zinc-500 text-xs uppercase tracking-tighter">
              BEST SCORE: {settings.highScore}
            </div>
          </div>
        )}

        {gameState === GameState.PLAYING && (
          <div className="relative">
            <GameCanvas 
              onGameOver={onGameOver} 
              isPaused={false} 
              soundEnabled={settings.soundEnabled} 
            />
            <button 
              onClick={toggleSound}
              className="absolute top-4 right-4 bg-zinc-900/50 p-2 rounded-full text-white hover:bg-zinc-800 transition-colors"
            >
              {settings.soundEnabled ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" /></svg>
              )}
            </button>
          </div>
        )}

        {gameState === GameState.GAMEOVER && (
          <div className="bg-zinc-900/90 backdrop-blur-xl p-10 rounded-2xl border border-rose-900/50 shadow-[0_0_50px_rgba(225,29,72,0.2)] text-center w-80 animate-in fade-in zoom-in duration-300">
            <h2 className="text-3xl font-game text-rose-500 mb-2">CRASHED!</h2>
            <p className="text-zinc-400 mb-6 uppercase text-xs tracking-[0.2em]">Game Over</p>
            
            <div className="space-y-4 mb-8">
              <div className="flex flex-col">
                <span className="text-zinc-500 text-xs font-semibold uppercase">Final Score</span>
                <span className="text-4xl font-game text-white">{score}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-amber-500 text-xs font-semibold uppercase">Coins Collected</span>
                <span className="text-2xl font-game text-amber-400">{coins}</span>
              </div>
              
              {score >= settings.highScore && score > 0 && (
                <div className="text-rose-400 text-xs font-bold animate-pulse mt-2">NEW BEST RECORD!</div>
              )}
            </div>

            <button
              onClick={startGame}
              className="w-full bg-white hover:bg-zinc-200 text-black font-game py-4 rounded-xl transition-all transform hover:scale-105 active:scale-95 mb-4"
            >
              RETRY
            </button>
            <button
              onClick={() => setGameState(GameState.START)}
              className="w-full text-zinc-500 hover:text-white transition-colors text-sm font-game"
            >
              MAIN MENU
            </button>
          </div>
        )}
      </div>

      <footer className="mt-8 text-zinc-600 text-xs font-medium tracking-widest z-10">
        POWERED BY REACT & HTML5 CANVAS
      </footer>
    </div>
  );
};

export default App;
