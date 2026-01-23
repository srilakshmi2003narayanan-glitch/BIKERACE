
import React, { useState, useCallback, useEffect } from 'react';
import { GameState, GameSettings } from './types';
import GameCanvas from './components/GameCanvas';
import { audioService } from './services/audioService';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [activeInput, setActiveInput] = useState<'left' | 'right' | 'up' | 'none'>('none');
  const [settings, setSettings] = useState<GameSettings>({
    soundEnabled: true,
    highScore: Number(localStorage.getItem('nitro_highscore')) || 0
  });

  // Ensure audio is initialized on first interaction
  useEffect(() => {
    const initAudio = () => {
      audioService.init();
      window.removeEventListener('click', initAudio);
      window.removeEventListener('keydown', initAudio);
    };
    window.addEventListener('click', initAudio);
    window.addEventListener('keydown', initAudio);
    return () => {
      window.removeEventListener('click', initAudio);
      window.removeEventListener('keydown', initAudio);
    };
  }, []);

  const startGame = () => {
    setScore(0);
    setCoins(0);
    setGameState(GameState.PLAYING);
    if (settings.soundEnabled) {
      audioService.startMusic();
    }
  };

  const onGameOver = useCallback((finalScore: number, finalCoins: number) => {
    setScore(finalScore);
    setCoins(finalCoins);
    setGameState(GameState.GAMEOVER);
    audioService.stopMusic();
    if (finalScore > settings.highScore) {
      setSettings(prev => ({ ...prev, highScore: finalScore }));
      localStorage.setItem('nitro_highscore', finalScore.toString());
    }
  }, [settings.highScore]);

  const toggleSound = () => {
    const newVal = !settings.soundEnabled;
    setSettings(prev => ({ ...prev, soundEnabled: newVal }));
    audioService.setEnabled(newVal);
    if (newVal && gameState === GameState.PLAYING) {
      audioService.startMusic();
    } else {
      audioService.stopMusic();
    }
  };

  const handleMobileInput = (input: 'left' | 'right' | 'up' | 'none') => {
    setActiveInput(input);
    if (input !== 'none') {
      setTimeout(() => setActiveInput('none'), 100);
    }
  };

  return (
    <div className="fixed inset-0 bg-zinc-950 flex flex-col items-center justify-center overflow-hidden font-sans">
      {/* Dynamic Background */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-rose-600 rounded-full blur-[140px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600 rounded-full blur-[140px] animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <header className="mb-2 md:mb-6 text-center z-10 shrink-0 px-4 pt-4 sm:pt-0">
        <h1 className="text-3xl md:text-6xl font-game font-bold text-white tracking-tighter italic drop-shadow-lg">
          NITRO<span className="text-rose-600">CYCLE</span>
        </h1>
        <p className="hidden sm:block text-zinc-500 mt-1 uppercase tracking-[0.3em] text-[10px] md:text-xs font-bold">Velocity Pursuit</p>
      </header>

      <main className="relative z-10 w-full flex-1 flex flex-col items-center justify-center p-2 sm:p-4 overflow-hidden">
        
        {gameState === GameState.START && (
          <div className="bg-zinc-900/90 backdrop-blur-xl p-6 sm:p-10 rounded-3xl border border-zinc-800 shadow-2xl text-center w-full max-w-[340px] animate-in fade-in zoom-in duration-300">
            <h2 className="text-xl sm:text-2xl font-game text-white mb-6">RACE READY?</h2>
            <div className="space-y-3 mb-8 text-zinc-400 text-xs sm:text-sm">
              <div className="flex justify-between items-center bg-zinc-950/50 p-3 rounded-xl border border-zinc-800">
                <span>STEERING</span>
                <span className="text-rose-500 font-bold font-game">LEFT / RIGHT</span>
              </div>
              <div className="flex justify-between items-center bg-zinc-950/50 p-3 rounded-xl border border-zinc-800">
                <span>BOOST</span>
                <span className="text-rose-500 font-bold font-game">UP ARROW</span>
              </div>
            </div>
            <button
              onClick={startGame}
              className="w-full bg-rose-600 hover:bg-rose-500 text-white font-game py-5 rounded-2xl transition-all transform hover:scale-[1.02] active:scale-95 shadow-[0_0_30px_rgba(225,29,72,0.5)]"
            >
              IGNITION
            </button>
            <div className="mt-8 pt-6 border-t border-zinc-800 flex justify-between items-center">
              <span className="text-zinc-600 text-[10px] uppercase font-bold tracking-widest">Personal Best</span>
              <span className="text-white font-game text-lg">{settings.highScore}</span>
            </div>
          </div>
        )}

        {gameState === GameState.PLAYING && (
          <div className="relative w-full h-full flex flex-col items-center justify-center">
            <GameCanvas 
              onGameOver={onGameOver} 
              isPaused={false} 
              soundEnabled={settings.soundEnabled}
              externalInput={activeInput}
            />
            
            <div className="mt-4 flex gap-4 w-full max-w-[400px] px-2 sm:hidden">
              <button 
                onPointerDown={() => handleMobileInput('left')}
                className="flex-1 aspect-square bg-zinc-800/80 active:bg-rose-600/80 rounded-2xl flex items-center justify-center text-white border-b-4 border-zinc-900 active:border-rose-900 transition-all select-none"
              >
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
              </button>
              <button 
                onPointerDown={() => handleMobileInput('up')}
                className="flex-1 aspect-square bg-zinc-800/80 active:bg-blue-600/80 rounded-2xl flex items-center justify-center text-white border-b-4 border-zinc-900 active:border-blue-900 transition-all select-none"
              >
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
              </button>
              <button 
                onPointerDown={() => handleMobileInput('right')}
                className="flex-1 aspect-square bg-zinc-800/80 active:bg-rose-600/80 rounded-2xl flex items-center justify-center text-white border-b-4 border-zinc-900 active:border-rose-900 transition-all select-none"
              >
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
              </button>
            </div>

            <button 
              onClick={toggleSound}
              className="absolute top-2 right-2 sm:top-4 sm:right-4 bg-zinc-900/80 p-3 rounded-full text-white hover:bg-zinc-800 transition-colors z-20 border border-zinc-700 shadow-xl"
            >
              {settings.soundEnabled ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" /></svg>
              )}
            </button>
          </div>
        )}

        {gameState === GameState.GAMEOVER && (
          <div className="bg-zinc-900/95 backdrop-blur-2xl p-8 sm:p-12 rounded-[2rem] border border-rose-900/40 shadow-[0_0_80px_rgba(225,29,72,0.15)] text-center w-full max-w-[360px] animate-in fade-in zoom-in duration-500">
            <h2 className="text-3xl sm:text-4xl font-game text-rose-500 mb-2">WRECKED</h2>
            <p className="text-zinc-500 mb-10 uppercase text-[10px] tracking-[0.4em] font-black">Circuit Failure</p>
            
            <div className="grid grid-cols-2 gap-4 mb-10">
              <div className="bg-zinc-950/60 p-4 rounded-2xl border border-zinc-800">
                <span className="text-zinc-500 text-[10px] font-bold uppercase block mb-1">Score</span>
                <span className="text-2xl font-game text-white">{score}</span>
              </div>
              <div className="bg-zinc-950/60 p-4 rounded-2xl border border-zinc-800">
                <span className="text-amber-500 text-[10px] font-bold uppercase block mb-1">Credits</span>
                <span className="text-2xl font-game text-amber-400">{coins}</span>
              </div>
            </div>
            
            {score >= settings.highScore && score > 0 && (
              <div className="text-rose-400 text-[11px] font-black tracking-widest animate-pulse mb-8 py-2 px-4 bg-rose-500/10 rounded-full inline-block">NEW CIRCUIT RECORD</div>
            )}

            <button
              onClick={startGame}
              className="w-full bg-white hover:bg-zinc-200 text-black font-game py-5 rounded-2xl transition-all transform hover:scale-[1.02] active:scale-95 mb-4 shadow-xl"
            >
              REBOOT
            </button>
            <button
              onClick={() => setGameState(GameState.START)}
              className="w-full text-zinc-600 hover:text-white transition-colors text-xs font-game uppercase tracking-widest"
            >
              Return to Hangar
            </button>
          </div>
        )}
      </main>

      <footer className="h-12 flex items-center justify-center shrink-0 w-full bg-zinc-950/80 backdrop-blur-sm border-t border-zinc-900/50 z-20">
        <span className="text-zinc-700 text-[9px] font-bold uppercase tracking-[0.4em]">Engine v1.0 // Nitro Dynamics</span>
      </footer>
    </div>
  );
};

export default App;
