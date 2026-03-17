"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Stage = "entrada" | "sintonia" | "seleccion";

type Agente = {
  id: string;
  nombre: string;
  rol: string;
  color: string;
  img: string;
  fuertes: string[];
};

type Mision = { id: string; titulo: string; img: string; href?: string };

const agentes: Agente[] = [
  { id: "Axel", nombre: "AXEL", rol: "LA VOZ", color: "#00e5ff", img: "/perfiles/Axel.jpg", fuertes: ["Comunicación táctica", "Sincroniza equipos", "Activa enlaces clave"] },
  { id: "Cesar", nombre: "CÉSAR", rol: "EL DESCIFRADOR", color: "#ff8c00", img: "/perfiles/Cesar.jpg", fuertes: ["Rompe cifrados", "Cálculo preciso", "Visión analítica"] },
  { id: "Iris", nombre: "IRIS", rol: "ESCUDO FANTASMA", color: "#7FDBFF", img: "/perfiles/Iris.jpg", fuertes: ["Sigilo absoluto", "Cobertura remota", "Defensa invisible"] },
  { id: "Kai", nombre: "KAI", rol: "MAESTRO SOMBRA", color: "#b10dc9", img: "/perfiles/Kai.jpg", fuertes: ["Rutas ocultas", "Memoria táctica", "Movilidad ninja"] },
  { id: "Shara", nombre: "SHARA", rol: "HACKER DE SECRETOS", color: "#E71D36", img: "/perfiles/Shara.jpg", fuertes: ["Infiltración de redes", "Rompe protocolos", "Lectura de códigos prohibidos"] },
  { id: "Zoe", nombre: "ZOE", rol: "RASTREADORA", color: "#2ECC40", img: "/perfiles/Zoe.jpg", fuertes: ["Detectora de peligro", "Guía al escuadrón", "Instinto salvaje"] },
];

const misiones: Mision[] = [
  { id: "ingles", titulo: "INGLÉS", img: "/asignaturas/ingles.jpg" },
  { id: "lengua", titulo: "LENGUA", img: "/asignaturas/lengua.jpg", href: "/dashboard/archivo/lengua" },
  { id: "mates", titulo: "MATEMÁTICAS", img: "/asignaturas/mates.jpg", href: "/dashboard/archivo/matematicas" },
  { id: "naturales", titulo: "NATURALES", img: "/asignaturas/naturales.jpg" },
  { id: "sociales", titulo: "SOCIALES", img: "/asignaturas/sociales.jpg", href: "/dashboard/archivo/sociales" },
];

