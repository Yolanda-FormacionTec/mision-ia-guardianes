"use client";

import React, { useEffect, useRef, useState } from "react";

type Word = {
  id: number;
  text: string;
  correct: boolean;
  x: number;
  y: number;
  rotation: number;
};

const CANVAS_W = 600;
const CANVAS_H = 700;
const LIGHTS_COUNT = 26;
const STORAGE_KEY = "tilde_invaders_total_score";

const wordPool: Array<{ text: string; correct: boolean }> = [
  { text: "haver", correct: false }, { text: "haber", correct: true },
  { text: "hiso", correct: false }, { text: "hizo", correct: true },
  { text: "exámen", correct: false }, { text: "examen", correct: true },
  { text: "fácil", correct: true }, { text: "facil", correct: false },
  { text: "acción", correct: true }, { text: "accion", correct: false },
  { text: "corazón", correct: true }, { text: "corazon", correct: false },
  { text: "póster", correct: true }, { text: "poster", correct: false },
  { text: "televisión", correct: true }, { text: "television", correct: false },
  { text: "camión", correct: true }, { text: "camion", correct: false },
  { text: "árbol", correct: true }, { text: "arbol", correct: false },
  { text: "azúcar", correct: true }, { text: "azucar", correct: false },
  { text: "lápiz", correct: true }, { text: "lapiz", correct: false },
  { text: "murciélago", correct: true }, { text: "murcielago", correct: false },
  { text: "último", correct: true }, { text: "ultimo", correct: false },
];

function playSound(src: string) {
  try {
    const a = new Audio(src);
    a.volume = 0.6;
    a.play().catch(() => {});
  } catch {}
}

function getSpeed(score: number) {
  if (score < 80) return 0.7;
  if (score < 180) return 1.05;
  return 1.5;
}

