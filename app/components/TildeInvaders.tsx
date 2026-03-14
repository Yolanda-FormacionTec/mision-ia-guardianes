"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";

type Word = {
  text: string;
  correct: boolean;
  x: number;
  y: number;
  id: number;
  rotation: number;
};

const wordPool: Omit<Word, "x" | "y" | "id" | "rotation">[] = [
  { text: "haver", correct: false },
  { text: "haber", correct: true },
  { text: "hiso", correct: false },
  { text: "hizo", correct: true },
  { text: "cazería", correct: false },
  { text: "cacería", correct: true },
  { text: "exámen", correct: false },
  { text: "examen", correct: true },
  { text: "fácil", correct: true },
  { text: "facil", correct: false },
  { text: "acción", correct: true },
  { text: "accion", correct: false },
  { text: "corazón", correct: true },
  { text: "corazon", correct: false },
  { text: "póster", correct: true },
  { text: "poster", correct: false },
  { text: "sofá", correct: true },
  { text: "sofa", correct: false },
  { text: "television", correct: false },
  { text: "televisión", correct: true },
  { text: "avion", correct: false },
  { text: "avión", correct: true },
  { text: "leccion", correct: false },
  { text: "lección", correct: true },
  { text: "emocion", correct: false },
  { text: "emoción", correct: true },
  { text: "perdon", correct: false },
  { text: "perdón", correct: true },
  { text: "informacion", correct: false },
  { text: "información", correct: true },
  { text: "estacion", correct: false },
  { text: "estación", correct: true },
  { text: "atencion", correct: false },
  { text: "atención", correct: true },
  { text: "cancion", correct: false },
  { text: "canción", correct: true },
  { text: "razon", correct: false },
  { text: "razón", correct: true },
  { text: "sazon", correct: false },
  { text: "sazón", correct: true },
  { text: "camion", correct: false },
  { text: "camión", correct: true },
  { text: "arbol", correct: false },
  { text: "árbol", correct: true },
  { text: "azucar", correct: false },
  { text: "azúcar", correct: true },
  { text: "juguar", correct: false },
  { text: "jugar", correct: true },
  { text: "barbaro", correct: false },
  { text: "bárbaro", correct: true },
  { text: "lapiz", correct: false },
  { text: "lápiz", correct: true },
  { text: "martir", correct: false },
  { text: "mártir", correct: true },
  { text: "murcielago", correct: false },
  { text: "murciélago", correct: true },
  { text: "numero", correct: false },
  { text: "número", correct: true },
  { text: "palido", correct: false },
  { text: "pálido", correct: true },
  { text: "regimen", correct: false },
  { text: "régimen", correct: true },
  { text: "ultimo", correct: false },
  { text: "último", correct: true }
];

const FONT = "22px monospace";
const WORD_HEIGHT = 26;
const SPRITE_SIZE = 64;
const CANVAS_W = 600;
const CANVAS_H = 700;
const MIN_WORD_SPACING = 100;
const LANES = 5;
const LANE_WIDTH = CANVAS_W / LANES;

const STORAGE_KEY = "tilde_invaders_total_score";

// Velocidad progresiva: lento (0-80 pts), medio (80-200), rápido (200+)
function getSpeed(score: number): number {
  if (score < 80) return 0.6;
  if (score < 200) return 1.0;
  return 1.6;
}

// Intervalo de aparición progresivo
function getSpawnRate(score: number): number {
  if (score < 80) return 1800;
  if (score < 200) return 1400;
  return 1000;
}

// Sonido: una sola reproducción, sin refs que causen bucle
function playSoundOnce(src: string) {
  try {
    const audio = new Audio(src);
    audio.volume = 0.6;
    audio.play().catch(() => {});
  } catch {}
}

