"use client";

import React, { useMemo } from "react";
import { useGame } from "@/app/context/GameContext";

type Sport = {
  name: string;
  category: string;
  description: string;
};

type Athlete = {
  name: string;
  country: string;
  sport: string;
  whyKnown: string;
};

const SPORTS: Sport[] = [
  {
    name: "Atletismo",
    category: "Resistencia y velocidad",
    description:
      "Incluye carreras, saltos y lanzamientos. Mejora la coordinación, la potencia y la disciplina personal.",
  },
  {
    name: "Baloncesto",
    category: "Deporte de equipo",
    description:
      "Juego rápido que combina estrategia, pase, bote y tiro. Potencia reflejos, visión espacial y trabajo en equipo.",
  },
  {
    name: "Natación",
    category: "Técnica y control corporal",
    description:
      "Fortalece todo el cuerpo y mejora la respiración. Es de bajo impacto para las articulaciones.",
  },
  {
    name: "Voleibol",
    category: "Cooperación",
    description:
      "Se basa en toques coordinados, lectura del juego y comunicación constante entre compañeros.",
  },
  {
    name: "Ciclismo",
    category: "Fondo",
    description:
      "Desarrolla resistencia cardiovascular y control del ritmo. Requiere planificación y esfuerzo progresivo.",
  },
  {
    name: "Gimnasia",
    category: "Fuerza y flexibilidad",
    description:
      "Trabaja equilibrio, movilidad, core y precisión técnica en movimientos complejos.",
  },
];

const WARMUP_STEPS: string[] = [
  "Activación suave (2-3 min): caminar rápido o trote ligero para elevar la temperatura corporal.",
  "Movilidad articular (3 min): cuello, hombros, cadera, rodillas y tobillos con movimientos controlados.",
  "Activación dinámica (4 min): skipping, talones al glúteo, desplazamientos laterales y jumping jacks.",
  "Preparación específica (3 min): ejercicios parecidos al deporte que vas a practicar (pases, bote, técnica básica).",
  "Hidratación y respiración (1 min): beber agua y regular la respiración antes de empezar fuerte.",
];

const ATHLETES: Athlete[] = [
  {
    name: "Faith Kipyegon",
    country: "Kenia",
    sport: "Atletismo",
    whyKnown: "Especialista en medio fondo con marcas históricas en 1500 m.",
  },
  {
    name: "Nafissatou Thiam",
    country: "Bélgica",
    sport: "Heptatlón",
    whyKnown: "Referente mundial en pruebas combinadas por su versatilidad.",
  },
  {
    name: "Sunisa Lee",
    country: "Estados Unidos",
    sport: "Gimnasia artística",
    whyKnown: "Destaca por su precisión técnica en barras asimétricas.",
  },
  {
    name: "Yulimar Rojas",
    country: "Venezuela",
    sport: "Triple salto",
    whyKnown: "Atleta de élite con salto explosivo y técnica excelente.",
  },
  {
    name: "Letsile Tebogo",
    country: "Botsuana",
    sport: "Velocidad",
    whyKnown: "Una de las nuevas figuras de pruebas cortas en atletismo.",
  },
  {
    name: "Qian Hongchan",
    country: "China",
    sport: "Saltos de trampolín",
    whyKnown: "Sobresale por su control corporal en plataformas de altura.",
  },
  {
    name: "Rebeca Andrade",
    country: "Brasil",
    sport: "Gimnasia artística",
    whyKnown: "Conocida por su potencia y elegancia en salto y suelo.",
  },
  {
    name: "Mondo Duplantis",
    country: "Suecia",
    sport: "Salto con pértiga",
    whyKnown: "Dominador moderno de una disciplina muy técnica.",
  },
];

function getAthleteOfDay(date: Date): Athlete {
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const currentUtc = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayOfYear = Math.floor((currentUtc.getTime() - yearStart.getTime()) / 86400000);
  return ATHLETES[dayOfYear % ATHLETES.length];
}

