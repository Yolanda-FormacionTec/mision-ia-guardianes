"use client";

import React, { useEffect, useState } from "react";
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

  const nuevoVerbo = () => {
    const random = verbos[Math.floor(Math.random() * verbos.length)];
    setActual(random);
  };

  useEffect(() => {
    nuevoVerbo();
  }, []);

  const comprobar = (categoria: string) => {
    if (!actual) return;

    if (categoria === actual.tipo) {
      setMensaje("✔️ ¡Correcto! +10 XP");
      addXp(10);
    } else {
      setMensaje("❌ Incorrecto. -1 vida");
      setVidas((v) => v - 1);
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
    <div className="card" style={{ textAlign: "center" }}>
      <h3>Juego: Clasifica los verbos</h3>
      <p>Vidas: ❤️ {vidas}</p>

      <div
        style={{
          fontSize: "28px",
          margin: "20px 0",
          fontWeight: "bold"
        }}
      >
        {actual?.palabra}
      </div>

      <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
        <button className="tab-btn" onClick={() => comprobar("personal")}>
          Personal
        </button>
        <button className="tab-btn" onClick={() => comprobar("infinitivo")}>
          Infinitivo
        </button>
        <button className="tab-btn" onClick={() => comprobar("gerundio")}>
          Gerundio
        </button>
        <button className="tab-btn" onClick={() => comprobar("participio")}>
          Participio
        </button>
      </div>

      <p style={{ marginTop: "15px", fontWeight: "bold" }}>{mensaje}</p>
    </div>
  );
}
