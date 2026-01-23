
import React, { useEffect, useRef, useCallback } from 'react';
import { 
  CANVAS_WIDTH, 
  CANVAS_HEIGHT, 
  LANES, 
  LANE_WIDTH, 
  PLAYER_WIDTH, 
  PLAYER_HEIGHT, 
  INITIAL_SPEED, 
  ACCELERATION, 
  OBSTACLE_SPAWN_RATE,
  COIN_SPAWN_RATE,
  MIN_OBSTACLE_GAP,
  COIN_SCORE_VALUE
} from '../constants';
import { Player, Obstacle, Coin } from '../types';
import { audioService } from '../services/audioService';

interface GameCanvasProps {
  onGameOver: (score: number, coins: number) => void;
  isPaused: boolean;
  soundEnabled: boolean;
  externalInput?: 'left' | 'right' | 'up' | 'none';
}

const GameCanvas: React.FC<GameCanvasProps> = ({ onGameOver, isPaused, soundEnabled, externalInput = 'none' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number | null>(null);
  
  const playerRef = useRef<Player>({
    x: LANE_WIDTH + (LANE_WIDTH / 2) - (PLAYER_WIDTH / 2),
    y: CANVAS_HEIGHT - 120,
    width: PLAYER_WIDTH,
    height: PLAYER_HEIGHT,
    lane: 1,
    targetX: LANE_WIDTH + (LANE_WIDTH / 2) - (PLAYER_WIDTH / 2),
    tilt: 0
  });

  const obstaclesRef = useRef<Obstacle[]>([]);
  const coinsRef = useRef<Coin[]>([]);
  const scoreRef = useRef(0);
  const collectedCoinsRef = useRef(0);
  const gameSpeedRef = useRef(INITIAL_SPEED);
  const keysRef = useRef<{ [key: string]: boolean }>({});
  const roadOffsetRef = useRef(0);
  const lastObstacleYRef = useRef(0);
  const coinAnimRef = useRef(0);

  const spawnObstacle = useCallback(() => {
    const lane = Math.floor(Math.random() * LANES);
    const type: Obstacle['type'][] = ['cone', 'rock', 'barrier'];
    const randomType = type[Math.floor(Math.random() * type.length)];
    
    const newObstacle: Obstacle = {
      id: Date.now() + Math.random(),
      x: lane * LANE_WIDTH + (LANE_WIDTH / 2) - 20,
      y: -100,
      width: 40,
      height: 40,
      type: randomType,
      speedMultiplier: 1
    };

    obstaclesRef.current.push(newObstacle);
    lastObstacleYRef.current = 0;
  }, []);

  const spawnCoin = useCallback(() => {
    const lane = Math.floor(Math.random() * LANES);
    const newCoin: Coin = {
      id: Date.now() + Math.random(),
      x: lane * LANE_WIDTH + (LANE_WIDTH / 2) - 15,
      y: -50,
      width: 30,
      height: 30,
    };
    coinsRef.current.push(newCoin);
  }, []);

  const update = useCallback(() => {
    if (isPaused) return;

    const player = playerRef.current;
    const keys = keysRef.current;

    // Handle Keyboard + Touch/External Inputs
    const goLeft = keys['ArrowLeft'] || externalInput === 'left';
    const goRight = keys['ArrowRight'] || externalInput === 'right';
    const goUp = keys['ArrowUp'] || externalInput === 'up';

    if (goLeft && player.lane > 0) {
      player.lane--;
      player.targetX = player.lane * LANE_WIDTH + (LANE_WIDTH / 2) - (PLAYER_WIDTH / 2);
      keys['ArrowLeft'] = false; // Reset key to prevent rapid multi-lane skips
    }
    if (goRight && player.lane < LANES - 1) {
      player.lane++;
      player.targetX = player.lane * LANE_WIDTH + (LANE_WIDTH / 2) - (PLAYER_WIDTH / 2);
      keys['ArrowRight'] = false;
    }

    if (goUp) {
      gameSpeedRef.current += ACCELERATION * 2;
    } else {
      gameSpeedRef.current += ACCELERATION;
    }

    const moveStep = 15;
    if (Math.abs(player.x - player.targetX) > moveStep) {
      const dir = player.x < player.targetX ? 1 : -1;
      player.x += dir * moveStep;
      player.tilt = dir * 0.15;
    } else {
      player.x = player.targetX;
      player.tilt = 0;
    }

    roadOffsetRef.current = (roadOffsetRef.current + gameSpeedRef.current) % 100;
    coinAnimRef.current = (coinAnimRef.current + 0.1) % (Math.PI * 2);

    obstaclesRef.current.forEach(obs => { obs.y += gameSpeedRef.current; });
    obstaclesRef.current = obstaclesRef.current.filter(obs => obs.y < CANVAS_HEIGHT + 100);

    coinsRef.current.forEach(coin => { coin.y += gameSpeedRef.current; });
    coinsRef.current = coinsRef.current.filter(coin => coin.y < CANVAS_HEIGHT + 100);

    lastObstacleYRef.current += gameSpeedRef.current;
    if (Math.random() < OBSTACLE_SPAWN_RATE && lastObstacleYRef.current > MIN_OBSTACLE_GAP) {
      spawnObstacle();
    }
    if (Math.random() < COIN_SPAWN_RATE) {
      spawnCoin();
    }

    // Collision Detection
    for (const obs of obstaclesRef.current) {
      if (
        player.x < obs.x + obs.width &&
        player.x + player.width > obs.x &&
        player.y < obs.y + obs.height &&
        player.y + player.height > obs.y
      ) {
        audioService.playCrash();
        audioService.stopEngine();
        onGameOver(Math.floor(scoreRef.current), collectedCoinsRef.current);
        return;
      }
    }

    coinsRef.current = coinsRef.current.filter(coin => {
      const hit = (
        player.x < coin.x + coin.width &&
        player.x + player.width > coin.x &&
        player.y < coin.y + coin.height &&
        player.y + player.height > coin.y
      );
      if (hit) {
        collectedCoinsRef.current += 1;
        scoreRef.current += COIN_SCORE_VALUE;
      }
      return !hit;
    });

    scoreRef.current += gameSpeedRef.current / 10;
    audioService.updateEngine(gameSpeedRef.current);
  }, [isPaused, onGameOver, spawnObstacle, spawnCoin, externalInput]);

  const draw = useCallback((ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw Road
    ctx.fillStyle = '#222';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Side grass
    ctx.fillStyle = '#14532d';
    ctx.fillRect(0, 0, 15, CANVAS_HEIGHT);
    ctx.fillRect(CANVAS_WIDTH - 15, 0, 15, CANVAS_HEIGHT);

    // Draw Lanes
    ctx.strokeStyle = '#333';
    ctx.setLineDash([20, 20]);
    for (let i = 1; i < LANES; i++) {
      ctx.beginPath();
      ctx.moveTo(i * LANE_WIDTH, 0);
      ctx.lineTo(i * LANE_WIDTH, CANVAS_HEIGHT);
      ctx.stroke();
    }

    // Moving Road Lines
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.setLineDash([40, 60]);
    ctx.lineDashOffset = -roadOffsetRef.current * 2;
    for (let i = 1; i < LANES; i++) {
      ctx.beginPath();
      ctx.moveTo(i * LANE_WIDTH, 0);
      ctx.lineTo(i * LANE_WIDTH, CANVAS_HEIGHT);
      ctx.stroke();
    }

    // Draw Player Bike
    const player = playerRef.current;
    ctx.save();
    ctx.translate(player.x + player.width / 2, player.y + player.height / 2);
    ctx.rotate(player.tilt);
    
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(-player.width/2 + 5, -player.height/2 + 5, player.width, player.height);

    // Body
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.roundRect(-player.width / 2, -player.height / 2, player.width, player.height, 8);
    ctx.fill();

    // Wheels
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(-player.width / 4, -player.height / 2 - 4, player.width / 2, 15);
    ctx.fillRect(-player.width / 4, player.height / 2 - 11, player.width / 2, 15);

    // Engine/Seat detail
    ctx.fillStyle = '#171717';
    ctx.fillRect(-player.width / 6, -10, player.width / 3, 30);
    
    ctx.restore();

    // Draw Obstacles
    obstaclesRef.current.forEach(obs => {
      ctx.save();
      if (obs.type === 'cone') {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(obs.x + obs.width / 2, obs.y);
        ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
        ctx.lineTo(obs.x, obs.y + obs.height);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.fillRect(obs.x + obs.width * 0.25, obs.y + obs.height * 0.4, obs.width * 0.5, obs.height * 0.2);
      } else if (obs.type === 'rock') {
        ctx.fillStyle = '#52525b';
        ctx.beginPath();
        ctx.arc(obs.x + obs.width / 2, obs.y + obs.height / 2, obs.width / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#991b1b';
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.strokeRect(obs.x + 4, obs.y + 4, obs.width - 8, obs.height - 8);
      }
      ctx.restore();
    });

    // Draw Coins
    coinsRef.current.forEach(coin => {
      ctx.save();
      const scale = 0.8 + Math.sin(coinAnimRef.current) * 0.2;
      ctx.translate(coin.x + coin.width / 2, coin.y + coin.height / 2);
      ctx.scale(scale, 1);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(0, 0, coin.width / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    });

    // Draw HUD - Optimized for visibility
    ctx.shadowBlur = 4;
    ctx.shadowColor = 'black';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px Orbitron';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${Math.floor(scoreRef.current)}`, 25, 35);
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(`COINS ${collectedCoinsRef.current}`, 25, 60);
    ctx.shadowBlur = 0;

  }, []);

  const gameLoop = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    update();
    draw(ctx);
    requestRef.current = requestAnimationFrame(gameLoop);
  }, [update, draw]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(gameLoop);
    const handleKeyDown = (e: KeyboardEvent) => { keysRef.current[e.key] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { keysRef.current[e.key] = false; };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameLoop]);

  useEffect(() => {
    audioService.init();
    if (soundEnabled) audioService.startEngine();
    else audioService.stopEngine();
    audioService.setEnabled(soundEnabled);
  }, [soundEnabled]);

  return (
    <div className="relative w-full max-w-[400px] aspect-[2/3] mx-auto overflow-hidden rounded-2xl shadow-2xl border-4 border-zinc-800 bg-zinc-900">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="w-full h-full block touch-none"
      />
    </div>
  );
};

export default GameCanvas;
