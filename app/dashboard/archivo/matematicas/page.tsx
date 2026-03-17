"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AgentHUD from "@/components/AgentHUD";
import { useGame } from "@/app/context/GameContext";
import ResultConfetti from "@/components/ResultConfetti";

type Tab = "medidas" | "estres";
type TournamentEntry = { name: string; score: number; date: string };

type MeasureChallenge = {
  targetMl: number;
  cupMl: number;
  maxPours: number;
};

type ConversionChallenge = {
  prompt: string;
  answer: number;
  unit: string;
};

const MULTI_TOURNAMENT_KEY = "guardianes_mates_torneo";

function randomConversionChallenge(): ConversionChallenge {
  const options: ConversionChallenge[] = [
    { prompt: "¿Cuántos mililitros son 3 litros?", answer: 3000, unit: "ml" },
    { prompt: "¿Cuántos litros son 2500 mililitros?", answer: 2.5, unit: "L" },
    { prompt: "¿Cuántos centilitros son 7 decilitros?", answer: 70, unit: "cl" },
    { prompt: "¿Cuántos decilitros son 90 centilitros?", answer: 9, unit: "dl" },
    { prompt: "¿Cuántos gramos son 2.5 kilos?", answer: 2500, unit: "g" },
    { prompt: "¿Cuántos kilos son 1750 gramos?", answer: 1.75, unit: "kg" },
  ];
  return options[Math.floor(Math.random() * options.length)];
}

function randomMeasureChallenge(level: number): MeasureChallenge {
  const cupOptions = level < 3 ? [100, 200, 250] : [50, 100, 150, 200, 250];
  const cupMl = cupOptions[Math.floor(Math.random() * cupOptions.length)];
  const pours = 2 + Math.floor(Math.random() * 4);
  return {
    cupMl,
    targetMl: cupMl * pours,
    maxPours: pours + 2,
  };
}

function randomMultiplication(level: number) {
  const max = Math.min(12, 4 + level * 2);
  const a = 2 + Math.floor(Math.random() * (max - 1));
  const b = 2 + Math.floor(Math.random() * (max - 1));
  return { a, b, result: a * b };
}

