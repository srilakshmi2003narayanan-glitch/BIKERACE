
export enum GameState {
  START = 'START',
  PLAYING = 'PLAYING',
  GAMEOVER = 'GAMEOVER'
}

export interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
  lane: number;
  targetX: number;
  tilt: number;
}

export interface Obstacle {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'cone' | 'rock' | 'barrier';
  speedMultiplier: number;
}

export interface Coin {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface GameSettings {
  soundEnabled: boolean;
  highScore: number;
}