export default function DeportesPage() {
  const { xp, coins, addXp, addCoins } = useGame();

  const athleteOfDay = useMemo(() => getAthleteOfDay(new Date()), []);

  const marcarMision = () => {
    addXp(10);
    addCoins(2);
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "24px",
        color: "#ecfeff",
        background:
          "radial-gradient(circle at 10% 5%, rgba(22,163,74,.26), transparent 32%), radial-gradient(circle at 86% 16%, rgba(6,182,212,.18), transparent 28%), linear-gradient(180deg, #041015 0%, #071821 45%, #0a1118 100%)",
      }}
    >
      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        <header
          style={{
            borderRadius: "22px",
            border: "1px solid rgba(255,255,255,.14)",
            background: "rgba(8,20,28,.78)",
            padding: "20px",
            boxShadow: "0 0 32px rgba(34,197,94,.16)",
          }}
        >
          <p style={{ margin: 0, color: "#99f6e4", letterSpacing: "0.18rem", fontSize: ".74rem" }}>
            ASIGNATURA DEPORTES // BASE DE ENTRENAMIENTO
          </p>
          <h1 style={{ margin: "10px 0", fontSize: "clamp(1.8rem, 4vw, 2.9rem)", lineHeight: 1.05 }}>
            Módulo de Deportes y Vida Activa
          </h1>
          <p style={{ margin: 0, color: "#d6f3ff", maxWidth: "820px", lineHeight: 1.65 }}>
            Aquí encontrarás deportes explicados de forma sencilla, una rutina de calentamiento segura y el deportista desconocido del día para inspirarte.
          </p>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "14px" }}>
            <span style={{ borderRadius: "999px", border: "1px solid rgba(255,255,255,.18)", padding: "8px 12px", fontWeight: 700 }}>
              XP global: {xp}
            </span>
            <span style={{ borderRadius: "999px", border: "1px solid rgba(255,255,255,.18)", padding: "8px 12px", fontWeight: 700, color: "#fcd34d" }}>
              Monedas: {coins}
            </span>
          </div>
        </header>

        <section style={{ marginTop: "20px", borderRadius: "22px", overflow: "hidden", border: "1px solid rgba(255,255,255,.12)" }}>
          <img
            src="/asignaturas/deporte.jpg"
            alt="Deportes"
            style={{ width: "100%", maxHeight: "340px", objectFit: "cover", display: "block" }}
          />
        </section>

        <section style={{ marginTop: "20px", display: "grid", gap: "14px", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))" }}>
          {SPORTS.map((sport) => (
            <article
              key={sport.name}
              style={{
                borderRadius: "18px",
                border: "1px solid rgba(255,255,255,.13)",
                background: "rgba(10,24,34,.8)",
                padding: "16px",
              }}
            >
              <p style={{ margin: 0, color: "#67e8f9", letterSpacing: "0.1rem", fontSize: ".73rem" }}>{sport.category}</p>
              <h3 style={{ margin: "8px 0", fontSize: "1.2rem" }}>{sport.name}</h3>
              <p style={{ margin: 0, color: "#d5edff", lineHeight: 1.55 }}>{sport.description}</p>
            </article>
          ))}
        </section>

        <section
          style={{
            marginTop: "20px",
            borderRadius: "20px",
            border: "1px solid rgba(255,255,255,.13)",
            background: "rgba(10,23,33,.82)",
            padding: "18px",
          }}
        >
          <p style={{ margin: 0, color: "#86efac", letterSpacing: "0.12rem", fontSize: ".75rem" }}>
            CALENTAMIENTO RECOMENDADO
          </p>
          <h2 style={{ margin: "8px 0 14px", fontSize: "1.6rem" }}>Pasos para calentar antes de hacer deporte</h2>
          <ol style={{ margin: 0, paddingLeft: "20px", lineHeight: 1.7, color: "#d5edff" }}>
            {WARMUP_STEPS.map((step) => (
              <li key={step} style={{ marginBottom: "8px" }}>
                {step}
              </li>
            ))}
          </ol>
          <button
            onClick={marcarMision}
            style={{
              marginTop: "14px",
              border: "1px solid #16a34a",
              borderBottom: "4px solid #166534",
              borderRadius: "10px",
              padding: "11px 14px",
              background: "rgba(22,163,74,.22)",
              color: "#fff",
              fontWeight: 900,
              letterSpacing: "0.07rem",
              cursor: "pointer",
            }}
          >
            MARCAR ENTRENAMIENTO COMPLETO (+10 XP, +2 MONEDAS)
          </button>
        </section>

        <section
          style={{
            marginTop: "20px",
            borderRadius: "20px",
            border: "1px solid rgba(255,255,255,.13)",
            background: "rgba(12,28,40,.84)",
            padding: "18px",
          }}
        >
          <p style={{ margin: 0, color: "#67e8f9", letterSpacing: "0.12rem", fontSize: ".75rem" }}>
            DEPORTISTA DESCONOCIDO DEL DÍA
          </p>
          <h2 style={{ margin: "8px 0", fontSize: "1.6rem" }}>{athleteOfDay.name}</h2>
          <p style={{ margin: "0 0 6px", color: "#d5edff" }}>
            <strong>País:</strong> {athleteOfDay.country}
          </p>
          <p style={{ margin: "0 0 6px", color: "#d5edff" }}>
            <strong>Deporte:</strong> {athleteOfDay.sport}
          </p>
          <p style={{ margin: 0, color: "#d5edff", lineHeight: 1.6 }}>
            <strong>Por qué conocerlo:</strong> {athleteOfDay.whyKnown}
          </p>
          <p style={{ marginTop: "10px", color: "#9cd3ff", fontSize: ".85rem" }}>
            Se actualiza automáticamente cada día usando la fecha actual.
          </p>
        </section>
      </div>
    </main>
  );
}