export default function TildeInvaders() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wordsRef = useRef<Word[]>([]);
  const idRef = useRef(0);

  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [totalScore, setTotalScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [lightsOn, setLightsOn] = useState(0);
  const [lightPulse, setLightPulse] = useState<"green" | "red" | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    setTotalScore(stored ? parseInt(stored, 10) || 0 : 0);
  }, []);

  useEffect(() => {
    if (gameOver) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let raf = 0;
    let spawnTimer: ReturnType<typeof setTimeout>;

    const spawn = () => {
      if (wordsRef.current.length < 12) {
        const item = wordPool[Math.floor(Math.random() * wordPool.length)];
        idRef.current += 1;
        wordsRef.current.push({
          id: idRef.current,
          text: item.text,
          correct: item.correct,
          x: 30 + Math.random() * (CANVAS_W - 120),
          y: -20,
          rotation: (Math.random() - 0.5) * 0.12,
        });
      }
      const delay = score < 80 ? 1500 : score < 180 ? 1200 : 900;
      spawnTimer = setTimeout(spawn, delay);
    };

    const drawShadowBikes = () => {
      ctx.fillStyle = "rgba(0,0,0,0.52)";
      ctx.fillRect(0, CANVAS_H - 180, CANVAS_W, 180);
      const drawBiker = (x: number, y: number, s = 1) => {
        ctx.strokeStyle = "rgba(0,0,0,0.82)";
        ctx.lineWidth = 3 * s;
        ctx.beginPath();
        ctx.arc(x, y, 14 * s, 0, Math.PI * 2);
        ctx.arc(x + 48 * s, y, 14 * s, 0, Math.PI * 2);
        ctx.moveTo(x, y);
        ctx.lineTo(x + 24 * s, y - 16 * s);
        ctx.lineTo(x + 48 * s, y);
        ctx.moveTo(x + 24 * s, y - 16 * s);
        ctx.lineTo(x + 16 * s, y - 34 * s);
        ctx.lineTo(x + 30 * s, y - 40 * s);
        ctx.stroke();
      };
      drawBiker(90, CANVAS_H - 60, 1.05);
      drawBiker(250, CANVAS_H - 56, 1.0);
      drawBiker(420, CANVAS_H - 63, 1.1);
    };

    const loop = () => {
      frame++;
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      ctx.fillStyle = "#030712";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      drawShadowBikes();

      const speed = getSpeed(score);
      ctx.font = "22px monospace";
      ctx.fillStyle = "#fff";

      wordsRef.current.forEach((w) => {
        w.y += speed;
        ctx.save();
        ctx.translate(w.x, w.y);
        ctx.rotate(w.rotation);
        ctx.fillText(w.text, 0, 0);
        ctx.restore();
      });

      wordsRef.current = wordsRef.current.filter((w) => w.y < CANVAS_H + 40);

      if (frame % 30 === 0) {
        const fallenWrong = wordsRef.current.some((w) => !w.correct && w.y > CANVAS_H - 12);
        if (fallenWrong) setLives((v) => Math.max(0, v - 1));
      }

      if (lives <= 0) {
        setGameOver(true);
        return;
      }

      raf = requestAnimationFrame(loop);
    };

    spawn();
    raf = requestAnimationFrame(loop);

    return () => {
      clearTimeout(spawnTimer);
      cancelAnimationFrame(raf);
    };
  }, [gameOver, lives, score]);

  useEffect(() => {
    if (lives <= 0) setGameOver(true);
  }, [lives]);

  const pulseLights = (tone: "green" | "red") => {
    setLightPulse(tone);
    setTimeout(() => setLightPulse(null), tone === "green" ? 220 : 320);
  };

  const handleClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (gameOver) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((event.clientY - rect.top) / rect.height) * CANVAS_H;

    ctx.font = "22px monospace";

    const items = [...wordsRef.current].reverse();
    for (const w of items) {
      const width = ctx.measureText(w.text).width;
      if (x >= w.x && x <= w.x + width && y >= w.y - 24 && y <= w.y + 4) {
        wordsRef.current = wordsRef.current.filter((item) => item.id !== w.id);

        if (!w.correct) {
          const pts = 10;
          setScore((prev) => prev + pts);
          setTotalScore((prev) => {
            const next = prev + pts;
            localStorage.setItem(STORAGE_KEY, String(next));
            return next;
          });
          setLightsOn((prev) => Math.min(LIGHTS_COUNT, prev + 1));
          pulseLights("green");
          playSound("/audio/ok.mp3");
        } else {
          setLives((prev) => Math.max(0, prev - 1));
          pulseLights("red");
          playSound("/audio/error.mp3");
        }
        break;
      }
    }
  };

  const restart = () => {
    wordsRef.current = [];
    setScore(0);
    setLives(3);
    setLightsOn(0);
    setGameOver(false);
    setLightPulse(null);
  };

  return (
    <div>
      <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginBottom: 10, fontWeight: 800 }}>
        <span style={{ color: "#4ade80" }}>Puntos: {score}</span>
        <span style={{ color: lives <= 1 ? "#f87171" : "#fbbf24" }}>Vidas: {lives}</span>
        <span style={{ color: "#94a3b8" }}>Total: {totalScore}</span>
      </div>

      {gameOver ? (
        <div style={{ border: "2px solid #fff", borderRadius: 10, padding: 28, textAlign: "center" }}>
          <p style={{ fontSize: "1.2em", marginBottom: 12 }}>Game Over</p>
          <p>Puntuación: {score} · Total acumulado: {totalScore}</p>
          <button className="tab-btn" style={{ marginTop: 12 }} onClick={restart}>Jugar de nuevo</button>
        </div>
      ) : (
        <div>
          <div className={`st-lights ${lightPulse === "green" ? "pulse-green" : lightPulse === "red" ? "pulse-red" : ""}`}>
            {Array.from({ length: LIGHTS_COUNT }).map((_, index) => (
              <span key={index} className={`bulb ${index < lightsOn ? "on" : ""}`} />
            ))}
          </div>
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            className="border border-white rounded-lg shadow-lg"
            onClick={handleClick}
            style={{ cursor: "crosshair", marginTop: 8 }}
          />
        </div>
      )}

      <style>{`
        .st-lights {
          display: grid;
          grid-template-columns: repeat(${LIGHTS_COUNT}, 1fr);
          gap: 6px;
          padding: 8px 6px;
          border-radius: 10px;
          border: 1px solid rgba(255,255,255,.18);
          background: linear-gradient(90deg, rgba(9,13,32,.95), rgba(20,11,28,.95));
        }
        .bulb {
          width: 14px;
          height: 14px;
          border-radius: 999px;
          background: rgba(255,255,255,.12);
          box-shadow: 0 0 2px rgba(255,255,255,.32);
          transition: all .2s ease;
        }
        .bulb:nth-child(4n+1).on { background: #22c55e; box-shadow: 0 0 16px #22c55e; }
        .bulb:nth-child(4n+2).on { background: #ef4444; box-shadow: 0 0 16px #ef4444; }
        .bulb:nth-child(4n+3).on { background: #38bdf8; box-shadow: 0 0 16px #38bdf8; }
        .bulb:nth-child(4n).on { background: #facc15; box-shadow: 0 0 16px #facc15; }
        .st-lights.pulse-green .bulb { animation: pulseGreen .22s ease-in-out; }
        .st-lights.pulse-red .bulb { animation: pulseRed .3s ease-in-out 2; }
        @keyframes pulseGreen {
          0% { filter: brightness(1); }
          100% { filter: brightness(1.9); }
        }
        @keyframes pulseRed {
          0%, 100% { filter: brightness(1); }
          50% { filter: brightness(2.2) saturate(2); }
        }
      `}</style>
    </div>
  );
}