export default function GuardianesLanding() {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("entrada");
  const [playerName, setPlayerName] = useState("");
  const [score, setScore] = useState(0);
  const [agenteActivo, setAgenteActivo] = useState<Agente | null>(null);

  const radioRef = useRef<HTMLAudioElement | null>(null);
  const syncVideoRef = useRef<HTMLVideoElement | null>(null);
  const entryVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const storedNombre = localStorage.getItem("guardianes_nombre");
    const storedScore = localStorage.getItem("guardianes_score");
    const storedAgente = localStorage.getItem("guardianes_agente");

    if (storedNombre) setPlayerName(storedNombre);
    if (storedScore) setScore(parseInt(storedScore, 10));
    if (storedAgente) {
      const found = agentes.find((a) => a.id === storedAgente);
      if (found) setAgenteActivo(found);
    }

    const radio = new Audio("/audio/radio.mp3");
    radio.loop = true;
    radio.preload = "auto";
    radio.volume = 0.55;
    radioRef.current = radio;
  }, []);

  useEffect(() => {
    localStorage.setItem("guardianes_nombre", playerName);
  }, [playerName]);

  useEffect(() => {
    localStorage.setItem("guardianes_score", score.toString());
  }, [score]);

  useEffect(() => {
    if (agenteActivo) {
      localStorage.setItem("guardianes_agente", agenteActivo.id);
      localStorage.setItem("agente_activo", JSON.stringify(agenteActivo));
    }
  }, [agenteActivo]);

  const startRadio = async () => {
    if (!radioRef.current) {
      const radio = new Audio("/audio/radio.mp3");
      radio.loop = true;
      radio.preload = "auto";
      radio.volume = 0.55;
      radioRef.current = radio;
    }
    try {
      await radioRef.current.play();
    } catch {
      // Autoplay fallback: user interaction will resume
    }
  };

  const stopRadio = () => {
    if (radioRef.current) {
      radioRef.current.pause();
      radioRef.current.currentTime = 0;
    }
  };

  const handleEnter = async () => {
    await startRadio();
    setStage("sintonia");
  };

  const handleSintonizar = () => {
    setStage("seleccion");
  };

  const toggleScore = (delta: number) => setScore((prev) => Math.max(0, prev + delta));

  const irADashboard = () => {
    stopRadio();
    router.push("/dashboard");
  };

  const activeStrongPoints = useMemo(() => agenteActivo?.fuertes ?? [], [agenteActivo]);

  return (
    <main className="relative min-h-screen bg-black text-white overflow-hidden font-mono">
      <div className="scanlines pointer-events-none absolute inset-0 opacity-25 z-20" />
      <div className="absolute inset-0 bg-gradient-to-br from-black via-black to-[#0b0b12] z-0" />

      {stage === "entrada" && (
        <section className="relative z-10 flex flex-col items-center justify-center min-h-screen text-center px-4">
          <video
            ref={entryVideoRef}
            className="absolute inset-0 w-full h-full object-cover opacity-60"
            autoPlay
            loop
            muted
            playsInline
          >
            <source src="/videos/entrada.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/60 to-black/80" />
          <div className="relative z-10 space-y-6">
            <p className="text-sm tracking-[0.35em] text-red-400 drop-shadow-[0_0_12px_rgba(255,0,0,0.6)]">
              ENTRADA // CENTRO DE MANDO
            </p>
            <h1 className="text-3xl md:text-5xl font-black tracking-[0.28em] text-cyan-300 drop-shadow-[0_0_24px_rgba(0,229,255,0.5)]">
              GUARDIANES IA
            </h1>
            <p className="max-w-2xl text-center text-gray-200 text-sm md:text-base">
              Conecta con la señal satelital. El acceso abrirá el canal de radio interno y cargará la sintonía de Guardianes.
            </p>
            <button
              onClick={handleEnter}
              className="relative inline-flex items-center justify-center px-10 py-4 text-lg font-black tracking-[0.28em] uppercase bg-black/70 border-2 border-red-500 shadow-[0_0_20px_rgba(231,29,54,0.55)] hover:shadow-[0_0_32px_rgba(231,29,54,0.9)] transition-all clip-btn"
            >
              ENTRAR
            </button>
          </div>
        </section>
      )}

      {stage === "sintonia" && (
        <section className="relative z-10 flex flex-col items-center justify-center min-h-screen text-center px-4">
          <video
            ref={syncVideoRef}
            className="absolute inset-0 w-full h-full object-cover opacity-70"
            autoPlay
            playsInline
            onEnded={handleSintonizar}
          >
            <source src="/videos/akadarce.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/60 to-black/85" />
          <div className="relative z-10 space-y-6 max-w-2xl">
            <p className="text-xs tracking-[0.38em] text-cyan-300 drop-shadow-[0_0_12px_rgba(0,229,255,0.6)] uppercase">
              SINTONÍA // RADIO ACTIVA
            </p>
            <h2 className="text-2xl md:text-4xl font-black tracking-[0.22em] text-red-400 drop-shadow-[0_0_24px_rgba(231,29,54,0.6)]">
              Escuchando la señal de fondo...
            </h2>
            <p className="text-sm text-gray-200">
              El audio <strong>public/audio/radio.mp3</strong> se mantiene en bucle suave. Al finalizar el vídeo, pasas a la selección de agentes.
            </p>
            <button
              onClick={handleSintonizar}
              className="px-8 py-3 border border-cyan-400/60 text-cyan-200 font-bold tracking-[0.25em] uppercase bg-black/70 hover:bg-cyan-500/10 transition-all rounded-lg"
            >
              SALTAR A SELECCIÓN
            </button>
          </div>
        </section>
      )}

      {stage === "seleccion" && (
        <section className="relative z-10 min-h-screen px-4 py-10 md:py-14">
          <div className="max-w-6xl mx-auto">
            <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-10">
              <div>
                <p className="text-xs tracking-[0.3em] text-cyan-300 uppercase">Dashboard de selección</p>
                <h2 className="text-3xl font-black tracking-[0.18em] text-red-400 drop-shadow-[0_0_24px_rgba(231,29,54,0.6)]">
                  ELIGE TU AGENTE
                </h2>
                <p className="text-gray-300 max-w-2xl">
                  Pulsa un perfil para ver sus <strong>Puntos Fuertes</strong>. Elige nombre y puntuación; todo se guarda en localStorage.
                </p>
              </div>
              <div className="glass-panel p-4 w-full md:w-80">
                <p className="text-xs tracking-[0.24em] text-cyan-200 mb-3 uppercase">Login rápido</p>
                <label className="block text-sm text-gray-200 mb-2">
                  Nombre de agente
                  <input
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value)}
                    placeholder="Escribe tu nombre"
                    className="mt-1 w-full bg-black/40 border border-cyan-500/40 rounded px-3 py-2 text-white outline-none focus:border-cyan-300"
                  />
                </label>
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <p className="text-xs text-gray-300">Puntuación</p>
                    <div className="text-2xl font-black text-amber-300 drop-shadow-[0_0_10px_rgba(255,193,7,0.6)]">{score}</div>
                  </div>
                  <div className="flex gap-2">
                    <button className="mini-btn" onClick={() => toggleScore(10)}>+10</button>
                    <button className="mini-btn" onClick={() => toggleScore(-10)}>-10</button>
                  </div>
                </div>
                <p className="text-xs text-gray-400 mt-2">Radio seguirá activa hasta entrar al dashboard.</p>
              </div>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {agentes.map((ag) => (
                <article
                  key={ag.id}
                  className="agent-card"
                  style={{ borderColor: ag.color, boxShadow: `0 0 18px ${ag.color}40` }}
                  onClick={() => setAgenteActivo(ag)}
                >
                  <div className="overflow-hidden rounded-md border border-white/10">
                    <img src={ag.img} alt={ag.nombre} className="w-full h-52 object-cover" />
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs tracking-[0.24em] text-gray-400">EXPEDIENTE</p>
                      <h3 className="text-xl font-black tracking-[0.16em]" style={{ color: ag.color }}>{ag.nombre}</h3>
                      <p className="text-sm text-gray-200">{ag.rol}</p>
                    </div>
                    <div className="neon-dot" style={{ background: ag.color }} />
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="glass-panel p-5">
                <p className="text-xs tracking-[0.26em] text-cyan-200 uppercase mb-2">Puntos Fuertes</p>
                {agenteActivo ? (
                  <>
                    <h4 className="text-2xl font-black tracking-[0.14em]" style={{ color: agenteActivo.color }}>
                      {agenteActivo.nombre} // {agenteActivo.rol}
                    </h4>
                    <ul className="mt-4 space-y-2 text-gray-100">
                      {activeStrongPoints.map((p) => (
                        <li key={p} className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full" style={{ background: agenteActivo.color }} />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p className="text-gray-400">Selecciona un agente para ver su dossier.</p>
                )}
              </div>

              <div className="glass-panel p-5">
                <p className="text-xs tracking-[0.26em] text-cyan-200 uppercase mb-2">Misiones</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {misiones.map((m) => (
                    <button
                      key={m.id}
                      className="mission-card"
                      onClick={() => {
                        if (m.href) {
                          stopRadio();
                          router.push(m.href);
                        }
                      }}
                    >
                      <img src={m.img} alt={m.titulo} className="w-full h-28 object-cover" />
                      <span className="label">{m.titulo}</span>
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3 mt-4">
                  <button
                    className="px-6 py-3 bg-red-600/70 hover:bg-red-500/80 border border-red-400 text-white font-black tracking-[0.16em] rounded-md"
                    disabled={!agenteActivo || !playerName}
                    onClick={irADashboard}
                  >
                    IR AL DASHBOARD
                  </button>
                  <button
                    className="px-6 py-3 bg-black/70 border border-cyan-500 text-cyan-200 font-bold tracking-[0.16em] rounded-md"
                    onClick={() => toggleScore(15)}
                  >
                    +15 CRÉDITOS
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <style jsx>{`
        .scanlines {
          background: linear-gradient(
            to bottom,
            rgba(255, 255, 255, 0),
            rgba(255, 255, 255, 0) 50%,
            rgba(0, 0, 0, 0.35) 50%,
            rgba(0, 0, 0, 0.35)
          );
          background-size: 100% 4px;
        }
        .clip-btn {
          clip-path: polygon(6% 0, 100% 0, 100% 74%, 94% 100%, 0 100%, 0 24%);
        }
        .glass-panel {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(0, 229, 255, 0.25);
          border-radius: 14px;
          backdrop-filter: blur(15px);
          box-shadow: 0 0 24px rgba(0, 229, 255, 0.08);
        }
        .agent-card {
          background: linear-gradient(120deg, rgba(255, 255, 255, 0.02), rgba(255, 255, 255, 0.06));
          border: 1px solid rgba(255, 255, 255, 0.08);
          padding: 14px;
          border-radius: 12px;
          cursor: pointer;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          backdrop-filter: blur(10px);
        }
        .agent-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 18px 40px rgba(0, 0, 0, 0.45);
        }
        .neon-dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          box-shadow: 0 0 14px currentColor;
        }
        .mission-card {
          position: relative;
          border: 1px solid rgba(0, 229, 255, 0.25);
          border-radius: 10px;
          overflow: hidden;
          background: #050508;
          box-shadow: 0 0 16px rgba(0, 229, 255, 0.1);
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .mission-card .label {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          padding: 8px;
          background: rgba(0, 0, 0, 0.8);
          color: #00e5ff;
          font-weight: 900;
          letter-spacing: 0.14em;
          text-align: center;
          text-transform: uppercase;
          backdrop-filter: blur(6px);
          border-top: 1px solid rgba(0, 229, 255, 0.3);
        }
        .mission-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 0 28px rgba(0, 229, 255, 0.35);
        }
        .mini-btn {
          padding: 8px 10px;
          background: rgba(0, 229, 255, 0.12);
          border: 1px solid rgba(0, 229, 255, 0.4);
          color: #e2f6ff;
          font-weight: 800;
          border-radius: 6px;
        }
      `}</style>
    </main>
  );
}
