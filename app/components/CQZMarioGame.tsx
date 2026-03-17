"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useGame } from "@/app/context/GameContext";
import ResultConfetti from "@/components/ResultConfetti";
import {
  ORTHOGRAPHY_CHALLENGES,
  ORTHOGRAPHY_FAMILY_INFO,
  type OrthographyChallenge,
} from "@/lib/orthographyMissionData";

type MissionFamily = keyof typeof ORTHOGRAPHY_FAMILY_INFO;
type TournamentEntry = { name: string; score: number; date: string };

const FAMILY_ORDER: MissionFamily[] = ["bv", "h", "cqz"];
const ROUNDS_PER_LEVEL = 6;
const ORTHO_TOURNAMENT_KEY = "guardianes_ortografia_torneo";

function getTimeForFamily(family: MissionFamily) {
  if (family === "bv") return 15;
  if (family === "h") return 12;
  return 10;
}

function shuffle<T>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5);
}

export default function CQZMarioGame() {
  const { addCoins, addXp } = useGame();
  const [tournamentMode, setTournamentMode] = useState(false);
  const [playerName, setPlayerName] = useState("AGENTE");
  const [leaderboard, setLeaderboard] = useState<TournamentEntry[]>([]);
  const [familyIndex, setFamilyIndex] = useState(0);
  const [roundIndex, setRoundIndex] = useState(0);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState("Katia ha abierto el archivo. Elige siempre la palabra correcta.");
  const [completed, setCompleted] = useState(false);
  const [burstTone, setBurstTone] = useState<"success" | "error">("success");
  const [burstKey, setBurstKey] = useState(0);
  const [timeLeft, setTimeLeft] = useState(getTimeForFamily(FAMILY_ORDER[0]));

  const okAudioRef = useRef<HTMLAudioElement | null>(null);
  const errorAudioRef = useRef<HTMLAudioElement | null>(null);
  const tournamentSavedRef = useRef(false);

  const currentFamily = FAMILY_ORDER[familyIndex];
  const familyInfo = ORTHOGRAPHY_FAMILY_INFO[currentFamily];
  const familyChallenges = useMemo(
    () => ORTHOGRAPHY_CHALLENGES.filter((challenge) => challenge.family === currentFamily),
    [currentFamily]
  );
  const currentChallenge = familyChallenges[roundIndex % familyChallenges.length] as OrthographyChallenge;

  const options = useMemo(() => {
    const decoys = shuffle(
      familyChallenges
        .filter((challenge) => challenge.id !== currentChallenge.id)
        .map((challenge) => challenge.correct)
    ).slice(0, 2);

    return shuffle([currentChallenge.correct, currentChallenge.wrong, ...decoys]).slice(0, 4);
  }, [currentChallenge, familyChallenges]);

  useEffect(() => {
    const storedName = localStorage.getItem("guardianes_nombre") || "AGENTE";
    const rankingRaw = localStorage.getItem(ORTHO_TOURNAMENT_KEY);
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
    if (typeof Audio !== "undefined") {
      okAudioRef.current = new Audio("/audio/ok.mp3");
      errorAudioRef.current = new Audio("/audio/error.mp3");
    }
  }, []);

  useEffect(() => {
    if (completed || lives <= 0) return;
    const timer = window.setTimeout(() => setTimeLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [timeLeft, completed, lives]);

  useEffect(() => {
    setTimeLeft(getTimeForFamily(currentFamily));
  }, [currentFamily, roundIndex]);

  const saveTournamentScore = (finalScore: number) => {
    if (tournamentSavedRef.current || !tournamentMode) return;
    tournamentSavedRef.current = true;
    const updated = [...leaderboard, {
      name: playerName,
      score: finalScore,
      date: new Date().toISOString(),
    }]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    setLeaderboard(updated);
    localStorage.setItem(ORTHO_TOURNAMENT_KEY, JSON.stringify(updated));
  };

  const triggerBurst = (tone: "success" | "error") => {
    setBurstTone(tone);
    setBurstKey((value) => value + 1);
  };

  const playOk = () => {
    errorAudioRef.current?.pause();
    if (errorAudioRef.current) errorAudioRef.current.currentTime = 0;
    if (!okAudioRef.current) return;
    okAudioRef.current.currentTime = 0;
    okAudioRef.current.play().catch(() => {});
  };

  const playError = () => {
    okAudioRef.current?.pause();
    if (okAudioRef.current) okAudioRef.current.currentTime = 0;
    if (!errorAudioRef.current) return;
    errorAudioRef.current.currentTime = 0;
    errorAudioRef.current.play().catch(() => {});
  };

  const moveToNextRound = () => {
    const nextRound = roundIndex + 1;
    const roundsPerLevel = tournamentMode ? ROUNDS_PER_LEVEL + 2 : ROUNDS_PER_LEVEL;

    if (nextRound >= roundsPerLevel) {
      if (familyIndex >= FAMILY_ORDER.length - 1) {
        setCompleted(true);
        setFeedback("Archivo despejado. Has superado B/V, H y C/Q/Z.");
        addXp(30);
        addCoins(10);
        saveTournamentScore(score + 25);
        return;
      }

      const nextFamilyIndex = familyIndex + 1;
      setFamilyIndex(nextFamilyIndex);
      setRoundIndex(0);
      setFeedback(`Nivel superado. Entra en ${ORTHOGRAPHY_FAMILY_INFO[FAMILY_ORDER[nextFamilyIndex]].title}.`);
      addXp(12);
      addCoins(4);
      return;
    }

    setRoundIndex(nextRound);
  };

  const handleFailure = (message: string) => {
    setLives((value) => {
      const nextLives = tournamentMode ? value - 2 : value - 1;
      if (nextLives <= 0) {
        saveTournamentScore(score);
      }
      return nextLives;
    });
    setStreak(0);
    setFeedback(message);
    playError();
    triggerBurst("error");

    if (lives - 1 <= 0) {
      return;
    }

    moveToNextRound();
  };

  useEffect(() => {
    if (timeLeft > 0 || completed || lives <= 0) return;
    handleFailure("Tiempo agotado. El expediente se enfría, vuelve a intentarlo.");
  }, [timeLeft, completed, lives]);

  const handleSuccess = () => {
    const bonus = streak >= 2 ? 5 : 0;
    setScore((value) => value + 15 + bonus);
    setStreak((value) => value + 1);
    setFeedback(`Correcto. ${currentChallenge.explanation}`);
    addXp(8 + bonus);
    addCoins(2 + (bonus > 0 ? 1 : 0));
    playOk();
    triggerBurst("success");
    moveToNextRound();
  };

  const resetGame = () => {
    tournamentSavedRef.current = false;
    setFamilyIndex(0);
    setRoundIndex(0);
    setLives(3);
    setScore(0);
    setStreak(0);
    setCompleted(false);
    setFeedback("Nuevo expediente cargado. Atención total a la ortografía.");
    setTimeLeft(getTimeForFamily(FAMILY_ORDER[0]));
  };

  if (lives <= 0 && !completed) {
    return (
      <div style={{ borderRadius: "24px", padding: "24px", background: "linear-gradient(180deg, rgba(38, 8, 15, 0.92), rgba(10, 16, 31, 0.96))", border: "1px solid rgba(248,113,113,0.34)", textAlign: "center" }}>
        <h3 style={{ marginTop: 0, fontSize: "1.8rem" }}>Misión caída</h3>
        <p style={{ color: "#ffd6d6" }}>Se agotaron las vidas. Reinicia para volver a sellar las brechas ortográficas.</p>
        <button className="tab-btn" onClick={resetGame}>Reiniciar misión</button>
      </div>
    );
  }

  return (
    <div style={{ position: "relative", overflow: "hidden", borderRadius: "28px", background: "linear-gradient(180deg, rgba(8, 9, 18, 0.96), rgba(7, 20, 35, 0.96))", border: "1px solid rgba(255,255,255,0.12)", boxShadow: "0 0 36px rgba(233, 30, 99, 0.14)" }}>
      <ResultConfetti tone={burstTone} burstKey={burstKey} />

      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 0.9fr", gap: "18px", padding: "22px" }}>
        <section>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
            <p style={{ color: "#7dd3fc", letterSpacing: "0.16rem", fontSize: "0.72rem", margin: 0 }}>PILOTO: {playerName}</p>
            <button
              onClick={() => {
                setTournamentMode((value) => !value);
                resetGame();
              }}
              style={{
                borderRadius: "999px",
                padding: "8px 12px",
                border: tournamentMode ? "1px solid rgba(248,113,113,.55)" : "1px solid rgba(34,211,238,.55)",
                background: tournamentMode ? "rgba(248,113,113,.15)" : "rgba(34,211,238,.14)",
                color: "#fff",
                fontWeight: 800,
                cursor: "pointer"
              }}
            >
              {tournamentMode ? "MODO TORNEO: ON" : "MODO TORNEO: OFF"}
            </button>
          </div>
          <p style={{ color: "#77e4ff", letterSpacing: "0.22rem", fontSize: "0.74rem", marginBottom: "8px" }}>
            {familyInfo.badge} // {familyInfo.title}
          </p>
          <h3 style={{ marginTop: 0, marginBottom: "10px", fontSize: "2rem" }}>Ortografía Extrema</h3>
          <p style={{ color: "#d6e8ff", lineHeight: 1.6 }}>{familyInfo.description} {currentChallenge.hint}</p>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px", marginTop: "18px" }}>
            {options.map((option) => (
              <button
                key={option}
                onClick={() => (option === currentChallenge.correct ? handleSuccess() : handleFailure(`Fallo detectado. ${currentChallenge.explanation}`))}
                style={{
                  borderRadius: "18px",
                  padding: "18px",
                  border: "1px solid rgba(255,255,255,0.14)",
                  background: option === currentChallenge.correct ? "linear-gradient(180deg, rgba(34,197,94,0.14), rgba(255,255,255,0.04))" : "linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.04))",
                  color: "#fff",
                  textAlign: "left",
                  fontSize: "1.25rem",
                  fontWeight: 900,
                  cursor: "pointer"
                }}
              >
                {option}
              </button>
            ))}
          </div>

          <div style={{ marginTop: "18px", borderRadius: "18px", padding: "16px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
            <p style={{ margin: 0, color: burstTone === "success" ? "#a7f3d0" : "#fecaca", fontWeight: 800 }}>{feedback}</p>
          </div>
        </section>

        <aside style={{ display: "grid", gap: "14px" }}>
          <div style={{ borderRadius: "20px", padding: "16px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
            <p style={{ margin: 0, color: "#7dd3fc", letterSpacing: "0.16rem", fontSize: "0.74rem" }}>TEMPORIZADOR</p>
            <p style={{ margin: "8px 0 10px", fontSize: "2rem", fontWeight: 900 }}>{timeLeft}s</p>
            <div style={{ height: "10px", borderRadius: "999px", background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
              <span style={{ display: "block", height: "100%", width: `${(timeLeft / getTimeForFamily(currentFamily)) * 100}%`, background: "linear-gradient(90deg, #22d3ee, #f97316)" }} />
            </div>
          </div>

          <div style={{ borderRadius: "20px", padding: "16px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
            <p style={{ margin: 0, color: "#7dd3fc", letterSpacing: "0.16rem", fontSize: "0.74rem" }}>MARCADOR</p>
            <p style={{ margin: "8px 0 0", fontSize: "1.8rem", fontWeight: 900 }}>{score} puntos</p>
            <p style={{ color: "#ffd58e", marginBottom: 0 }}>Racha: {streak}</p>
            <p style={{ color: lives === 1 ? "#fca5a5" : "#fde68a", marginBottom: 0 }}>Vidas: {lives}</p>
          </div>

          <div style={{ borderRadius: "20px", padding: "16px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
            <img src="/katia/katia.jpg" alt="Katia" style={{ width: "100%", borderRadius: "16px", marginBottom: "12px" }} />
            <p style={{ margin: 0, color: "#d6e8ff", lineHeight: 1.55 }}>
              Katia vigila cada decisión. Supera 3 niveles de velocidad y complejidad para cerrar la fuga ortográfica.
            </p>
          </div>

          <div style={{ borderRadius: "20px", padding: "16px", background: completed ? "rgba(34,197,94,0.12)" : "rgba(255,255,255,0.05)", border: completed ? "1px solid rgba(34,197,94,0.4)" : "1px solid rgba(255,255,255,0.1)" }}>
            <p style={{ margin: 0, color: "#7dd3fc", letterSpacing: "0.16rem", fontSize: "0.74rem" }}>PROGRESO GLOBAL</p>
            <p style={{ margin: "8px 0 0", fontWeight: 900 }}>{completed ? "COMPLETADO" : `Nivel ${familyIndex + 1} de ${FAMILY_ORDER.length}`}</p>
            <p style={{ color: "#d6e8ff", marginBottom: 0 }}>Ronda {Math.min(roundIndex + 1, tournamentMode ? ROUNDS_PER_LEVEL + 2 : ROUNDS_PER_LEVEL)} de {tournamentMode ? ROUNDS_PER_LEVEL + 2 : ROUNDS_PER_LEVEL}</p>
          </div>

          <div style={{ borderRadius: "20px", padding: "16px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
            <p style={{ margin: 0, color: "#fbbf24", letterSpacing: "0.16rem", fontSize: "0.74rem" }}>TORNEO ORTOGRAFÍA</p>
            {leaderboard.length === 0 ? (
              <p style={{ color: "#d6e8ff", margin: "8px 0 0" }}>Sin registros todavía.</p>
            ) : (
              <ol style={{ margin: "10px 0 0", paddingLeft: "18px", color: "#d6e8ff" }}>
                {leaderboard.slice(0, 5).map((entry, idx) => (
                  <li key={`${entry.name}-${entry.date}-${idx}`} style={{ marginBottom: "4px" }}>
                    {entry.name}: {entry.score}
                  </li>
                ))}
              </ol>
            )}
          </div>

          {completed && (
            <button className="tab-btn" onClick={resetGame}>Jugar otra vez</button>
          )}
        </aside>
      </div>
    </div>
  );
}
