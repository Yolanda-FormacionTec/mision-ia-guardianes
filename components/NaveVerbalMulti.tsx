"use client";

import React, { useEffect, useRef, useState } from "react";

type Word = {
  text: string;
  correct: boolean;
  x: number;
  y: number;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
};

export default function NaveVerbalMulti() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [restartKey, setRestartKey] = useState(0);
  const [screen, setScreen] = useState(1);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrame: number;
    let spawnInterval: NodeJS.Timeout;

    let words: Word[] = [];
    let particles: Particle[] = [];
    let score = 0;
    let lives = 3;
    let speed = 1;
    let gameOver = false;

    // SONIDOS (si no existen, no fallan)
    const safeAudio = () => ({
      play: () => {},
      pause: () => {},
      currentTime: 0
    });

    const sHit = typeof Audio !== "undefined" ? new Audio("/audio/ok.mp3") : safeAudio();
    const sFail = typeof Audio !== "undefined" ? new Audio("/audio/error.mp3") : safeAudio();

    function stopSounds() {
      [sHit, sFail].forEach((s) => {
        s.pause();
        s.currentTime = 0;
      });
    }

    // LISTAS DE VERBOS
    const impersonales = [
      "llueve","nieva","graniza","truena","relampaguea",
      "amaneció","anochece","hay","ocurre","sucede"
    ];

    const infinitivos = [
      "cantar","comer","vivir","saltar","pensar","jugar","leer","escribir",
      "mirar","bailar","estudiar","romper","abrir","cerrar","correr"
    ];

    const gerundios = [
      "cantando","comiendo","viviendo","saltando","pensando","jugando",
      "leyendo","escribiendo","mirando","bailando","estudiando","rompiendo"
    ];

    const participios = [
      "cantado","comido","vivido","saltado","pensado","jugado","leído",
      "escrito","mirado","bailado","estudiado","roto","abierto","cerrado"
    ];

    function getWordForScreen(): Word {
      let correctList: string[] = [];
      let incorrectList: string[] = [];

      if (screen === 1) {
        correctList = impersonales;
        incorrectList = [...infinitivos, ...gerundios, ...participios];
      }
      if (screen === 2) {
        correctList = infinitivos;
        incorrectList = [...impersonales, ...gerundios, ...participios];
      }
      if (screen === 3) {
        correctList = gerundios;
        incorrectList = [...impersonales, ...infinitivos, ...participios];
      }
      if (screen === 4) {
        correctList = participios;
        incorrectList = [...impersonales, ...infinitivos, ...gerundios];
      }

      const isCorrect = Math.random() < 0.5;
      const list = isCorrect ? correctList : incorrectList;
      const text = list[Math.floor(Math.random() * list.length)];

      return {
        text,
        correct: isCorrect,
        x: Math.random() * 480 + 60,
        y: -20
      };
    }

    function spawnWord() {
      words.push(getWordForScreen());
    }

    function spawnExplosion(x: number, y: number, color: string) {
      for (let i = 0; i < 20; i++) {
        const angle = Math.random() * Math.PI * 2;
        const sp = Math.random() * 2 + 1;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * sp,
          vy: Math.sin(angle) * sp,
          life: 20,
          color
        });
      }
    }

    function handleClick(e: MouseEvent) {
      if (gameOver || !canvas || !ctx) return;

      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      words.forEach((w, i) => {
        const width = ctx.measureText(w.text).width;

        if (x > w.x && x < w.x + width && y > w.y - 30 && y < w.y) {
          if (w.correct) {
            sFail.pause();
            sFail.currentTime = 0;
            sHit.currentTime = 0;
            sHit.play?.();
            score++;
            spawnExplosion(w.x + width / 2, w.y - 20, "#00FFAA");
          } else {
            sHit.pause();
            sHit.currentTime = 0;
            sFail.currentTime = 0;
            sFail.play?.();
            lives--;
            spawnExplosion(w.x + width / 2, w.y - 20, "#FF4444");
            if (wrapperRef.current) {
              wrapperRef.current.classList.add("verb-shake");
              setTimeout(() => wrapperRef.current?.classList.remove("verb-shake"), 450);
            }
          }

          words.splice(i, 1);
        }
      });
    }

    canvas.addEventListener("click", handleClick);

    function drawNave(x: number, y: number) {
      if (!ctx) return;
      ctx.fillStyle = "#00BFFF";
      ctx.beginPath();
      ctx.moveTo(x, y - 20);
      ctx.lineTo(x - 20, y + 20);
      ctx.lineTo(x + 20, y + 20);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(x - 8, y, 16, 10);
    }

    function update() {
      if (!ctx || !canvas) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "#000022";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "20px monospace";
      ctx.fillText("Puntos: " + score, 20, 40);
      ctx.fillText("Vidas: " + lives, 480, 40);
      ctx.fillText("Pantalla: " + screen, 250, 40);

      // CAMBIO DE PANTALLA
      if (score >= 10 && screen === 1) setScreen(2);
      if (score >= 20 && screen === 2) setScreen(3);
      if (score >= 30 && screen === 3) setScreen(4);
      if (score >= 40 && screen === 4) {
        gameOver = true;
        stopSounds();
        ctx.fillStyle = "#00FFAA";
        ctx.font = "40px monospace";
        ctx.fillText("¡COMPLETADO!", canvas.width / 2 - 150, canvas.height / 2);
        cancelAnimationFrame(animationFrame);
        clearInterval(spawnInterval);
        return;
      }

      drawNave(canvas.width / 2, canvas.height - 80);

      ctx.font = "26px monospace";
      words.forEach((w, i) => {
        w.y += speed;

        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(w.text, w.x, w.y);

        if (w.y > canvas.height + 40) {
          if (w.correct) {
            lives--;
            sFail.pause();
            sFail.currentTime = 0;
            sFail.play?.();
          }
          words.splice(i, 1);
        }
      });

      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life--;

        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 4, 4);

        if (p.life <= 0) particles.splice(i, 1);
      });

      if (lives <= 0) {
        gameOver = true;
        stopSounds();

        ctx.fillStyle = "#FF4444";
        ctx.font = "40px monospace";
        ctx.fillText("GAME OVER", canvas.width / 2 - 130, canvas.height / 2);

        cancelAnimationFrame(animationFrame);
        clearInterval(spawnInterval);
        return;
      }

      animationFrame = requestAnimationFrame(update);
    }

    spawnInterval = setInterval(() => {
      if (!gameOver) spawnWord();
    }, 1400);

    update();

    return () => {
      cancelAnimationFrame(animationFrame);
      clearInterval(spawnInterval);
      canvas.removeEventListener("click", handleClick);
      stopSounds();
    };
  }, [restartKey, screen]);

  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: "16px", justifyContent: "center" }}>
      <div ref={wrapperRef} style={{ textAlign: "center", marginTop: "16px" }}>
        <canvas
          ref={canvasRef}
          width={600}
          height={800}
          style={{
            background: "black",
            border: "3px solid #00BFFF",
            margin: "0 auto",
            display: "block",
            boxShadow: "0 0 18px rgba(0,191,255,0.7)"
          }}
        />

        <button
          onClick={() => {
            setScreen(1);
            setRestartKey((k) => k + 1);
          }}
          style={{
            marginTop: "12px",
            padding: "8px 18px",
            borderRadius: "999px",
            border: "none",
            cursor: "pointer",
            background: "linear-gradient(135deg, #00BFFF, #0044FF)",
            color: "#fff",
            fontWeight: 700,
            boxShadow: "0 0 12px rgba(0,191,255,0.7)"
          }}
        >
          REINICIAR PARTIDA
        </button>
      </div>
      <div style={{ flexShrink: 0, width: "100px", paddingTop: "24px" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/katia/katia.jpg"
          alt="Katia"
          style={{
            width: "100px",
            borderRadius: "12px",
            boxShadow: "0 0 14px rgba(0,191,255,0.55)",
            display: "block"
          }}
        />
      </div>
    </div>
  );
}