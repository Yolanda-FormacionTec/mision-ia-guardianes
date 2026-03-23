"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ResultConfetti from "@/components/ResultConfetti";
import { useGame } from "@/app/context/GameContext";

type MusicTab = "ritmo" | "instrumentos" | "musicoterapia" | "prueba";
type RhythmDuration = "negra" | "corchea" | "semicorchea";
type RhythmAction = "play" | "rest";

type OrganNote = {
  key: string;
  label: string;
  frequency: number;
};

type RhythmStep = {
  action: RhythmAction;
  duration: RhythmDuration;
  lyric: string;
};

type RhythmLevel = {
  id: number;
  title: string;
  bpmLabel: string;
  pattern: RhythmStep[];
};

type SongStep = {
  noteKey: string;
  noteLabel: string;
  duration: RhythmDuration;
  lyric: string;
};

type SongChallenge = {
  title: string;
  source: string;
  youtubeEmbedUrl: string;
  steps: SongStep[];
};

type InstrumentFamily = {
  title: string;
  color: string;
  description: string;
  examples: string[];
};

type CultureCard = {
  title: string;
  description: string;
  instruments: string[];
};

type QuizQuestion = {
  question: string;
  options: string[];
  answer: string;
};

const RHYTHM_GUIDE = [
  {
    title: "Negra",
    count: "1 tiempo",
    mnemonic: "TA",
    explanation: "Suena durante un tiempo completo. Ideal para marcar el pulso.",
    color: "#f59e0b",
  },
  {
    title: "Corchea",
    count: "1/2 tiempo",
    mnemonic: "TI-TI",
    explanation: "Dos corcheas caben en un tiempo. Suenan mas rapidas que la negra.",
    color: "#38bdf8",
  },
  {
    title: "Semicorchea",
    count: "1/4 de tiempo",
    mnemonic: "TIRI-TIRI",
    explanation: "Cuatro semicorcheas caben en un tiempo. Se usan en ritmos vivos.",
    color: "#a78bfa",
  },
] as const;

const RHYTHM_LEVELS: RhythmLevel[] = [
  {
    id: 1,
    title: "Nivel 1 // Pulso base",
    bpmLabel: "Andante",
    pattern: [
      { action: "play", duration: "negra", lyric: "Ma" },
      { action: "play", duration: "negra", lyric: "gia" },
      { action: "rest", duration: "corchea", lyric: "sh" },
      { action: "play", duration: "corchea", lyric: "po" },
      { action: "play", duration: "negra", lyric: "ta" },
      { action: "play", duration: "negra", lyric: "gia" },
    ],
  },
  {
    id: 2,
    title: "Nivel 2 // Conjuro musical",
    bpmLabel: "Moderato",
    pattern: [
      { action: "play", duration: "negra", lyric: "Es" },
      { action: "play", duration: "corchea", lyric: "te" },
      { action: "play", duration: "corchea", lyric: "es" },
      { action: "play", duration: "negra", lyric: "el" },
      { action: "play", duration: "semicorchea", lyric: "con" },
      { action: "play", duration: "semicorchea", lyric: "ju" },
      { action: "play", duration: "negra", lyric: "ro" },
      { action: "rest", duration: "negra", lyric: "sil" },
    ],
  },
  {
    id: 3,
    title: "Nivel 3 // Maestro del ritmo",
    bpmLabel: "Allegro",
    pattern: [
      { action: "play", duration: "corchea", lyric: "Za" },
      { action: "play", duration: "corchea", lyric: "s" },
      { action: "play", duration: "semicorchea", lyric: "ca" },
      { action: "play", duration: "semicorchea", lyric: "la" },
      { action: "play", duration: "negra", lyric: "ba" },
      { action: "play", duration: "corchea", lyric: "zas" },
      { action: "rest", duration: "corchea", lyric: "sh" },
      { action: "play", duration: "negra", lyric: "gen" },
      { action: "play", duration: "negra", lyric: "ial" },
    ],
  },
];

const INSTRUMENT_FAMILIES: InstrumentFamily[] = [
  {
    title: "Aire o viento",
    color: "#38bdf8",
    description: "Su sonido nace cuando el aire vibra dentro del instrumento.",
    examples: ["Flauta", "Clarinete", "Trompeta", "Saxofon", "Duduk", "Shakuhachi"],
  },
  {
    title: "Percusion",
    color: "#f59e0b",
    description: "Suena al golpear, agitar o rascar una superficie.",
    examples: ["Tambor", "Xilofono", "Cajon", "Maracas", "Djembe", "Campanas"],
  },
  {
    title: "Cuerda",
    color: "#22c55e",
    description: "Las cuerdas vibran al frotarlas, pinzarlas o golpearlas.",
    examples: ["Violin", "Violonchelo", "Guitarra", "Arpa", "Sitar", "Charango"],
  },
  {
    title: "Teclado",
    color: "#a78bfa",
    description: "Se tocan con teclas y pueden llevar cuerdas, aire o electricidad por dentro.",
    examples: ["Piano", "Organo", "Acordeon", "Clavecin", "Sintetizador"],
  },
];

const CULTURE_CARDS: CultureCard[] = [
  {
    title: "Espana y flamenco",
    description: "Ritmos expresivos, palmas y melodias que cuentan historias.",
    instruments: ["Guitarra espanola", "Cajon", "Castanuelas"],
  },
  {
    title: "Andes",
    description: "Musica con viento y cuerdas que recuerda montanas y naturaleza.",
    instruments: ["Quena", "Zampona", "Charango"],
  },
  {
    title: "Africa occidental",
    description: "Ritmos compartidos en grupo para bailar y celebrar.",
    instruments: ["Djembe", "Balafon", "Talking drum"],
  },
  {
    title: "India",
    description: "Melodias largas y ritmos cuidados que invitan a escuchar con atencion.",
    instruments: ["Sitar", "Tabla", "Bansuri"],
  },
  {
    title: "Japon",
    description: "Sonidos tranquilos y precisos ligados a ceremonias y naturaleza.",
    instruments: ["Shakuhachi", "Koto", "Taiko"],
  },
];

