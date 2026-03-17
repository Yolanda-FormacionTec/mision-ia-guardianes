"use client";

import React from "react";

type ResultConfettiProps = {
  tone: "success" | "error";
  burstKey: number;
};

export default function ResultConfetti({ tone, burstKey }: ResultConfettiProps) {
  const colors =
    tone === "success"
      ? ["#22c55e", "#86efac", "#dcfce7"]
      : ["#ef4444", "#fb7185", "#fecaca"];

  const pieces = Array.from({ length: 26 }, (_, index) => ({
    id: `${burstKey}-${index}`,
    left: `${4 + ((index * 13) % 92)}%`,
    size: 6 + (index % 6),
    delay: `${(index % 8) * 0.04}s`,
    duration: `${0.7 + (index % 5) * 0.12}s`,
    rotate: `${(index * 33) % 360}deg`,
    color: colors[index % colors.length],
  }));

  return (
    <>
      <div className="result-confetti" key={burstKey}>
        {pieces.map((piece) => (
          <span
            key={piece.id}
            className="piece"
            style={{
              left: piece.left,
              width: piece.size,
              height: piece.size * 1.6,
              animationDelay: piece.delay,
              animationDuration: piece.duration,
              transform: `rotate(${piece.rotate})`,
              background: piece.color,
            }}
          />
        ))}
      </div>
      <style jsx>{`
        .result-confetti {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
        }

        .piece {
          position: absolute;
          top: -10%;
          border-radius: 999px;
          opacity: 0;
          animation-name: confetti-fall;
          animation-timing-function: ease-out;
          animation-fill-mode: forwards;
          box-shadow: 0 0 12px currentColor;
        }

        @keyframes confetti-fall {
          0% {
            transform: translate3d(0, 0, 0) scale(0.7);
            opacity: 0;
          }
          15% {
            opacity: 1;
          }
          100% {
            transform: translate3d(-24px, 120%, 0) rotate(220deg) scale(1);
            opacity: 0;
          }
        }
      `}</style>
    </>
  );
}