export default function ArchivoMates() {
  const { addCoins, addXp } = useGame();
  const [tab, setTab] = useState<Tab>("medidas");
  const [playerName, setPlayerName] = useState("AGENTE");

  const [measureLevel, setMeasureLevel] = useState(1);
  const [measureChallenge, setMeasureChallenge] = useState<MeasureChallenge>(() => randomMeasureChallenge(1));
  const [jarMl, setJarMl] = useState(0);
  const [poursUsed, setPoursUsed] = useState(0);
  const [conversionChallenge, setConversionChallenge] = useState<ConversionChallenge>(() => randomConversionChallenge());
  const [conversionAnswer, setConversionAnswer] = useState("");
  const [conversionStreak, setConversionStreak] = useState(0);

  const [stressLevel, setStressLevel] = useState(1);
  const [stressLives, setStressLives] = useState(3);
  const [stressTimer, setStressTimer] = useState(10);
  const [stressScore, setStressScore] = useState(0);
  const [stressAnswer, setStressAnswer] = useState("");
  const [question, setQuestion] = useState(() => randomMultiplication(1));
  const [tournamentMode, setTournamentMode] = useState(false);
  const [leaderboard, setLeaderboard] = useState<TournamentEntry[]>([]);

  const [status, setStatus] = useState("Laboratorio matemático listo.");
  const [burstKey, setBurstKey] = useState(0);
  const [burstTone, setBurstTone] = useState<"success" | "error">("success");

  const jarPercent = useMemo(
    () => Math.min(100, (jarMl / measureChallenge.targetMl) * 100),
    [jarMl, measureChallenge.targetMl]
  );

  useEffect(() => {
    const storedName = localStorage.getItem("guardianes_nombre") || "AGENTE";
    const rankingRaw = localStorage.getItem(MULTI_TOURNAMENT_KEY);
    setPlayerName(storedName);
    if (rankingRaw) {
      try {
        setLeaderboard(JSON.parse(rankingRaw));
      } catch {
        setLeaderboard([]);
      }
    }
  }, []);

  useEffect(() => {
    if (tab !== "estres") return;
    if (stressLives <= 0) return;
    if (stressTimer <= 0) {
      setStressLives((value) => {
        const nextLives = value - 1;
        if (nextLives <= 0) saveStressScore(stressScore);
        return nextLives;
      });
      setStatus("Tiempo agotado. Pierdes una vida.");
      setBurstTone("error");
      setBurstKey((value) => value + 1);
      setQuestion(randomMultiplication(stressLevel));
      setStressTimer(Math.max(4, 10 - stressLevel));
      return;
    }
    const t = window.setTimeout(() => setStressTimer((value) => value - 1), 1000);
    return () => window.clearTimeout(t);
  }, [tab, stressTimer, stressLives, stressLevel]);

  const triggerBurst = (tone: "success" | "error") => {
    setBurstTone(tone);
    setBurstKey((value) => value + 1);
  };

  const saveStressScore = (finalScore: number) => {
    if (!tournamentMode) return;
    const updated = [...leaderboard, { name: playerName, score: finalScore, date: new Date().toISOString() }]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    setLeaderboard(updated);
    localStorage.setItem(MULTI_TOURNAMENT_KEY, JSON.stringify(updated));
  };

  const resetMeasure = (nextLevel = measureLevel) => {
    setMeasureChallenge(randomMeasureChallenge(nextLevel));
    setJarMl(0);
    setPoursUsed(0);
  };

  const pour = () => {
    if (poursUsed >= measureChallenge.maxPours) return;

    const nextMl = jarMl + measureChallenge.cupMl;
    const nextPours = poursUsed + 1;

    setJarMl(nextMl);
    setPoursUsed(nextPours);

    if (nextMl === measureChallenge.targetMl) {
      const bonus = Math.max(0, measureChallenge.maxPours - nextPours);
      addXp(12 + bonus);
      addCoins(3 + bonus);
      setStatus("Medida exacta. Fórmula de laboratorio validada.");
      triggerBurst("success");
      const newLevel = measureLevel + 1;
      setMeasureLevel(newLevel);
      resetMeasure(newLevel);
      return;
    }

    if (nextMl > measureChallenge.targetMl || nextPours >= measureChallenge.maxPours) {
      setStatus("No alcanzaste la medida exacta. Reinicia el experimento.");
      triggerBurst("error");
    }
  };

  const submitStressAnswer = () => {
    const user = parseInt(stressAnswer, 10);
    if (Number.isNaN(user)) return;

    if (user === question.result) {
      const speedBonus = Math.max(0, stressTimer - 3);
      addXp(8 + speedBonus);
      addCoins(2 + Math.floor(speedBonus / 2));
      setStressScore((value) => value + 10 + speedBonus);
      setStatus("Respuesta correcta. Sigue, agente.");
      triggerBurst("success");
      const nextLevel = stressScore > 40 ? Math.min(6, stressLevel + 1) : stressLevel;
      setStressLevel(nextLevel);
      setQuestion(randomMultiplication(nextLevel));
      setStressTimer(Math.max(4, 10 - nextLevel));
    } else {
      setStressLives((value) => {
        const nextLives = value - 1;
        if (nextLives <= 0) saveStressScore(stressScore);
        return nextLives;
      });
      setStatus(`Error. La respuesta era ${question.result}.`);
      triggerBurst("error");
      setQuestion(randomMultiplication(stressLevel));
      setStressTimer(Math.max(4, 10 - stressLevel));
    }

    setStressAnswer("");
  };

  const resetStress = () => {
    setStressLives(3);
    setStressScore(0);
    setStressLevel(1);
    setQuestion(randomMultiplication(1));
    setStressTimer(10);
    setStressAnswer("");
  };

  const submitConversion = () => {
    const user = parseFloat(conversionAnswer.replace(",", "."));
    if (Number.isNaN(user)) return;
    const isCorrect = Math.abs(user - conversionChallenge.answer) < 0.001;

    if (isCorrect) {
      const nextStreak = conversionStreak + 1;
      setConversionStreak(nextStreak);
      addXp(8 + Math.min(5, nextStreak));
      addCoins(2 + (nextStreak >= 3 ? 1 : 0));
      setStatus("Conversión correcta. Excelente precisión de laboratorio.");
      triggerBurst("success");
      setConversionChallenge(randomConversionChallenge());
      setConversionAnswer("");
      return;
    }

    setConversionStreak(0);
    setStatus(`No coincide. Respuesta esperada: ${conversionChallenge.answer} ${conversionChallenge.unit}.`);
    triggerBurst("error");
  };

  return (
    <main className="min-h-screen text-white pb-20" style={{ background: "radial-gradient(circle at top, rgba(239, 68, 68, 0.2), transparent 35%), linear-gradient(180deg, #07070b 0%, #081321 45%, #03070f 100%)" }}>
      <AgentHUD />

      <div className="p-6 max-w-6xl mx-auto">
        <Link href="/dashboard" className="text-cyan-500 text-[10px] font-black tracking-[0.3em] hover:text-white transition-colors flex items-center gap-2 mb-8">
          <span>◀ VOLVER AL CENTRO DE MANDO</span>
        </Link>

        <section style={{ borderRadius: 20, padding: 20, border: "1px solid rgba(255,255,255,0.14)", background: "rgba(8,15,28,0.84)", marginBottom: 16 }}>
          <p style={{ color: "#67e8f9", letterSpacing: "0.22rem", fontSize: "0.74rem", marginBottom: 8 }}>LABORATORIO MATEMÁTICO // TENSIÓN 80S</p>
          <h1 style={{ margin: 0, fontSize: "clamp(2rem, 4vw, 3rem)", textTransform: "uppercase" }}>Misión Medidas y Cálculo</h1>
          <p style={{ color: "#d7e7ff", marginTop: 10 }}>Resuelve pruebas con jarras, probetas y multiplicaciones bajo presión. Cuanto más rápido, más puntuación.</p>
        </section>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
          <button onClick={() => setTab("medidas")} style={{ borderRadius: 999, padding: "10px 16px", border: tab === "medidas" ? "1px solid #22d3ee" : "1px solid rgba(255,255,255,0.14)", background: tab === "medidas" ? "rgba(34,211,238,0.16)" : "rgba(255,255,255,0.05)", color: "#fff", fontWeight: 900 }}>Laboratorio de Medidas</button>
          <button onClick={() => setTab("estres")} style={{ borderRadius: 999, padding: "10px 16px", border: tab === "estres" ? "1px solid #f97316" : "1px solid rgba(255,255,255,0.14)", background: tab === "estres" ? "rgba(249,115,22,0.16)" : "rgba(255,255,255,0.05)", color: "#fff", fontWeight: 900 }}>Multiplicaciones Estrés</button>
          <button onClick={() => { setTournamentMode((v) => !v); resetStress(); }} style={{ borderRadius: 999, padding: "10px 16px", border: tournamentMode ? "1px solid #f43f5e" : "1px solid #22d3ee", background: tournamentMode ? "rgba(244,63,94,0.16)" : "rgba(34,211,238,0.12)", color: "#fff", fontWeight: 900 }}>Torneo {tournamentMode ? "ON" : "OFF"}</button>
        </div>

        <section style={{ position: "relative", borderRadius: 22, border: "1px solid rgba(255,255,255,0.14)", background: "rgba(10,17,31,0.9)", padding: 20, minHeight: 520, overflow: "hidden" }}>
          <ResultConfetti tone={burstTone} burstKey={burstKey} />

          {tab === "medidas" && (
            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 18 }}>
              <div>
                <p style={{ color: "#67e8f9", letterSpacing: "0.16rem", fontSize: "0.72rem" }}>EXPERIMENTO DE VOLUMEN</p>
                <h2 style={{ marginTop: 6 }}>Objetivo: {measureChallenge.targetMl} ml</h2>
                <p style={{ color: "#d7e7ff" }}>Cada vaso añade {measureChallenge.cupMl} ml. Intentos máximos: {measureChallenge.maxPours}.</p>

                <div style={{ marginTop: 14, display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button onClick={pour} style={{ borderRadius: 999, padding: "10px 14px", border: "none", background: "linear-gradient(90deg,#22c55e,#16a34a)", color: "#fff", fontWeight: 900 }}>Añadir vaso ({measureChallenge.cupMl} ml)</button>
                  <button onClick={() => resetMeasure()} style={{ borderRadius: 999, padding: "10px 14px", border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.06)", color: "#fff", fontWeight: 900 }}>Reiniciar experimento</button>
                </div>

                <div style={{ marginTop: 16, borderRadius: 16, padding: 12, border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.05)", color: "#d7e7ff" }}>
                  Nivel: {measureLevel} · Jarra actual: {jarMl} ml · Vasos usados: {poursUsed}
                </div>

                <div style={{ marginTop: 14, borderRadius: 16, padding: 12, border: "1px solid rgba(250,204,21,.35)", background: "rgba(250,204,21,.08)" }}>
                  <p style={{ margin: 0, color: "#fde68a", fontWeight: 800 }}>Conversor de unidades</p>
                  <p style={{ marginTop: 6, color: "#fff" }}>{conversionChallenge.prompt}</p>
                  <div style={{ display: "flex", gap: 10, marginTop: 8, flexWrap: "wrap" }}>
                    <input
                      value={conversionAnswer}
                      onChange={(event) => setConversionAnswer(event.target.value)}
                      onKeyDown={(event) => event.key === "Enter" && submitConversion()}
                      placeholder={`Resultado en ${conversionChallenge.unit}`}
                      style={{ borderRadius: 10, border: "1px solid rgba(255,255,255,0.18)", background: "rgba(0,0,0,0.24)", color: "#fff", padding: "9px 10px", minWidth: 180 }}
                    />
                    <button onClick={submitConversion} style={{ borderRadius: 999, padding: "9px 14px", border: "none", background: "linear-gradient(90deg,#f59e0b,#eab308)", color: "#111", fontWeight: 900 }}>Validar</button>
                  </div>
                  <p style={{ marginTop: 8, marginBottom: 0, color: "#fde68a" }}>Racha conversor: {conversionStreak}</p>
                </div>
              </div>

              <div style={{ display: "grid", gap: 12, alignContent: "start" }}>
                <div style={{ borderRadius: 16, border: "1px solid rgba(125,211,252,0.35)", padding: 16, background: "rgba(6,182,212,0.08)" }}>
                  <p style={{ margin: 0, color: "#a5f3fc", fontWeight: 800 }}>PROBETA</p>
                  <div style={{ marginTop: 10, height: 230, borderRadius: 14, border: "2px solid rgba(125,211,252,0.35)", position: "relative", overflow: "hidden", background: "rgba(2,6,23,0.9)" }}>
                    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${jarPercent}%`, background: "linear-gradient(180deg, rgba(34,211,238,0.95), rgba(59,130,246,0.95))" }} />
                    <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontWeight: 900 }}>{jarMl} ml</div>
                  </div>
                </div>

                <div style={{ borderRadius: 16, border: "1px solid rgba(248,113,113,0.35)", padding: 12, background: "rgba(239,68,68,0.08)", color: "#fee2e2" }}>
                  Balanza de control: objetivo {measureChallenge.targetMl} ml.
                </div>
              </div>
            </div>
          )}

          {tab === "estres" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
              <div>
                <p style={{ color: "#fb923c", letterSpacing: "0.16rem", fontSize: "0.72rem" }}>SIMULADOR DE ESTRÉS</p>
                <h2 style={{ marginTop: 6 }}>¿{question.a} × {question.b} = ?</h2>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 8 }}>
                  <span style={{ borderRadius: 999, padding: "8px 12px", border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.06)" }}>Nivel: {stressLevel}</span>
                  <span style={{ borderRadius: 999, padding: "8px 12px", border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.06)" }}>Tiempo: {stressTimer}s</span>
                  <span style={{ borderRadius: 999, padding: "8px 12px", border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.06)" }}>Vidas: {stressLives}</span>
                  <span style={{ borderRadius: 999, padding: "8px 12px", border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.06)" }}>Puntos: {stressScore}</span>
                </div>

                <div style={{ marginTop: 14, display: "flex", gap: 10 }}>
                  <input
                    value={stressAnswer}
                    onChange={(event) => setStressAnswer(event.target.value)}
                    onKeyDown={(event) => event.key === "Enter" && submitStressAnswer()}
                    placeholder="Resultado"
                    style={{ flex: 1, borderRadius: 12, border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.06)", color: "#fff", padding: "10px 12px" }}
                  />
                  <button onClick={submitStressAnswer} style={{ borderRadius: 999, padding: "10px 14px", border: "none", background: "linear-gradient(90deg,#f97316,#ea580c)", color: "#fff", fontWeight: 900 }}>Enviar</button>
                </div>

                {stressLives <= 0 && (
                  <div style={{ marginTop: 14 }}>
                    <p style={{ color: "#fecaca", fontWeight: 800 }}>Partida terminada. Pulsa reiniciar para volver a la prueba.</p>
                    <button onClick={resetStress} style={{ borderRadius: 999, padding: "10px 14px", border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.06)", color: "#fff", fontWeight: 900 }}>Reiniciar multiplicaciones</button>
                  </div>
                )}
              </div>

              <div style={{ borderRadius: 16, border: "1px solid rgba(248,113,113,0.35)", padding: 16, background: "rgba(127,29,29,0.18)" }}>
                <h3 style={{ marginTop: 0 }}>Cámara de presión</h3>
                <p style={{ color: "#fee2e2" }}>Cada acierto rápido aumenta la puntuación. El cronómetro baja al subir nivel.</p>
                <div style={{ marginTop: 12, height: 12, borderRadius: 999, overflow: "hidden", background: "rgba(255,255,255,0.08)" }}>
                  <span style={{ display: "block", height: "100%", width: `${(stressTimer / Math.max(4, 10 - stressLevel)) * 100}%`, background: "linear-gradient(90deg,#fb923c,#ef4444)" }} />
                </div>
                <div style={{ marginTop: 14, borderRadius: 12, border: "1px solid rgba(255,255,255,0.14)", padding: 10, background: "rgba(255,255,255,0.05)" }}>
                  <p style={{ margin: 0, color: "#fbbf24", fontWeight: 800 }}>Torneo de Multiplicaciones</p>
                  <p style={{ marginTop: 6, marginBottom: 6, color: "#dbeafe", fontSize: "0.88rem" }}>Piloto: {playerName}</p>
                  {leaderboard.length === 0 ? (
                    <p style={{ margin: 0, color: "#dbeafe", fontSize: "0.88rem" }}>Sin marcas aún.</p>
                  ) : (
                    <ol style={{ margin: 0, paddingLeft: 18, color: "#dbeafe", fontSize: "0.88rem" }}>
                      {leaderboard.slice(0, 5).map((entry, idx) => (
                        <li key={`${entry.name}-${entry.date}-${idx}`}>{entry.name}: {entry.score}</li>
                      ))}
                    </ol>
                  )}
                </div>
              </div>
            </div>
          )}

          <div style={{ marginTop: 16, borderRadius: 14, padding: 12, border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.04)", color: burstTone === "success" ? "#bbf7d0" : "#fecaca", fontWeight: 700 }}>
            {status}
          </div>
        </section>
      </div>
    </main>
  );
}