export default function TildeInvaders() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wordsRef = useRef<Word[]>([]);
  const idCounterRef = useRef(0);
  const bgImageRef = useRef<HTMLImageElement | null>(null);
  const spriteRef = useRef<HTMLImageElement | null>(null);
  const scoreRef = useRef(0);
  const totalScoreRef = useRef(0);
  const consecutiveHitsRef = useRef(0);
  const furyEndTimeRef = useRef(0);
  const gameOverBombPlayedRef = useRef(false);

  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameOver, setGameOver] = useState(false);
  const [totalScore, setTotalScore] = useState(0);
  const [missionUnlocked, setMissionUnlocked] = useState(false);
  const [furyMode, setFuryMode] = useState(false);
  const [showBomb, setShowBomb] = useState(false);

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    const val = stored ? parseInt(stored, 10) || 0 : 0;
    totalScoreRef.current = val;
    setTotalScore(val);
    if (localStorage.getItem("tilde_mission_unlocked") === "true") setMissionUnlocked(true);
  }, []);

  useEffect(() => {
    const img = new Image();
    img.onload = () => { bgImageRef.current = img; };
    img.src = "/katia/katia-spritesheet.png";
    return () => { bgImageRef.current = null; };
  }, []);

  useEffect(() => {
    const img = new Image();
    img.onload = () => { spriteRef.current = img; };
    img.src = "/katia.gif";
    return () => { spriteRef.current = null; };
  }, []);

  useEffect(() => {
    if (gameOver) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrame: number;
    let spawnTimeout: ReturnType<typeof setTimeout>;

    ctx.font = FONT;

    function canSpawnAt(x: number): boolean {
      const now = wordsRef.current;
      for (const w of now) {
        if (Math.abs(w.x - x) < MIN_WORD_SPACING) return false;
      }
      return true;
    }

    function spawnWord() {
      const s = scoreRef.current;
      const words = wordsRef.current;
      if (words.length > 12) return;

      let attempts = 0;
      let x: number;
      do {
        const lane = Math.floor(Math.random() * LANES);
        x = lane * LANE_WIDTH + LANE_WIDTH * 0.3 + Math.random() * (LANE_WIDTH * 0.4);
        attempts++;
      } while (!canSpawnAt(x) && attempts < 10);
      if (attempts >= 10) return;

      const w = wordPool[Math.floor(Math.random() * wordPool.length)];
      idCounterRef.current += 1;
      wordsRef.current.push({
        ...w,
        x,
        y: -25,
        id: idCounterRef.current,
        rotation: (Math.random() - 0.5) * 0.1
      });
    }

    function gameLoop(timestamp: number) {
      if (!ctx || !canvas) return;

      const s = scoreRef.current;
      const speed = furyEndTimeRef.current > timestamp ? getSpeed(s) * 0.5 : getSpeed(s);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const bg = bgImageRef.current;
      if (bg && bg.complete && bg.naturalWidth > 0) {
        ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
      }

      if (furyEndTimeRef.current > timestamp) {
        ctx.fillStyle = "rgba(255, 100, 0, 0.15)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      ctx.fillStyle = "white";
      ctx.font = FONT;

      wordsRef.current.forEach((w) => {
        w.y += speed;
        ctx.save();
        ctx.translate(w.x, w.y);
        ctx.rotate(w.rotation);
        ctx.fillText(w.text, 0, 0);
        ctx.restore();
      });

      const sprite = spriteRef.current;
      if (sprite && sprite.complete && sprite.naturalWidth > 0) {
        const sx = canvas.width / 2 - SPRITE_SIZE / 2;
        const sy = canvas.height - SPRITE_SIZE - 10;
        ctx.drawImage(sprite, sx, sy, SPRITE_SIZE, SPRITE_SIZE);
      }

      wordsRef.current = wordsRef.current.filter((w) => w.y < CANVAS_H + 50);

      if (furyEndTimeRef.current > 0 && furyEndTimeRef.current <= timestamp) {
        setFuryMode(false);
      }

      animationFrame = requestAnimationFrame(gameLoop);
    }

    function doSpawn() {
      spawnWord();
      const rate = getSpawnRate(scoreRef.current);
      spawnTimeout = setTimeout(doSpawn, rate);
    }

    spawnTimeout = setTimeout(doSpawn, 1500);
    animationFrame = requestAnimationFrame(gameLoop);

    return () => {
      clearTimeout(spawnTimeout);
      cancelAnimationFrame(animationFrame);
    };
  }, [gameOver]);

  useEffect(() => {
    if (lives <= 0) setGameOver(true);
  }, [lives]);

  useEffect(() => {
    if (gameOver && !gameOverBombPlayedRef.current) {
      gameOverBombPlayedRef.current = true;
      setShowBomb(true);
      playSoundOnce("/sounds/boom.mp3");
      const t = setTimeout(() => setShowBomb(false), 1500);
      return () => clearTimeout(t);
    }
  }, [gameOver]);

  const handleClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (gameOver) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const clickX = (e.clientX - rect.left) * scaleX;
    const clickY = (e.clientY - rect.top) * scaleY;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.font = FONT;

    const words = [...wordsRef.current].reverse();
    for (const w of words) {
      const width = ctx.measureText(w.text).width;
      const minX = w.x;
      const maxX = w.x + width;
      const minY = w.y - WORD_HEIGHT;
      const maxY = w.y + 5;

      if (clickX >= minX && clickX <= maxX && clickY >= minY && clickY <= maxY) {
        if (!w.correct) {
          const pts = furyMode ? 20 : 10;
          setScore((prev) => prev + pts);
          const newTotal = totalScoreRef.current + pts;
          totalScoreRef.current = newTotal;
          setTotalScore(newTotal);
          localStorage.setItem(STORAGE_KEY, String(newTotal));
          if (newTotal >= 1000 && !missionUnlocked) {
            setMissionUnlocked(true);
            localStorage.setItem("tilde_mission_unlocked", "true");
          }
          consecutiveHitsRef.current += 1;
          if (consecutiveHitsRef.current >= 4 && !furyMode) {
            setFuryMode(true);
            furyEndTimeRef.current = performance.now() + 6000;
          }
          playSoundOnce("/sounds/hit.mp3");
          wordsRef.current = wordsRef.current.filter((word) => word.id !== w.id);
        } else {
          consecutiveHitsRef.current = 0;
          setLives((prev) => Math.max(0, prev - 1));
          playSoundOnce("/sounds/fail.mp3");
          wordsRef.current = wordsRef.current.filter((word) => word.id !== w.id);
        }
        break;
      }
    }
  }, [gameOver, missionUnlocked, furyMode]);

  const handleRestart = () => {
    wordsRef.current = [];
    consecutiveHitsRef.current = 0;
    furyEndTimeRef.current = 0;
    gameOverBombPlayedRef.current = false;
    setScore(0);
    setLives(3);
    setGameOver(false);
    setFuryMode(false);
    setShowBomb(false);
  };

  return (
    <div>
      <div style={{ display: "flex", gap: "20px", marginBottom: "10px", fontWeight: "bold", flexWrap: "wrap" }}>
        <span style={{ color: "#4ade80" }}>Puntos: {score}</span>
        <span style={{ color: lives <= 1 ? "#f87171" : "#fbbf24" }}>Vidas: {lives}</span>
        <span style={{ color: "#94a3b8" }}>Total: {totalScore}</span>
        {score < 80 && <span style={{ color: "#64748b", fontSize: "0.9em" }}>Lento</span>}
        {score >= 80 && score < 200 && <span style={{ color: "#fbbf24", fontSize: "0.9em" }}>Medio</span>}
        {score >= 200 && <span style={{ color: "#ef4444", fontSize: "0.9em" }}>Rápido</span>}
        {furyMode && <span style={{ color: "#f97316", fontSize: "0.9em" }}>¡FURIA!</span>}
      </div>

      {missionUnlocked && (
        <div style={{
          background: "linear-gradient(90deg, #22c55e20, #16a34a20)",
          border: "1px solid #22c55e",
          borderRadius: "8px",
          padding: "12px",
          marginBottom: "12px",
          color: "#4ade80"
        }}>
          🎉 ¡Has desbloqueado una misión secreta! Alcanzaste 1000 puntos en Tilde Invaders.
        </div>
      )}

      {totalScore >= 900 && totalScore < 1000 && !gameOver && (
        <p style={{ fontSize: "0.85em", color: "#fbbf24", marginBottom: "8px" }}>
          ¡Falta poco! A {1000 - totalScore} puntos para desbloquear una misión.
        </p>
      )}

      {gameOver ? (
        <div
          style={{
            border: "2px solid white",
            borderRadius: "10px",
            padding: "40px",
            textAlign: "center",
            position: "relative",
            overflow: "hidden"
          }}
        >
          {showBomb && (
            <div style={{
              position: "absolute",
              inset: 0,
              background: "radial-gradient(circle, rgba(255,100,0,0.8) 0%, rgba(255,50,0,0.4) 40%, transparent 70%)",
              animation: "bombFlash 1.5s ease-out forwards",
              pointerEvents: "none"
            }} />
          )}
          <p style={{ fontSize: "1.2em", marginBottom: "15px" }}>Game Over</p>
          <p>Puntuación: {score} · Total acumulado: {totalScore}</p>
          <button className="tab-btn" onClick={handleRestart} style={{ marginTop: "15px" }}>
            Jugar de nuevo
          </button>
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className="border border-white rounded-lg shadow-lg"
          onClick={handleClick}
          style={{ cursor: "crosshair" }}
        />
      )}

      <style>{`
        @keyframes bombFlash {
          0% { opacity: 1; transform: scale(0.5); }
          50% { opacity: 1; transform: scale(1.2); }
          100% { opacity: 0; transform: scale(1.5); }
        }
      `}</style>
    </div>
  );
}