const MUSICOTHERAPY_POINTS = [
  "La musicoterapia usa la musica para ayudar a sentirse mejor, concentrarse y expresar emociones.",
  "Puede ayudar a relajarse, respirar mejor y acompanar momentos de alegria o calma.",
  "No hace falta ser musico: tambien sirve escuchar, moverse, cantar o seguir un pulso sencillo.",
  "En primaria puede apoyar atencion, memoria, coordinacion y trabajo en grupo.",
];

const QUIZ: QuizQuestion[] = [
  {
    question: "Cuantas corcheas caben en 1 tiempo?",
    options: ["1", "2", "4"],
    answer: "2",
  },
  {
    question: "Que figura dura medio tiempo?",
    options: ["Negra", "Corchea", "Semicorchea"],
    answer: "Corchea",
  },
  {
    question: "Cuantas semicorcheas caben en 1 tiempo?",
    options: ["2", "3", "4"],
    answer: "4",
  },
  {
    question: "Si aparece un silencio, que debes hacer en el juego?",
    options: ["Tocar mas fuerte", "Guardar silencio", "Cambiar de nivel"],
    answer: "Guardar silencio",
  },
];

const DURATION_MS: Record<RhythmDuration, number> = {
  negra: 700,
  corchea: 380,
  semicorchea: 220,
};

const ORGAN_NOTES: OrganNote[] = [
  { key: "C4", label: "Do", frequency: 261.63 },
  { key: "D4", label: "Re", frequency: 293.66 },
  { key: "E4", label: "Mi", frequency: 329.63 },
  { key: "F4", label: "Fa", frequency: 349.23 },
  { key: "G4", label: "Sol", frequency: 392.0 },
  { key: "A4", label: "La", frequency: 440.0 },
  { key: "B4", label: "Si", frequency: 493.88 },
];

const SONG_CHALLENGE: SongChallenge = {
  title: "Reto melodia guiada",
  source: "Basada en el video propuesto",
  youtubeEmbedUrl: "https://www.youtube.com/embed/4aGvoSBhjsI",
  steps: [
    { noteKey: "E4", noteLabel: "Mi", duration: "negra", lyric: "ma" },
    { noteKey: "E4", noteLabel: "Mi", duration: "negra", lyric: "ri" },
    { noteKey: "F4", noteLabel: "Fa", duration: "negra", lyric: "po" },
    { noteKey: "G4", noteLabel: "Sol", duration: "negra", lyric: "sa" },
    { noteKey: "G4", noteLabel: "Sol", duration: "negra", lyric: "de" },
    { noteKey: "F4", noteLabel: "Fa", duration: "corchea", lyric: "re" },
    { noteKey: "E4", noteLabel: "Mi", duration: "corchea", lyric: "cha" },
    { noteKey: "D4", noteLabel: "Re", duration: "negra", lyric: "mi" },
    { noteKey: "C4", noteLabel: "Do", duration: "negra", lyric: "sion" },
  ],
};

const NOTE_STAFF_Y: Record<string, number> = {
  C4: 152,
  D4: 146,
  E4: 139,
  F4: 132,
  G4: 125,
  A4: 118,
  B4: 111,
};

function getDurationColor(duration: RhythmDuration) {
  if (duration === "negra") return "#f59e0b";
  if (duration === "corchea") return "#38bdf8";
  return "#a78bfa";
}

function getDurationLabel(duration: RhythmDuration) {
  if (duration === "negra") return "1 tiempo";
  if (duration === "corchea") return "1/2 tiempo";
  return "1/4 de tiempo";
}

function RhythmStaff({ steps, currentIndex }: { steps: RhythmStep[]; currentIndex: number }) {
  const baseY = 90;
  const startX = 44;
  const spacing = 52;

  return (
    <svg viewBox="0 0 700 210" style={{ width: "100%", height: "100%", display: "block" }}>
      {[0, 1, 2, 3, 4].map((line) => (
        <line
          key={line}
          x1="20"
          y1={baseY + line * 18}
          x2="680"
          y2={baseY + line * 18}
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="2"
        />
      ))}

      {steps.map((step, index) => {
        const x = startX + index * spacing;
        const active = index === currentIndex;
        const done = index < currentIndex;
        const color = active ? "#fde68a" : done ? "#4ade80" : getDurationColor(step.duration);
        const fill = step.action === "rest" ? "rgba(255,255,255,0.08)" : color;

        return (
          <g key={`${step.lyric}-${index}`}>
            <rect
              x={x - 18}
              y="70"
              width="36"
              height="100"
              rx="14"
              fill={active ? "rgba(253,230,138,0.12)" : "transparent"}
              stroke={active ? "rgba(253,230,138,0.8)" : "transparent"}
            />

            {step.action === "play" ? (
              <>
                <ellipse cx={x} cy="138" rx="12" ry="9" fill={fill} transform={`rotate(-18 ${x} 138)`} />
                <line x1={x + 10} y1="138" x2={x + 10} y2="88" stroke={color} strokeWidth="3" />
                {step.duration !== "negra" && (
                  <path d={`M ${x + 10} 88 Q ${x + 25} 94 ${x + 18} 108`} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
                )}
                {step.duration === "semicorchea" && (
                  <path d={`M ${x + 10} 101 Q ${x + 25} 107 ${x + 18} 121`} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
                )}
              </>
            ) : (
              <>
                <rect x={x - 12} y="112" width="24" height="16" rx="4" fill={fill} stroke={color} strokeWidth="2" />
                <text x={x} y="124" textAnchor="middle" fill="#e5e7eb" fontSize="10" fontWeight="700">SIL</text>
              </>
            )}

            <text x={x} y="186" textAnchor="middle" fill="#e2e8f0" fontSize="14" fontWeight="700">{step.lyric}</text>
          </g>
        );
      })}
    </svg>
  );
}

