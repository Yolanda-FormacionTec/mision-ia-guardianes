"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";

const GW = 640;
const GH = 420;
const GRAVITY = 0.45;
const JUMP_FORCE = -10.5;
const MOVE_SPEED = 5;
const PLATFORM_H = 22;
const TILE = 32;

type Rule = "C" | "Q" | "Z";

type Platform = {
  x: number;
  y: number;
  w: number;
  word: string;
  rule: Rule;
  correct: boolean;
};

type Collectible = {
  x: number;
  y: number;
  word: string;
  rule: Rule;
  collected: boolean;
};

// C: sonido suave ante E, I
// Q: que, quien
// Z: -anza, -ez, -izo
const PLATFORMS: Platform[] = [
  { x: 0, y: GH - PLATFORM_H, w: GW, word: "", rule: "C", correct: true },
  { x: 40, y: 320, w: 88, word: "cine", rule: "C", correct: true },
  { x: 160, y: 280, w: 72, word: "kine", rule: "C", correct: false },
  { x: 270, y: 240, w: 80, word: "cebra", rule: "C", correct: true },
  { x: 380, y: 300, w: 64, word: "sebra", rule: "C", correct: false },
  { x: 480, y: 260, w: 72, word: "cielo", rule: "C", correct: true },
  { x: 90, y: 200, w: 80, word: "que", rule: "Q", correct: true },
  { x: 210, y: 160, w: 72, word: "ke", rule: "Q", correct: false },
  { x: 320, y: 220, w: 96, word: "quien", rule: "Q", correct: true },
  { x: 450, y: 180, w: 80, word: "queso", rule: "Q", correct: true },
  { x: 130, y: 120, w: 88, word: "esperanza", rule: "Z", correct: true },
  { x: 260, y: 320, w: 64, word: "esperansa", rule: "Z", correct: false },
  { x: 360, y: 140, w: 72, word: "rapidez", rule: "Z", correct: true },
  { x: 470, y: 100, w: 80, word: "aprendiz", rule: "Z", correct: true }
];

const COLLECTIBLES: Omit<Collectible, "collected">[] = [
  { x: 70, y: 270, word: "cepillo", rule: "C" },
  { x: 295, y: 195, word: "circo", rule: "C" },
  { x: 505, y: 215, word: "recibir", rule: "C" },
  { x: 125, y: 155, word: "querer", rule: "Q" },
  { x: 355, y: 175, word: "pequeño", rule: "Q" },
  { x: 155, y: 75, word: "solidez", rule: "Z" },
  { x: 385, y: 95, word: "suficiente", rule: "Z" }
];

const RULE_COLORS: Record<Rule, string> = {
  C: "#06b6d4",
  Q: "#f59e0b",
  Z: "#22c55e"
};

const RULE_TIPS: Record<Rule, string> = {
  C: "C con E, I",
  Q: "Q en que, quien",
  Z: "Z en -anza, -ez, -izo"
};

function playSound(src: string) {
  try {
    const a = new Audio(src);
    a.volume = 0.5;
    a.play().catch(() => {});
  } catch {
    // silenciar
  }
}

