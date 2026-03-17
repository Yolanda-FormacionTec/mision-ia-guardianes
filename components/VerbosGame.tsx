"use client";

import React, { useEffect, useRef, useState } from "react";
import { useGame } from "@/app/context/GameContext";

const verbos = [
  { palabra: "cantar", tipo: "infinitivo" },
  { palabra: "comer", tipo: "infinitivo" },
  { palabra: "vivir", tipo: "infinitivo" },
  { palabra: "cantando", tipo: "gerundio" },
  { palabra: "corriendo", tipo: "gerundio" },
  { palabra: "saltando", tipo: "gerundio" },
  { palabra: "cantado", tipo: "participio" },
  { palabra: "comido", tipo: "participio" },
  { palabra: "vivido", tipo: "participio" },
  { palabra: "yo canto", tipo: "personal" },
  { palabra: "tú comes", tipo: "personal" },
  { palabra: "ella vive", tipo: "personal" },
  { palabra: "nosotros saltamos", tipo: "personal" },
  { palabra: "ellos corren", tipo: "personal" }
];

export default function VerbosGame() {
  const { addXp } = useGame();
  const [actual, setActual] = useState<any>(null);
  const [vidas, setVidas] = useState(3);
  const [mensaje, setMensaje] = useState("");
  const [shaking, setShaking] = useState(false);
  const audioOkRef = useRef<HTMLAudioElement | null>(null);
  const audioErrRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (typeof Audio !== "undefined") {
      audioOkRef.current = new Audio("/audio/ok.mp3");
      audioErrRef.current = new Audio("/audio/error.mp3");
    }
  }, []);

  const nuevoVerbo = () => {
    const random = verbos[Math.floor(Math.random() * verbos.length)];
    setActual(random);
  };

  useEffect(() => {
    nuevoVerbo();
  }, []);

  const playOk = () => {
    const ok = audioOkRef.current;
    const err = audioErrRef.current;
    if (!ok) return;
    if (err) { err.pause(); err.currentTime = 0; }
    ok.currentTime = 0;
    ok.play().catch(() => {});
  };

  const playErr = () => {
    const ok = audioOkRef.current;
    const err = audioErrRef.current;
    if (!err) return;
    if (ok) { ok.pause(); ok.currentTime = 0; }
    err.currentTime = 0;
    err.play().catch(() => {});
    setShaking(true);
    setTimeout(() => setShaking(false), 450);
  };

  const comprobar = (categoria: string) => {
    if (!actual) return;

    if (categoria === actual.tipo) {
      setMensaje("✔️ ¡Correcto! +10 XP");
      addXp(10);
      playOk();
    } else {
      setMensaje("❌ Incorrecto. -1 vida");
      setVidas((v) => v - 1);
      playErr();
    }

    setTimeout(() => {
      setMensaje("");
      nuevoVerbo();
    }, 800);
  };

  if (vidas <= 0) {
    return (
      <div className="card" style={{ textAlign: "center" }}>
        <h3>💀 Fin del juego</h3>
        <p>Te has quedado sin vidas.</p>
        <button className="tab-btn" onClick={() => { setVidas(3); nuevoVerbo(); }}>
          Reiniciar
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: "16px" }}>
      <div className={shaking ? "verb-shake" : ""} style={{ flex: 1 }}>
        <div className="card" style={{ textAlign: "center" }}>
          <h3>Juego: Clasifica los verbos</h3>
          <p>Vidas: ❤️ {vidas}</p>

          <div style={{ fontSize: "28px", margin: "20px 0", fontWeight: "bold" }}>
            {actual?.palabra}
          </div>

          <div style={{ display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" }}>
            <button className="tab-btn" onClick={() => comprobar("personal")}>Personal</button>
            <button className="tab-btn" onClick={() => comprobar("infinitivo")}>Infinitivo</button>
            <button className="tab-btn" onClick={() => comprobar("gerundio")}>Gerundio</button>
            <button className="tab-btn" onClick={() => comprobar("participio")}>Participio</button>
          </div>

          <p style={{ marginTop: "15px", fontWeight: "bold" }}>{mensaje}</p>
        </div>
      </div>
      <div style={{ flexShrink: 0, width: "88px", paddingTop: "8px" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/katia/katia.jpg"
          alt="Katia"
          style={{
            width: "88px",
            borderRadius: "12px",
            boxShadow: "0 0 14px rgba(0,191,255,0.55)",
            display: "block"
          }}
        />
      </div>
    </div>
  );
}