function MelodyStaff({ steps, currentIndex }: { steps: SongStep[]; currentIndex: number }) {
  const startX = 46;
  const spacing = 54;

  return (
    <svg viewBox="0 0 700 220" style={{ width: "100%", height: "100%", display: "block" }}>
      {[0, 1, 2, 3, 4].map((line) => (
        <line
          key={line}
          x1="20"
          y1={90 + line * 18}
          x2="680"
          y2={90 + line * 18}
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="2"
        />
      ))}

      {steps.map((step, index) => {
        const x = startX + index * spacing;
        const y = NOTE_STAFF_Y[step.noteKey] ?? 139;
        const active = index === currentIndex;
        const done = index < currentIndex;
        const color = active ? "#fde68a" : done ? "#4ade80" : getDurationColor(step.duration);

        return (
          <g key={`${step.noteKey}-${step.lyric}-${index}`}>
            <rect
              x={x - 18}
              y="70"
              width="36"
              height="102"
              rx="14"
              fill={active ? "rgba(253,230,138,0.12)" : "transparent"}
              stroke={active ? "rgba(253,230,138,0.8)" : "transparent"}
            />

            <ellipse cx={x} cy={y} rx="12" ry="9" fill={color} transform={`rotate(-18 ${x} ${y})`} />
            <line x1={x + 10} y1={y} x2={x + 10} y2={y - 50} stroke={color} strokeWidth="3" />
            {step.duration !== "negra" && (
              <path d={`M ${x + 10} ${y - 50} Q ${x + 25} ${y - 44} ${x + 18} ${y - 30}`} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
            )}
            {step.duration === "semicorchea" && (
              <path d={`M ${x + 10} ${y - 37} Q ${x + 25} ${y - 31} ${x + 18} ${y - 17}`} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
            )}

            <text x={x} y="188" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="700">{step.noteLabel}</text>
            <text x={x} y="202" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="700">{step.duration}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function MusicaPage() {
  const { addCoins, addXp } = useGame();
  const audioContextRef = useRef<AudioContext | null>(null);
  const activeOrganVoicesRef = useRef<Map<string, { oscillators: OscillatorNode[]; gains: GainNode[] }>>(new Map());

  const [tab, setTab] = useState<MusicTab>("ritmo");
  const [level, setLevel] = useState(1);
  const [selectedDuration, setSelectedDuration] = useState<RhythmDuration>("negra");
  const [currentStep, setCurrentStep] = useState(0);
  const [combo, setCombo] = useState(0);
  const [status, setStatus] = useState("Escucha el pulso y toca o calla segun la figura.");
  const [burstTone, setBurstTone] = useState<"success" | "error">("success");
  const [burstKey, setBurstKey] = useState(0);
  const [selectedOrganNote, setSelectedOrganNote] = useState<OrganNote>(ORGAN_NOTES[0]);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [songStep, setSongStep] = useState(0);
  const [songCombo, setSongCombo] = useState(0);
  const [songStatus, setSongStatus] = useState("Mira el video y toca la melodia nota por nota en el organo.");
  const [songRewardClaimed, setSongRewardClaimed] = useState(false);

  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const [quizFeedback, setQuizFeedback] = useState("Elige la respuesta correcta.");

  const currentLevel = RHYTHM_LEVELS.find((item) => item.id === level) ?? RHYTHM_LEVELS[0];

  useEffect(() => {
    return () => {
      const context = audioContextRef.current;
      const now = context?.currentTime ?? 0;
      activeOrganVoicesRef.current.forEach(({ oscillators, gains }) => {
        gains.forEach((gain) => {
          gain.gain.cancelScheduledValues(now);
          gain.gain.setTargetAtTime(0.0001, now, 0.06);
        });
        oscillators.forEach((osc) => {
          try {
            osc.stop(now + 0.2);
          } catch {
            return;
          }
        });
      });
      activeOrganVoicesRef.current.clear();
      audioContextRef.current?.close().catch(() => undefined);
    };
  }, []);

  const triggerBurst = (tone: "success" | "error") => {
    setBurstTone(tone);
    setBurstKey((value) => value + 1);
  };

  const ensureAudio = () => {
    if (typeof window === "undefined") return null;
    if (!audioContextRef.current) {
      const AudioCtor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return null;
      audioContextRef.current = new AudioCtor();
    }
    if (audioContextRef.current.state === "suspended") {
      void audioContextRef.current.resume();
    }
    return audioContextRef.current;
  };

  const startOrganNote = (note: OrganNote) => {
    const context = ensureAudio();
    if (!context) return;

    if (activeOrganVoicesRef.current.has(note.key)) return;

    const now = context.currentTime;
    const ratios = [1, 2, 3];
    const oscillators: OscillatorNode[] = [];
    const gains: GainNode[] = [];

    ratios.forEach((ratio, index) => {
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = index === 0 ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(note.frequency * ratio, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.085 / ratio, now + 0.03);
      osc.connect(gain);
      gain.connect(context.destination);
      osc.start(now);
      oscillators.push(osc);
      gains.push(gain);
    });

    activeOrganVoicesRef.current.set(note.key, { oscillators, gains });
  };

  const stopOrganNote = (noteKey: string) => {
    const context = ensureAudio();
    if (!context) return;

    const voice = activeOrganVoicesRef.current.get(noteKey);
    if (!voice) return;

    const now = context.currentTime;
    voice.gains.forEach((gain) => {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0.0001, now, 0.05);
    });
    voice.oscillators.forEach((osc) => {
      try {
        osc.stop(now + 0.22);
      } catch {
        return;
      }
    });

    activeOrganVoicesRef.current.delete(noteKey);
  };

  const tapOrganNote = (note: OrganNote, duration: RhythmDuration) => {
    startOrganNote(note);
    window.setTimeout(() => {
      stopOrganNote(note.key);
    }, DURATION_MS[duration]);
  };

  const resetSongChallenge = () => {
    setSongStep(0);
    setSongCombo(0);
    setSongStatus("Reiniciado. Comienza otra vez desde la primera nota.");
  };

  const handleSongNoteInput = (note: OrganNote) => {
    const target = SONG_CHALLENGE.steps[songStep];
    setSelectedOrganNote(note);
    tapOrganNote(note, target.duration);

    if (note.key === target.noteKey) {
      const nextStep = songStep + 1;
      const nextCombo = songCombo + 1;
      setSongCombo(nextCombo);

      if (nextStep >= SONG_CHALLENGE.steps.length) {
        if (!songRewardClaimed) {
          addXp(24);
          addCoins(6);
          setSongRewardClaimed(true);
        }
        setSongStep(0);
        setSongCombo(0);
        setSongStatus("Melodia completada. Excelente: toca de nuevo para memorizar.");
        triggerBurst("success");
        return;
      }

      setSongStep(nextStep);
      setSongStatus(`Correcto. Ahora toca ${SONG_CHALLENGE.steps[nextStep].noteLabel} (${SONG_CHALLENGE.steps[nextStep].duration}).`);
      triggerBurst("success");
      return;
    }

    setSongCombo(0);
    setSongStatus(`No era ${note.label}. Debias tocar ${target.noteLabel}. Intentalo otra vez.`);
    triggerBurst("error");
  };

  const resetLevel = (nextLevel: number) => {
    setLevel(nextLevel);
    setCurrentStep(0);
    setCombo(0);
    setSelectedDuration("negra");
  };

  const handleRhythmInput = (action: RhythmAction) => {
    const target = currentLevel.pattern[currentStep];
    const durationOk = target.duration === selectedDuration;
    const actionOk = target.action === action;

    if (action === "play") {
      tapOrganNote(selectedOrganNote, selectedDuration);
    }

    if (durationOk && actionOk) {
      const nextStep = currentStep + 1;
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setStatus(`Bien. ${target.action === "play" ? "Tocaste" : "Guardaste silencio"} con ${target.duration}.`);
      triggerBurst("success");

      if (nextStep >= currentLevel.pattern.length) {
        const baseXp = 16 + currentLevel.id * 4;
        const baseCoins = 3 + currentLevel.id;
        addXp(baseXp + Math.min(10, nextCombo));
        addCoins(baseCoins);

        if (currentLevel.id < RHYTHM_LEVELS.length) {
          const nextLevel = currentLevel.id + 1;
          resetLevel(nextLevel);
          setStatus(`Nivel ${currentLevel.id} completado. Pasas al nivel ${nextLevel}.`);
        } else {
          resetLevel(1);
          setStatus("Has completado todos los niveles de ritmo. Eres maestro del pentagrama.");
        }
        return;
      }

      setCurrentStep(nextStep);
      return;
    }

    setCombo(0);
    setStatus(`Casi. Tocaba ${target.action === "play" ? "TOCAR" : "SILENCIO"} con ${target.duration}.`);
    triggerBurst("error");
  };

  const answerQuiz = (option: string) => {
    if (quizDone) return;
    const current = QUIZ[quizIndex];
    const ok = option === current.answer;

    if (ok) {
      setQuizScore((value) => value + 1);
      setQuizFeedback("Correcto. Muy bien.");
      triggerBurst("success");
    } else {
      setQuizFeedback(`No es esa. Respuesta correcta: ${current.answer}.`);
      triggerBurst("error");
    }

    const next = quizIndex + 1;
    if (next >= QUIZ.length) {
      const finalScore = ok ? quizScore + 1 : quizScore;
      setQuizDone(true);
      if (finalScore >= 3) {
        addXp(18);
        addCoins(4);
      }
      return;
    }

    setTimeout(() => {
      setQuizIndex(next);
      setQuizFeedback("Siguiente pregunta.");
    }, 700);
  };

  const resetQuiz = () => {
    setQuizIndex(0);
    setQuizScore(0);
    setQuizDone(false);
    setQuizFeedback("Elige la respuesta correcta.");
  };

  return (
    <main style={{ minHeight: "100vh", background: "radial-gradient(circle at top, rgba(251,191,36,0.15), transparent 28%), radial-gradient(circle at 80% 10%, rgba(56,189,248,0.12), transparent 24%), linear-gradient(180deg, #120815 0%, #101827 48%, #071019 100%)", color: "#f8fbff", padding: "24px" }}>
      <div style={{ maxWidth: "1220px", margin: "0 auto" }}>
        <Link href="/dashboard" style={{ display: "inline-flex", alignItems: "center", gap: "8px", color: "#7dd3fc", fontWeight: 900, letterSpacing: "0.18rem", fontSize: "0.72rem", textDecoration: "none", marginBottom: "16px" }}>
          <span>{"<"}</span>
          <span>VOLVER AL CENTRO DE MANDO</span>
        </Link>

        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px", alignItems: "stretch", borderRadius: "26px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.14)", background: "rgba(8, 15, 28, 0.88)", boxShadow: "0 0 36px rgba(251,191,36,0.14)" }}>
          <img src="/asignaturas/musica.jpg" alt="Musica" style={{ width: "100%", height: "100%", minHeight: "280px", objectFit: "cover" }} />
          <div style={{ padding: "24px" }}>
            <p style={{ color: "#fbbf24", letterSpacing: "0.28rem", fontSize: "0.74rem", marginBottom: "8px" }}>LABORATORIO SONORO // MUSICA</p>
            <h1 style={{ margin: 0, fontSize: "clamp(2rem, 4vw, 3.2rem)", lineHeight: 1.05 }}>Modulo de Musica</h1>
            <p style={{ color: "#d8e9ff", maxWidth: "760px", lineHeight: 1.65 }}>
              Para 4o y 5o de primaria: figuras ritmicas, tiempos, juego de organo con pentagrama, instrumentos del mundo y musicoterapia.
            </p>

            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "14px" }}>
              <button onClick={() => setTab("ritmo")} style={{ borderRadius: "999px", padding: "10px 16px", border: tab === "ritmo" ? "1px solid #fbbf24" : "1px solid rgba(255,255,255,0.15)", background: tab === "ritmo" ? "rgba(251,191,36,0.15)" : "rgba(255,255,255,0.06)", color: "#fff", fontWeight: 900, cursor: "pointer" }}>Ritmo y organo</button>
              <button onClick={() => setTab("instrumentos")} style={{ borderRadius: "999px", padding: "10px 16px", border: tab === "instrumentos" ? "1px solid #38bdf8" : "1px solid rgba(255,255,255,0.15)", background: tab === "instrumentos" ? "rgba(56,189,248,0.15)" : "rgba(255,255,255,0.06)", color: "#fff", fontWeight: 900, cursor: "pointer" }}>Enciclopedia</button>
              <button onClick={() => setTab("musicoterapia")} style={{ borderRadius: "999px", padding: "10px 16px", border: tab === "musicoterapia" ? "1px solid #22c55e" : "1px solid rgba(255,255,255,0.15)", background: tab === "musicoterapia" ? "rgba(34,197,94,0.15)" : "rgba(255,255,255,0.06)", color: "#fff", fontWeight: 900, cursor: "pointer" }}>Musicoterapia</button>
              <button onClick={() => setTab("prueba")} style={{ borderRadius: "999px", padding: "10px 16px", border: tab === "prueba" ? "1px solid #f472b6" : "1px solid rgba(255,255,255,0.15)", background: tab === "prueba" ? "rgba(244,114,182,0.15)" : "rgba(255,255,255,0.06)", color: "#fff", fontWeight: 900, cursor: "pointer" }}>Prueba final</button>
            </div>
          </div>
        </section>

        {tab === "ritmo" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "18px", marginTop: "18px" }}>
            <aside style={{ borderRadius: "24px", padding: "18px", background: "rgba(8, 15, 28, 0.88)", border: "1px solid rgba(255,255,255,0.12)" }}>
              <p style={{ color: "#fde68a", letterSpacing: "0.14rem", fontSize: "0.72rem", marginBottom: "8px" }}>FIGURAS MUSICALES</p>
              <h2 style={{ marginTop: 0, fontSize: "1.5rem" }}>Corchea y semicorchea</h2>
              <p style={{ color: "#d8e9ff", lineHeight: 1.6 }}>Aprende el valor de cada figura y luego aplicalo en el pentagrama.</p>

              <div style={{ display: "grid", gap: "12px", marginTop: "14px" }}>
                {RHYTHM_GUIDE.map((item) => (
                  <article key={item.title} style={{ borderRadius: "18px", padding: "14px", border: `1px solid ${item.color}55`, background: "rgba(255,255,255,0.04)" }}>
                    <p style={{ color: item.color, letterSpacing: "0.12rem", fontSize: "0.72rem", fontWeight: 900, marginBottom: "6px" }}>{item.mnemonic}</p>
                    <h3 style={{ marginTop: 0, marginBottom: "6px" }}>{item.title}</h3>
                    <p style={{ margin: "0 0 6px", color: "#f8fafc", fontWeight: 800 }}>{item.count}</p>
                    <p style={{ margin: 0, color: "#d8e9ff", lineHeight: 1.5 }}>{item.explanation}</p>
                  </article>
                ))}
              </div>

              <div style={{ borderRadius: "18px", padding: "14px", marginTop: "14px", border: "1px solid rgba(34,197,94,0.35)", background: "rgba(21,128,61,0.12)" }}>
                <p style={{ color: "#86efac", letterSpacing: "0.12rem", fontSize: "0.72rem", fontWeight: 900, marginBottom: "6px" }}>CLAVE</p>
                <p style={{ margin: 0, color: "#dcfce7", lineHeight: 1.55 }}>
                  Si ves nota, pulsa <strong>TOCAR ORGANO</strong>. Si ves silencio, pulsa <strong>GUARDAR SILENCIO</strong>. Elige bien la figura antes de tocar.
                </p>
              </div>
            </aside>

            <section style={{ position: "relative", borderRadius: "24px", padding: "18px", background: "rgba(8, 15, 28, 0.88)", border: "1px solid rgba(255,255,255,0.12)", overflow: "hidden" }}>
              <ResultConfetti tone={burstTone} burstKey={burstKey} />
              <p style={{ color: "#7dd3fc", letterSpacing: "0.16rem", fontSize: "0.72rem", marginBottom: "8px" }}>JUEGO RITMICO // NIVEL {currentLevel.id}</p>
              <h2 style={{ marginTop: 0, fontSize: "1.6rem" }}>{currentLevel.title}</h2>
              <p style={{ color: "#d8e9ff", lineHeight: 1.6 }}>
                Tempo sugerido: {currentLevel.bpmLabel}. Sigue la secuencia de la cancion en el pentagrama.
              </p>

              <div style={{ borderRadius: "20px", padding: "14px", marginTop: "12px", border: "1px solid rgba(255,255,255,0.12)", background: "rgba(2,6,23,0.7)" }}>
                <RhythmStaff steps={currentLevel.pattern} currentIndex={currentStep} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "10px", marginTop: "14px" }}>
                {(["negra", "corchea", "semicorchea"] as RhythmDuration[]).map((duration) => (
                  <button
                    key={duration}
                    onClick={() => setSelectedDuration(duration)}
                    style={{
                      borderRadius: "18px",
                      padding: "12px",
                      border: selectedDuration === duration ? `2px solid ${getDurationColor(duration)}` : "1px solid rgba(255,255,255,0.12)",
                      background: selectedDuration === duration ? `${getDurationColor(duration)}22` : "rgba(255,255,255,0.05)",
                      color: "#fff",
                      fontWeight: 900,
                      cursor: "pointer"
                    }}
                  >
                    <div>{duration.toUpperCase()}</div>
                    <div style={{ fontSize: "0.76rem", color: "#dbeafe", marginTop: "4px" }}>{getDurationLabel(duration)}</div>
                  </button>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "14px", marginTop: "16px", alignItems: "stretch" }}>
                <div style={{ borderRadius: "22px", padding: "18px", border: "1px solid rgba(255,255,255,0.12)", background: "linear-gradient(180deg, rgba(90,44,19,0.38), rgba(33,18,11,0.72))" }}>
                  <p style={{ color: "#fed7aa", letterSpacing: "0.16rem", fontSize: "0.72rem", marginBottom: "8px" }}>ORGANO DE MISION</p>

                  <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                    <button
                      onClick={() => handleRhythmInput("play")}
                      style={{ flex: 1, minWidth: "220px", borderRadius: "20px", padding: "18px", border: "none", background: "linear-gradient(90deg, #f59e0b, #ea580c)", color: "#fff", fontWeight: 900, cursor: "pointer", boxShadow: "0 10px 24px rgba(245,158,11,0.25)" }}
                    >
                      TOCAR {selectedOrganNote.label.toUpperCase()}
                    </button>
                    <button
                      onClick={() => handleRhythmInput("rest")}
                      style={{ flex: 1, minWidth: "220px", borderRadius: "20px", padding: "18px", border: "none", background: "linear-gradient(90deg, #334155, #0f172a)", color: "#fff", fontWeight: 900, cursor: "pointer" }}
                    >
                      GUARDAR SILENCIO
                    </button>
                  </div>

                  <p style={{ margin: "12px 0 6px", color: "#fdba74", fontWeight: 800, letterSpacing: "0.08rem", fontSize: "0.72rem" }}>
                    TECLAS DEL ORGANO (mantener para sostener la nota)
                  </p>

                  <div
                    style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "4px", marginTop: "8px" }}
                    onPointerLeave={() => {
                      if (activeKey) {
                        stopOrganNote(activeKey);
                        setActiveKey(null);
                      }
                    }}
                  >
                    {ORGAN_NOTES.map((note) => {
                      const isActive = activeKey === note.key;
                      const isSelected = selectedOrganNote.key === note.key;
                      return (
                        <button
                          key={note.key}
                          type="button"
                          onPointerDown={() => {
                            setSelectedOrganNote(note);
                            setActiveKey(note.key);
                            startOrganNote(note);
                          }}
                          onPointerUp={() => {
                            stopOrganNote(note.key);
                            setActiveKey(null);
                          }}
                          onPointerCancel={() => {
                            stopOrganNote(note.key);
                            setActiveKey(null);
                          }}
                          style={{
                            height: "78px",
                            borderRadius: "0 0 10px 10px",
                            background: isActive ? "linear-gradient(180deg, #fef3c7, #f59e0b)" : isSelected ? "linear-gradient(180deg, #fff7ed, #fed7aa)" : "linear-gradient(180deg, #fff, #e2e8f0)",
                            border: isSelected ? "2px solid rgba(251,146,60,0.9)" : "1px solid rgba(15,23,42,0.15)",
                            color: "#0f172a",
                            fontWeight: 900,
                            cursor: "pointer",
                            transition: "transform 0.08s ease",
                            transform: isActive ? "translateY(2px)" : "translateY(0)",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "flex-end",
                            alignItems: "center",
                            paddingBottom: "8px",
                          }}
                        >
                          <span style={{ fontSize: "0.74rem", opacity: 0.8 }}>{note.label}</span>
                          <span style={{ fontSize: "0.66rem", opacity: 0.65 }}>{note.key}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div style={{ display: "grid", gap: "12px" }}>
                  <article style={{ borderRadius: "18px", padding: "14px", border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.04)" }}>
                    <p style={{ color: "#7dd3fc", letterSpacing: "0.12rem", fontSize: "0.72rem", marginBottom: "6px" }}>PASO ACTUAL</p>
                    <h3 style={{ marginTop: 0, marginBottom: "6px" }}>{currentStep + 1} / {currentLevel.pattern.length}</h3>
                    <p style={{ margin: 0, color: "#d8e9ff" }}>
                      Ahora toca: <strong>{currentLevel.pattern[currentStep].action === "play" ? "TOCAR" : "SILENCIO"}</strong> con <strong>{currentLevel.pattern[currentStep].duration}</strong>.
                    </p>
                  </article>

                  <article style={{ borderRadius: "18px", padding: "14px", border: "1px solid rgba(34,197,94,0.3)", background: "rgba(21,128,61,0.12)" }}>
                    <p style={{ color: "#86efac", letterSpacing: "0.12rem", fontSize: "0.72rem", marginBottom: "6px" }}>PUNTUACION MUSICAL</p>
                    <p style={{ margin: "0 0 6px", fontWeight: 900 }}>Combo: {combo}</p>
                    <p style={{ margin: 0, color: "#dcfce7" }}>Nivel: {currentLevel.id}/{RHYTHM_LEVELS.length}</p>
                  </article>

                  <article style={{ borderRadius: "18px", padding: "14px", border: "1px solid rgba(251,191,36,0.3)", background: "rgba(120,53,15,0.18)" }}>
                    <p style={{ color: "#fde68a", letterSpacing: "0.12rem", fontSize: "0.72rem", marginBottom: "6px" }}>MENSAJE DEL DIRECTOR</p>
                    <p style={{ margin: 0, color: "#fef3c7", lineHeight: 1.55 }}>{status}</p>
                  </article>

                  <button
                    onClick={() => resetLevel(1)}
                    style={{ borderRadius: "16px", padding: "12px", border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.06)", color: "#fff", fontWeight: 900, cursor: "pointer" }}
                  >
                    Reiniciar desde nivel 1
                  </button>
                </div>
              </div>

              <section style={{ marginTop: "16px", borderRadius: "22px", padding: "14px", border: "1px solid rgba(56,189,248,0.35)", background: "rgba(15,23,42,0.62)" }}>
                <p style={{ color: "#7dd3fc", letterSpacing: "0.14rem", fontSize: "0.72rem", marginBottom: "8px" }}>RETO CANCION // PENTAGRAMA GUIADO</p>
                <h3 style={{ marginTop: 0, marginBottom: "6px" }}>{SONG_CHALLENGE.title}</h3>
                <p style={{ margin: "0 0 10px", color: "#dbeafe", lineHeight: 1.55 }}>
                  {SONG_CHALLENGE.source}. Observa el video, luego toca la secuencia en las teclas del organo. Cada nota tiene su figura para practicar tiempo y altura.
                </p>

                <div style={{ borderRadius: "16px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.12)", marginBottom: "12px", background: "rgba(2,6,23,0.76)" }}>
                  <iframe
                    src={SONG_CHALLENGE.youtubeEmbedUrl}
                    title="Cancion de practica"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                    style={{ width: "100%", aspectRatio: "16 / 9", border: "none", display: "block" }}
                  />
                </div>

                <div style={{ borderRadius: "16px", padding: "10px", border: "1px solid rgba(255,255,255,0.12)", background: "rgba(2,6,23,0.75)" }}>
                  <MelodyStaff steps={SONG_CHALLENGE.steps} currentIndex={songStep} />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: "6px", marginTop: "12px" }}>
                  {ORGAN_NOTES.map((note) => {
                    const activeTarget = SONG_CHALLENGE.steps[songStep]?.noteKey === note.key;
                    return (
                      <button
                        key={`song-${note.key}`}
                        type="button"
                        onClick={() => handleSongNoteInput(note)}
                        style={{
                          borderRadius: "12px",
                          padding: "10px 6px",
                          border: activeTarget ? "2px solid rgba(253,230,138,0.95)" : "1px solid rgba(255,255,255,0.15)",
                          background: activeTarget ? "rgba(253,230,138,0.16)" : "rgba(255,255,255,0.06)",
                          color: "#f8fafc",
                          fontWeight: 900,
                          cursor: "pointer",
                        }}
                      >
                        <div style={{ fontSize: "0.86rem" }}>{note.label}</div>
                        <div style={{ fontSize: "0.68rem", opacity: 0.75 }}>{note.key}</div>
                      </button>
                    );
                  })}
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center", marginTop: "12px" }}>
                  <p style={{ margin: 0, color: "#bae6fd", fontWeight: 800 }}>Paso: {songStep + 1}/{SONG_CHALLENGE.steps.length}</p>
                  <p style={{ margin: 0, color: "#a7f3d0", fontWeight: 800 }}>Combo melodia: {songCombo}</p>
                  <button
                    type="button"
                    onClick={resetSongChallenge}
                    style={{ borderRadius: "10px", padding: "8px 12px", border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.06)", color: "#fff", fontWeight: 800, cursor: "pointer" }}
                  >
                    Reiniciar melodia
                  </button>
                </div>

                <p style={{ margin: "10px 0 0", color: "#e0f2fe", lineHeight: 1.55 }}>{songStatus}</p>
              </section>
            </section>
          </div>
        )}

        {tab === "instrumentos" && (
          <section style={{ marginTop: "18px", display: "grid", gap: "18px" }}>
            <section style={{ borderRadius: "24px", padding: "18px", background: "rgba(8, 15, 28, 0.88)", border: "1px solid rgba(255,255,255,0.12)" }}>
              <p style={{ color: "#7dd3fc", letterSpacing: "0.16rem", fontSize: "0.72rem", marginBottom: "8px" }}>ENCICLOPEDIA // FAMILIAS</p>
              <h2 style={{ marginTop: 0 }}>Instrumentos por familias</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "12px", marginTop: "12px" }}>
                {INSTRUMENT_FAMILIES.map((family) => (
                  <article key={family.title} style={{ borderRadius: "18px", padding: "16px", border: `1px solid ${family.color}55`, background: "rgba(255,255,255,0.04)" }}>
                    <p style={{ color: family.color, letterSpacing: "0.12rem", fontSize: "0.72rem", fontWeight: 900 }}>{family.title.toUpperCase()}</p>
                    <p style={{ color: "#d8e9ff", lineHeight: 1.55 }}>{family.description}</p>
                    <p style={{ marginBottom: "6px", fontWeight: 900 }}>Ejemplos:</p>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      {family.examples.map((example) => (
                        <span key={example} style={{ borderRadius: "999px", padding: "6px 10px", background: `${family.color}22`, border: `1px solid ${family.color}44`, fontSize: "0.85rem" }}>{example}</span>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section style={{ borderRadius: "24px", padding: "18px", background: "rgba(8, 15, 28, 0.88)", border: "1px solid rgba(255,255,255,0.12)" }}>
              <p style={{ color: "#fbbf24", letterSpacing: "0.16rem", fontSize: "0.72rem", marginBottom: "8px" }}>ENCICLOPEDIA // CULTURAS</p>
              <h2 style={{ marginTop: 0 }}>Musicas del mundo</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px", marginTop: "12px" }}>
                {CULTURE_CARDS.map((card) => (
                  <article key={card.title} style={{ borderRadius: "18px", padding: "16px", border: "1px solid rgba(251,191,36,0.3)", background: "rgba(120,53,15,0.16)" }}>
                    <h3 style={{ marginTop: 0 }}>{card.title}</h3>
                    <p style={{ color: "#fef3c7", lineHeight: 1.55 }}>{card.description}</p>
                    <p style={{ marginBottom: "6px", fontWeight: 900 }}>Instrumentos:</p>
                    <ul style={{ margin: 0, paddingLeft: "18px", color: "#fde68a", lineHeight: 1.6 }}>
                      {card.instruments.map((instrument) => (
                        <li key={instrument}>{instrument}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </section>
          </section>
        )}

        {tab === "musicoterapia" && (
          <section style={{ marginTop: "18px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "18px" }}>
            <article style={{ borderRadius: "24px", padding: "18px", background: "rgba(8, 15, 28, 0.88)", border: "1px solid rgba(255,255,255,0.12)" }}>
              <p style={{ color: "#86efac", letterSpacing: "0.16rem", fontSize: "0.72rem", marginBottom: "8px" }}>BIENESTAR SONORO // INTRODUCCION</p>
              <h2 style={{ marginTop: 0 }}>Que es la musicoterapia</h2>
              <p style={{ color: "#d8e9ff", lineHeight: 1.65 }}>
                La musicoterapia no es solo escuchar canciones. Es usar la musica con un objetivo: calmar, acompanar, concentrarse, expresarse o mejorar la coordinacion.
              </p>

              <div style={{ display: "grid", gap: "12px", marginTop: "14px" }}>
                {MUSICOTHERAPY_POINTS.map((point, index) => (
                  <article key={point} style={{ borderRadius: "18px", padding: "14px", border: "1px solid rgba(34,197,94,0.28)", background: "rgba(21,128,61,0.12)" }}>
                    <p style={{ color: "#86efac", letterSpacing: "0.12rem", fontSize: "0.72rem", fontWeight: 900, marginBottom: "6px" }}>IDEA {index + 1}</p>
                    <p style={{ margin: 0, color: "#dcfce7", lineHeight: 1.6 }}>{point}</p>
                  </article>
                ))}
              </div>
            </article>

            <aside style={{ borderRadius: "24px", padding: "18px", background: "rgba(8, 15, 28, 0.88)", border: "1px solid rgba(255,255,255,0.12)" }}>
              <p style={{ color: "#7dd3fc", letterSpacing: "0.16rem", fontSize: "0.72rem", marginBottom: "8px" }}>PRACTICAS SUAVES</p>
              <h3 style={{ marginTop: 0 }}>Mini ideas para clase</h3>
              <ul style={{ margin: 0, paddingLeft: "18px", color: "#d8e9ff", lineHeight: 1.7 }}>
                <li>Respirar en 4 pulsos mientras suena una melodia tranquila.</li>
                <li>Marcar un pulso suave con palmas para concentrarse.</li>
                <li>Nombrar una emocion y elegir un sonido que la represente.</li>
                <li>Crear un final relajante para cerrar la clase.</li>
              </ul>
            </aside>
          </section>
        )}

        {tab === "prueba" && (
          <section style={{ marginTop: "18px", borderRadius: "24px", padding: "18px", background: "rgba(8, 15, 28, 0.88)", border: "1px solid rgba(255,255,255,0.12)", position: "relative", overflow: "hidden" }}>
            <ResultConfetti tone={burstTone} burstKey={burstKey + 1000} />
            <p style={{ color: "#f472b6", letterSpacing: "0.16rem", fontSize: "0.72rem", marginBottom: "8px" }}>PRUEBA FINAL // RITMO Y TIEMPOS</p>
            <h2 style={{ marginTop: 0 }}>Mini test musical</h2>

            {!quizDone ? (
              <>
                <p style={{ color: "#d8e9ff", lineHeight: 1.6 }}>
                  Pregunta {quizIndex + 1} de {QUIZ.length}: <strong>{QUIZ[quizIndex].question}</strong>
                </p>

                <div style={{ display: "grid", gap: "10px", maxWidth: "540px" }}>
                  {QUIZ[quizIndex].options.map((option) => (
                    <button
                      key={option}
                      onClick={() => answerQuiz(option)}
                      style={{ borderRadius: "14px", padding: "12px 14px", border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.06)", color: "#fff", fontWeight: 800, textAlign: "left", cursor: "pointer" }}
                    >
                      {option}
                    </button>
                  ))}
                </div>

                <p style={{ color: "#fbcfe8", marginTop: "10px" }}>{quizFeedback}</p>
              </>
            ) : (
              <>
                <p style={{ color: "#d8e9ff", lineHeight: 1.6 }}>
                  Resultado final: <strong>{quizScore}/{QUIZ.length}</strong>
                </p>
                <p style={{ color: quizScore >= 3 ? "#86efac" : "#fca5a5" }}>
                  {quizScore >= 3
                    ? "Excelente. Has superado la prueba y has ganado XP y monedas."
                    : "Buen intento. Revisa las figuras y vuelve a probar."}
                </p>
                <button
                  onClick={resetQuiz}
                  style={{ borderRadius: "14px", padding: "12px 14px", border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.06)", color: "#fff", fontWeight: 800, cursor: "pointer" }}
                >
                  Repetir prueba
                </button>
              </>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