export default function CQZMarioGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playerRef = useRef({
    x: 48,
    y: GH - PLATFORM_H - 42,
    vx: 0,
    vy: 0,
    w: 28,
    h: 38
  });
  const keysRef = useRef<Record<string, boolean>>({});
  const collectiblesRef = useRef<Collectible[]>(
    COLLECTIBLES.map((c) => ({ ...c, collected: false }))
  );
  const feedbackRef = useRef<{ text: string; rule: Rule; until: number } | null>(null);
  const lastWrongPlatformRef = useRef<number>(-1);
  const fellRef = useRef(false);
  const boomPlayedRef = useRef(false);
  const animRef = useRef<number>(0);

  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [started, setStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    keysRef.current[e.key.toLowerCase()] = true;
    if ([" ", "arrowup", "w"].includes(e.key.toLowerCase())) e.preventDefault();
  }, []);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    keysRef.current[e.key.toLowerCase()] = false;
  }, []);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  useEffect(() => {
    if (!started || gameOver || won) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const player = playerRef.current;

    function loop(timestamp: number) {
      if (!ctx || !canvas) return;

      const keys = keysRef.current;
      if (keys["arrowleft"] || keys["a"]) player.vx = -MOVE_SPEED;
      else if (keys["arrowright"] || keys["d"]) player.vx = MOVE_SPEED;
      else player.vx = 0;

      if ((keys[" "] || keys["arrowup"] || keys["w"]) && player.vy === 0) {
        player.vy = JUMP_FORCE;
      }

      player.vy += GRAVITY;
      player.x += player.vx;
      player.y += player.vy;

      player.x = Math.max(0, Math.min(GW - player.w, player.x));

      let onPlatform = false;
      PLATFORMS.forEach((p, idx) => {
        if (
          player.x + player.w > p.x &&
          player.x < p.x + p.w &&
          player.y + player.h >= p.y &&
          player.y + player.h <= p.y + PLATFORM_H + 12
        ) {
          if (player.vy > 0) {
            player.vy = 0;
            player.y = p.y - player.h;
            onPlatform = true;
            if (p.word && !p.correct && lastWrongPlatformRef.current !== idx) {
              lastWrongPlatformRef.current = idx;
              playSound("/sounds/fail.mp3");
              setLives((l) => {
                const next = l - 1;
                if (next <= 0) setGameOver(true);
                return next;
              });
            }
            if (p.correct) lastWrongPlatformRef.current = -1;
          }
        }
      });
      if (!onPlatform) lastWrongPlatformRef.current = -1;

      if (player.y > GH) {
        if (!fellRef.current) {
          fellRef.current = true;
          setLives((l) => {
            const next = l - 1;
            if (next <= 0) setGameOver(true);
            return next;
          });
        }
        player.y = GH - PLATFORM_H - player.h;
        player.x = 48;
        player.vy = 0;
      } else {
        fellRef.current = false;
      }

      for (const c of collectiblesRef.current) {
        if (c.collected) continue;
        const dx = player.x + player.w / 2 - (c.x + 20);
        const dy = player.y + player.h / 2 - (c.y + 18);
        if (Math.abs(dx) < 28 && Math.abs(dy) < 32) {
          c.collected = true;
          playSound("/sounds/hit.mp3");
          setScore((s) => s + 15);
          feedbackRef.current = { text: c.word, rule: c.rule, until: timestamp + 1200 };
        }
      }

      const collected = collectiblesRef.current.filter((c) => c.collected);
      const rulesFound = new Set(collected.map((c) => c.rule));
      if (rulesFound.size >= 3 && collected.length >= 5) {
        playSound("/sounds/hit.mp3");
        setWon(true);
        return;
      }

      if (feedbackRef.current && timestamp > feedbackRef.current.until) {
        feedbackRef.current = null;
      }

      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, 0, GW, GH);

      ctx.fillStyle = "#0f172a";
      for (let i = 0; i < GW; i += TILE) {
        ctx.fillRect(i, GH - 60, TILE, 60);
        ctx.strokeStyle = "#334155";
        ctx.strokeRect(i, GH - 60, TILE, 60);
      }

      for (const p of PLATFORMS) {
        const color = p.word
          ? p.correct
            ? RULE_COLORS[p.rule]
            : "#64748b"
          : "#475569";
        ctx.fillStyle = color;
        ctx.fillRect(p.x, p.y, p.w, PLATFORM_H);
        ctx.strokeStyle = p.correct ? "#fff" : "#94a3b8";
        ctx.lineWidth = 1;
        ctx.strokeRect(p.x, p.y, p.w, PLATFORM_H);
        if (p.word) {
          ctx.fillStyle = "#fff";
          ctx.font = "bold 13px system-ui, sans-serif";
          ctx.fillText(p.word, p.x + 6, p.y + 15);
        }
      }

      for (const c of collectiblesRef.current) {
        if (c.collected) continue;
        const color = RULE_COLORS[c.rule];
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(c.x + 20, c.y + 18, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.font = "11px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(c.word.slice(0, 6), c.x + 20, c.y + 21);
        ctx.textAlign = "left";
      }

      ctx.fillStyle = "#f97316";
      ctx.fillRect(player.x, player.y, player.w, player.h);
      ctx.fillStyle = "#fff";
      ctx.fillRect(player.x + 6, player.y + 10, 5, 5);
      ctx.fillRect(player.x + 16, player.y + 10, 5, 5);

      if (feedbackRef.current) {
        const f = feedbackRef.current;
        ctx.fillStyle = RULE_COLORS[f.rule];
        ctx.font = "bold 14px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`¡${f.text}! ${RULE_TIPS[f.rule]}`, GW / 2, 30);
        ctx.textAlign = "left";
      }

      ctx.fillStyle = "#94a3b8";
      ctx.font = "12px system-ui, sans-serif";
      ctx.fillText(`Puntos: ${score}  ·  Vidas: ${lives}  ·  Objetivo: 5 palabras (C, Q y Z)`, 10, GH - 8);

      animRef.current = requestAnimationFrame(loop);
    }

    animRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animRef.current);
  }, [started, gameOver, won]);

  useEffect(() => {
    if (lives <= 0) setGameOver(true);
  }, [lives]);

  useEffect(() => {
    if (gameOver && !boomPlayedRef.current) {
      boomPlayedRef.current = true;
      playSound("/sounds/boom.mp3");
    }
  }, [gameOver]);

  const handleRestart = () => {
    playerRef.current = {
      x: 48,
      y: GH - PLATFORM_H - 42,
      vx: 0,
      vy: 0,
      w: 28,
      h: 38
    };
    collectiblesRef.current = COLLECTIBLES.map((c) => ({ ...c, collected: false }));
    feedbackRef.current = null;
    boomPlayedRef.current = false;
    setScore(0);
    setLives(3);
    setGameOver(false);
    setWon(false);
    setStarted(true);
  };

  return (
    <div style={{ minHeight: 480 }}>
      <div
        style={{
          display: "flex",
          gap: "12px",
          marginBottom: "12px",
          flexWrap: "wrap",
          alignItems: "center"
        }}
      >
        <span style={{ color: RULE_COLORS.C, fontWeight: "bold" }}>C (ce, ci)</span>
        <span style={{ color: RULE_COLORS.Q, fontWeight: "bold" }}>Q (que, quien)</span>
        <span style={{ color: RULE_COLORS.Z, fontWeight: "bold" }}>Z (-anza, -ez, -izo)</span>
      </div>

      <p style={{ fontSize: "0.9em", color: "#94a3b8", marginBottom: "10px" }}>
        ← → o A D mover · Espacio o ↑ o W saltar · Plataformas de color = bien escritas · Gris = error
      </p>

      <div style={{ display: "flex", gap: "20px", marginBottom: "10px", fontWeight: "bold" }}>
        <span style={{ color: "#4ade80" }}>Puntos: {score}</span>
        <span style={{ color: lives <= 1 ? "#f87171" : "#fbbf24" }}>Vidas: {lives}</span>
      </div>

      {!started && (
        <div
          style={{
            border: "2px solid #8b5cf6",
            borderRadius: "12px",
            padding: "28px",
            textAlign: "center",
            background: "rgba(139, 92, 246, 0.08)"
          }}
        >
          <p style={{ marginBottom: "8px" }}>
            Recolecta <strong>5 palabras correctas</strong> (al menos una de C, una de Q y una de Z).
          </p>
          <p style={{ fontSize: "0.9em", color: "#94a3b8", marginBottom: "16px" }}>
            Solo pisa las plataformas de color. Las grises están mal escritas.
          </p>
          <button className="tab-btn" onClick={() => setStarted(true)}>
            ¡Jugar!
          </button>
        </div>
      )}

      {(gameOver || won) && started && (
        <div
          style={{
            border: "2px solid white",
            borderRadius: "12px",
            padding: "28px",
            textAlign: "center",
            marginBottom: "15px"
          }}
        >
          <p style={{ fontSize: "1.25em", marginBottom: "8px" }}>
            {won ? "¡Victoria! Dominas C, Q y Z 🎉" : "Game Over"}
          </p>
          <p>Puntuación: {score}</p>
          <button className="tab-btn" onClick={handleRestart} style={{ marginTop: "14px" }}>
            Jugar de nuevo
          </button>
        </div>
      )}

      {started && !gameOver && !won && (
        <canvas
          ref={canvasRef}
          width={GW}
          height={GH}
          style={{
            border: "2px solid #334155",
            borderRadius: "10px",
            display: "block",
            cursor: "default",
            maxWidth: "100%",
            height: "auto"
          }}
        />
      )}
    </div>
  );
}
