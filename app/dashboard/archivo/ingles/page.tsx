"use client";

import React, { useEffect, useState } from "react";
import ResultConfetti from "@/components/ResultConfetti";
import { useGame } from "@/app/context/GameContext";

type Tier = "A1" | "A2" | "B1";
type Module = "vocab" | "writing" | "speaking" | "listening";

type VocabCard = {
  english: string;
  spanish: string;
  distractors: string[];
  sentence: string;
  phonetic: string;
};

type WritingCard = { prompt: string; answer: string[]; hint: string };
type ListeningCard = { audioText: string; answer: string; options: string[] };

const MISSION_ROUNDS = 12;

const VOCABULARY: Record<Tier, VocabCard[]> = {
  A1: [
    { english: "teacher", spanish: "profesor", distractors: ["panadero", "doctor", "vecino", "conductor", "bombero"], sentence: "The teacher is kind.", phonetic: "TII-cher" },
    { english: "student", spanish: "estudiante", distractors: ["cuaderno", "aula", "colegio", "biblioteca", "maestro"], sentence: "The student is ready.", phonetic: "STIU-dent" },
    { english: "book", spanish: "libro", distractors: ["mesa", "ventana", "mochila", "silla", "lápiz"], sentence: "This is my book.", phonetic: "BUK" },
    { english: "window", spanish: "ventana", distractors: ["puerta", "techo", "suelo", "pared", "cama"], sentence: "Open the window.", phonetic: "UIN-dou" },
    { english: "water", spanish: "agua", distractors: ["fuego", "aire", "zumo", "nieve", "humo"], sentence: "Drink water every day.", phonetic: "UO-ter" },
    { english: "break", spanish: "recreo", distractors: ["desayuno", "clase", "deberes", "amigo", "patio"], sentence: "It is break time.", phonetic: "BREIK" },
    { english: "apple", spanish: "manzana", distractors: ["pera", "uva", "naranja", "zanahoria", "tomate"], sentence: "The apple is red.", phonetic: "A-pol" },
    { english: "dog", spanish: "perro", distractors: ["gato", "caballo", "conejo", "pato", "pez"], sentence: "The dog is happy.", phonetic: "DOG" },
    { english: "happy", spanish: "feliz", distractors: ["triste", "cansado", "alto", "enojado", "lento"], sentence: "I am happy today.", phonetic: "JA-pi" },
    { english: "run", spanish: "correr", distractors: ["saltar", "leer", "dibujar", "comer", "andar"], sentence: "I can run fast.", phonetic: "RAN" },
    { english: "write", spanish: "escribir", distractors: ["leer", "escuchar", "hablar", "contar", "copiar"], sentence: "Write your name.", phonetic: "RAIT" },
    { english: "friend", spanish: "amigo", distractors: ["familia", "hermano", "abuelo", "vecino", "primo"], sentence: "My friend can jump.", phonetic: "FREND" },
    { english: "school", spanish: "colegio", distractors: ["mercado", "hospital", "parque", "teatro", "museo"], sentence: "I go to school.", phonetic: "SKUUL" },
    { english: "chair", spanish: "silla", distractors: ["mesa", "cama", "puerta", "estante", "lámpara"], sentence: "Sit on the chair.", phonetic: "CHEAR" },
    { english: "house", spanish: "casa", distractors: ["calle", "clase", "plaza", "tienda", "puente"], sentence: "This is my house.", phonetic: "JAUS" },
  ],
  A2: [
    { english: "library", spanish: "biblioteca", distractors: ["cafetería", "oficina", "cocina", "gimnasio", "pasillo"], sentence: "The library is quiet.", phonetic: "LAI-bra-ri" },
    { english: "homework", spanish: "deberes", distractors: ["uniforme", "mochila", "recreo", "cuaderno", "regla"], sentence: "My homework is ready.", phonetic: "JOUM-uork" },
    { english: "always", spanish: "siempre", distractors: ["nunca", "a veces", "mañana", "ayer", "despacio"], sentence: "She always helps me.", phonetic: "OL-ueis" },
    { english: "sometimes", spanish: "a veces", distractors: ["siempre", "nunca", "rápido", "tarde", "pronto"], sentence: "We sometimes play chess.", phonetic: "SAM-taims" },
    { english: "weather", spanish: "tiempo", distractors: ["estación", "nube", "viento", "lluvia", "clima"], sentence: "The weather is cold.", phonetic: "UE-der" },
    { english: "cloudy", spanish: "nublado", distractors: ["soleado", "lluvioso", "frío", "nevado", "caluroso"], sentence: "It is cloudy today.", phonetic: "CLAU-di" },
    { english: "market", spanish: "mercado", distractors: ["puerto", "castillo", "barrio", "museo", "casa"], sentence: "We go to the market.", phonetic: "MAR-ket" },
    { english: "street", spanish: "calle", distractors: ["plaza", "esquina", "avenida", "puerta", "camino"], sentence: "The street is long.", phonetic: "STRIIT" },
    { english: "kitchen", spanish: "cocina", distractors: ["baño", "comedor", "salón", "garaje", "jardín"], sentence: "The kitchen smells good.", phonetic: "KI-chen" },
    { english: "question", spanish: "pregunta", distractors: ["respuesta", "palabra", "clase", "historia", "regla"], sentence: "I have one question.", phonetic: "KUES-chon" },
    { english: "shirt", spanish: "camisa", distractors: ["pantalón", "falda", "chaqueta", "zapato", "sombrero"], sentence: "The shirt is blue.", phonetic: "SHERT" },
    { english: "careful", spanish: "cuidadoso", distractors: ["valiente", "rápido", "alegre", "fuerte", "listo"], sentence: "Be careful with the glass.", phonetic: "KEAR-ful" },
  ],
  B1: [
    { english: "scientist", spanish: "científica", distractors: ["astronauta", "doctor", "maestra", "policía", "artista"], sentence: "Sara is a scientist.", phonetic: "SAI-en-tist" },
    { english: "discover", spanish: "descubrir", distractors: ["viajar", "enseñar", "ordenar", "preguntar", "proteger"], sentence: "We discover new ideas.", phonetic: "DIS-ka-ver" },
    { english: "healthy", spanish: "saludable", distractors: ["enfermo", "vacío", "cansado", "fuerte", "limpio"], sentence: "Fruit is healthy.", phonetic: "JEL-zi" },
    { english: "usually", spanish: "normalmente", distractors: ["a veces", "nunca", "siempre", "tarde", "pronto"], sentence: "I usually walk home.", phonetic: "IU-shu-a-li" },
    { english: "important", spanish: "importante", distractors: ["difícil", "rápido", "grande", "lento", "interesante"], sentence: "Water is important.", phonetic: "IM-por-tant" },
    { english: "friendly", spanish: "amable", distractors: ["ruidoso", "cansado", "vacío", "triste", "serio"], sentence: "The new student is friendly.", phonetic: "FREND-li" },
    { english: "future", spanish: "futuro", distractors: ["pasado", "presente", "mañana", "ayer", "hoy"], sentence: "We think about the future.", phonetic: "FIU-cher" },
    { english: "teamwork", spanish: "trabajo en equipo", distractors: ["amistad", "recreo", "rutina", "lectura", "juego"], sentence: "Teamwork solves problems.", phonetic: "TIIM-uork" },
    { english: "carefully", spanish: "con cuidado", distractors: ["deprisa", "fácilmente", "lentamente", "a veces", "todavía"], sentence: "Read the map carefully.", phonetic: "KEAR-fu-li" },
    { english: "museum", spanish: "museo", distractors: ["teatro", "mercado", "acuario", "biblioteca", "colegio"], sentence: "We visited the museum.", phonetic: "MIU-zi-am" },
  ],
};

const WRITING_CARDS: Record<Tier, WritingCard[]> = {
  A1: [
    { prompt: "Escribe en inglés: Yo estoy feliz hoy.", answer: ["i am happy today"], hint: "Empieza con I am..." },
    { prompt: "Escribe en inglés: Este es mi libro.", answer: ["this is my book"], hint: "Usa this is..." },
    { prompt: "Escribe en inglés: Mi amigo corre rápido.", answer: ["my friend runs fast", "my friend can run fast"], hint: "My friend..." },
  ],
  A2: [
    { prompt: "Escribe en inglés: Siempre hago mis deberes.", answer: ["i always do my homework"], hint: "I always..." },
    { prompt: "Escribe en inglés: La biblioteca es silenciosa.", answer: ["the library is quiet"], hint: "The library is..." },
    { prompt: "Escribe en inglés: A veces llueve en mi ciudad.", answer: ["it sometimes rains in my city"], hint: "It sometimes..." },
  ],
  B1: [
    { prompt: "Escribe en inglés: Practicar me ayuda a mejorar.", answer: ["practising helps me improve", "practicing helps me improve"], hint: "...helps me improve" },
    { prompt: "Escribe en inglés: El trabajo en equipo es importante.", answer: ["teamwork is important"], hint: "Teamwork is..." },
    { prompt: "Escribe en inglés: Normalmente voy andando al colegio.", answer: ["i usually walk to school"], hint: "I usually..." },
  ],
};

const LISTENING_CARDS: Record<Tier, ListeningCard[]> = {
  A1: [
    { audioText: "This is my house", answer: "Esta es mi casa", options: ["Esta es mi casa", "Ese es mi perro", "Esta es mi escuela", "Ese es mi libro"] },
    { audioText: "I can read", answer: "Yo puedo leer", options: ["Yo puedo leer", "Yo puedo escribir", "Yo puedo saltar", "Yo puedo correr"] },
  ],
  A2: [
    { audioText: "The weather is rainy today", answer: "Hoy hace tiempo lluvioso", options: ["Hoy hace sol", "Hoy hace tiempo lluvioso", "Hoy hace viento", "Hoy hace calor"] },
    { audioText: "My family eats breakfast at home", answer: "Mi familia desayuna en casa", options: ["Mi familia cena en casa", "Mi familia desayuna en casa", "Mi familia estudia en clase", "Mi familia juega en el parque"] },
  ],
  B1: [
    { audioText: "Practice helps you improve every day", answer: "Practicar te ayuda a mejorar cada día", options: ["Practicar te ayuda a mejorar cada día", "Viajar te ayuda a dormir mejor", "Leer te ayuda a saltar más", "Escuchar te ayuda a cocinar"] },
    { audioText: "Teamwork is important in science class", answer: "El trabajo en equipo es importante en clase de ciencias", options: ["La amistad es importante en el patio", "El trabajo en equipo es importante en clase de ciencias", "El silencio es importante en el comedor", "La pintura es importante en la mochila"] },
  ],
};

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-GB";
  utterance.rate = 0.9;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

export default function InglesPage() {
  const { addCoins, addXp } = useGame();
  const [tier, setTier] = useState<Tier>("A1");
  const [module, setModule] = useState<Module>("vocab");
  const [round, setRound] = useState(0);
  const [timeLeft, setTimeLeft] = useState(16);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const [burstTone, setBurstTone] = useState<"success" | "error">("success");
  const [statusText, setStatusText] = useState("Ready for mission.");
  const [writingAnswer, setWritingAnswer] = useState("");
  const [speechTranscript, setSpeechTranscript] = useState("");
  const [options, setOptions] = useState<string[]>([]);

  const currentVocab = VOCABULARY[tier][round % VOCABULARY[tier].length];
  const currentWriting = WRITING_CARDS[tier][round % WRITING_CARDS[tier].length];
  const currentListening = LISTENING_CARDS[tier][round % LISTENING_CARDS[tier].length];

  useEffect(() => {
    // Keep SSR and first client render deterministic; randomize after mount.
    const baseOptions = [currentVocab.spanish, ...currentVocab.distractors.slice(0, 5)];
    const shuffled = [...baseOptions];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setOptions(shuffled);
  }, [currentVocab]);

  useEffect(() => {
    const baseTime = tier === "A1" ? 16 : tier === "A2" ? 14 : 12;
    setTimeLeft(baseTime);
  }, [tier, round, module]);

  useEffect(() => {
    if (module !== "vocab") return;
    if (timeLeft <= 0) {
      setStatusText("Tiempo fuera. Pasamos a la siguiente palabra.");
      setStreak(0);
      setBurstTone("error");
      setBurstKey((value) => value + 1);
      setRound((value) => value + 1);
      return;
    }
    const timer = window.setTimeout(() => setTimeLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [module, timeLeft]);

  const triggerBurst = (tone: "success" | "error") => {
    setBurstTone(tone);
    setBurstKey((value) => value + 1);
  };

  const handleVocabAnswer = (answer: string) => {
    if (answer === currentVocab.spanish) {
      const bonus = streak >= 2 ? 4 : 0;
      setStreak((value) => value + 1);
      setScore((value) => value + 10 + bonus);
      addCoins(2 + bonus);
      addXp(8 + bonus);
      setStatusText(`Correcto. ${currentVocab.english} se pronuncia ${currentVocab.phonetic}.`);
      triggerBurst("success");
    } else {
      setStreak(0);
      setStatusText(`Fallo. Respuesta correcta: ${currentVocab.spanish}.`);
      triggerBurst("error");
    }
    setRound((value) => value + 1);
  };

  const handleWriting = () => {
    const user = normalize(writingAnswer);
    const valid = currentWriting.answer.some((item) => normalize(item) === user);
    if (valid) {
      setStatusText("Writing correcto. Katia confirma el informe.");
      addXp(12);
      addCoins(3);
      triggerBurst("success");
      setWritingAnswer("");
      setRound((value) => value + 1);
    } else {
      setStatusText(`Revisa la estructura. Pista: ${currentWriting.hint}`);
      triggerBurst("error");
    }
  };

  const handleListening = (option: string) => {
    if (option === currentListening.answer) {
      setStatusText("Listening completado con éxito.");
      addXp(10);
      addCoins(2);
      triggerBurst("success");
      setRound((value) => value + 1);
    } else {
      setStatusText("No coincide. Escucha otra vez y vuelve a probar.");
      triggerBurst("error");
    }
  };

  const startSpeechCheck = () => {
    if (typeof window === "undefined") return;
    const SpeechRecognitionCtor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      setStatusText("Tu navegador no permite reconocimiento de voz aquí.");
      triggerBurst("error");
      return;
    }

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? "";
      setSpeechTranscript(transcript);
      const ok = normalize(transcript) === normalize(currentVocab.sentence);

      if (ok) {
        setStatusText("Pronunciación validada: OK.");
        addXp(10);
        addCoins(3);
        triggerBurst("success");
      } else {
        setStatusText(`Casi. Dijiste: \"${transcript}\".`);
        triggerBurst("error");
      }
    };

    recognition.onerror = () => {
      setStatusText("No se pudo capturar tu voz. Inténtalo otra vez.");
      triggerBurst("error");
    };

    recognition.start();
  };

  return (
    <main style={{ minHeight: "100vh", background: "radial-gradient(circle at top, rgba(122, 11, 32, 0.22), transparent 34%), linear-gradient(180deg, #090611 0%, #101524 46%, #05070d 100%)", color: "#f8fbff", padding: "24px" }}>
      <div style={{ maxWidth: "1180px", margin: "0 auto" }}>
        <section style={{ position: "relative", overflow: "hidden", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "24px", padding: "24px", background: "rgba(8, 15, 28, 0.82)", boxShadow: "0 0 40px rgba(224, 36, 94, 0.16)" }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(transparent 50%, rgba(255,255,255,0.03) 50%)", backgroundSize: "100% 4px", opacity: 0.18, pointerEvents: "none" }} />
          <p style={{ color: "#6ee7f9", letterSpacing: "0.28rem", fontSize: "0.72rem", marginBottom: "10px" }}>ARCHIVO DE CAMPO // INGLÉS OPERATIVO</p>
          <h1 style={{ fontSize: "clamp(2rem, 4vw, 3.2rem)", lineHeight: 1.05, margin: 0, textTransform: "uppercase" }}>Módulo Especial Inglés A1-B1</h1>
          <p style={{ color: "#d8e9ff", lineHeight: 1.6, maxWidth: "820px" }}>
            Entrena vocabulario, writing, speaking y listening. Incluye feedback instantáneo, pronuncia con "boca IA" y revisión de voz para cuarto de primaria.
          </p>
          <div style={{ marginTop: "16px", borderRadius: "16px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.12)", maxWidth: "820px" }}>
            <iframe
              title="English mystery mission"
              src="https://www.youtube.com/embed/guvtJDi8t-U"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              style={{ width: "100%", aspectRatio: "16 / 9", border: "none", display: "block" }}
            />
          </div>
        </section>

        <section style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: "20px", marginTop: "20px" }}>
          <aside style={{ borderRadius: "22px", padding: "18px", background: "rgba(6, 12, 24, 0.86)", border: "1px solid rgba(255,255,255,0.12)" }}>
            <p style={{ margin: 0, color: "#9ed8ff", letterSpacing: "0.16rem", fontSize: "0.75rem" }}>NIVELES</p>
            <div style={{ display: "grid", gap: "10px", marginTop: "12px" }}>
              {(["A1", "A2", "B1"] as Tier[]).map((value) => (
                <button key={value} onClick={() => { setTier(value); setRound(0); }} style={{ borderRadius: "16px", padding: "12px", border: value === tier ? "1px solid #22d3ee" : "1px solid rgba(255,255,255,0.14)", background: value === tier ? "rgba(34,211,238,0.14)" : "rgba(255,255,255,0.04)", color: "#fff", fontWeight: 800, cursor: "pointer" }}>{value}</button>
              ))}
            </div>
            <p style={{ margin: "18px 0 0", color: "#9ed8ff", letterSpacing: "0.16rem", fontSize: "0.75rem" }}>MISIONES</p>
            <div style={{ display: "grid", gap: "10px", marginTop: "12px" }}>
              {([ ["vocab", "Vocabulario"], ["writing", "Writing"], ["speaking", "Speaking + voz"], ["listening", "Listening"], ] as [Module, string][]).map(([value, label]) => (
                <button key={value} onClick={() => setModule(value)} style={{ borderRadius: "16px", padding: "12px", border: value === module ? "1px solid #f97316" : "1px solid rgba(255,255,255,0.14)", background: value === module ? "rgba(249,115,22,0.14)" : "rgba(255,255,255,0.04)", color: "#fff", fontWeight: 800, cursor: "pointer", textAlign: "left" }}>{label}</button>
              ))}
            </div>
          </aside>

          <section style={{ position: "relative", overflow: "hidden", borderRadius: "24px", padding: "22px", background: "rgba(10, 17, 31, 0.88)", border: "1px solid rgba(255,255,255,0.12)", minHeight: "620px" }}>
            <ResultConfetti tone={burstTone} burstKey={burstKey} />

            {module === "vocab" && (
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                  <div>
                    <p style={{ color: "#8be9fd", letterSpacing: "0.18rem", fontSize: "0.75rem", marginBottom: "6px" }}>DOSSIER VOCABULARIO // MISIÓN</p>
                    <h2 style={{ margin: 0, fontSize: "2rem" }}>{currentVocab.english}</h2>
                    <p style={{ color: "#c8dbf4", marginBottom: "4px" }}>{currentVocab.sentence}</p>
                    <p style={{ color: "#a5d8ff", margin: 0 }}>Pronunciación guía: {currentVocab.phonetic}</p>
                  </div>
                  <div style={{ minWidth: "220px" }}>
                    <p style={{ margin: 0, color: "#ffd58e", fontWeight: 800 }}>Tiempo: {timeLeft}s · Ronda {(round % MISSION_ROUNDS) + 1}/{MISSION_ROUNDS}</p>
                    <div style={{ height: "10px", borderRadius: "999px", background: "rgba(255,255,255,0.08)", overflow: "hidden", marginTop: "8px" }}>
                      <span style={{ display: "block", height: "100%", width: `${(timeLeft / (tier === "A1" ? 16 : tier === "A2" ? 14 : 12)) * 100}%`, background: "linear-gradient(90deg, #22d3ee, #f97316)" }} />
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "10px", marginTop: "12px", flexWrap: "wrap" }}>
                  <button onClick={() => speak(currentVocab.english)} style={{ borderRadius: "999px", padding: "10px 14px", border: "none", background: "linear-gradient(90deg, #22d3ee, #0284c7)", color: "#fff", fontWeight: 900, cursor: "pointer" }}>👄 Boca IA: palabra</button>
                  <button onClick={() => speak(currentVocab.sentence)} style={{ borderRadius: "999px", padding: "10px 14px", border: "none", background: "linear-gradient(90deg, #a855f7, #ec4899)", color: "#fff", fontWeight: 900, cursor: "pointer" }}>👄 Boca IA: frase</button>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "12px", marginTop: "18px" }}>
                  {options.map((option) => (
                    <button key={option} onClick={() => handleVocabAnswer(option)} style={{ padding: "16px", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.14)", background: "linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.04))", color: "#fff", fontWeight: 800, textAlign: "left", cursor: "pointer" }}>{option}</button>
                  ))}
                </div>
              </div>
            )}

            {module === "writing" && (
              <div>
                <p style={{ color: "#8be9fd", letterSpacing: "0.18rem", fontSize: "0.75rem", marginBottom: "6px" }}>WRITING // INFORME GUIADO</p>
                <h2 style={{ margin: 0, fontSize: "1.9rem" }}>{currentWriting.prompt}</h2>
                <p style={{ color: "#c8dbf4" }}>Pista: {currentWriting.hint}</p>
                <textarea value={writingAnswer} onChange={(event) => setWritingAnswer(event.target.value)} placeholder="Write here..." style={{ width: "100%", minHeight: "170px", borderRadius: "20px", marginTop: "16px", padding: "16px", background: "rgba(0,0,0,0.35)", color: "#fff", border: "1px solid rgba(255,255,255,0.14)", resize: "vertical" }} />
                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "14px" }}>
                  <button onClick={handleWriting} style={{ borderRadius: "999px", padding: "12px 18px", background: "linear-gradient(90deg, #22c55e, #16a34a)", color: "#fff", border: "none", fontWeight: 900, cursor: "pointer" }}>Validar writing</button>
                  <button onClick={() => setWritingAnswer("")} style={{ borderRadius: "999px", padding: "12px 18px", background: "rgba(255,255,255,0.08)", color: "#fff", border: "1px solid rgba(255,255,255,0.14)", fontWeight: 900, cursor: "pointer" }}>Limpiar</button>
                </div>
              </div>
            )}

            {module === "speaking" && (
              <div>
                <p style={{ color: "#8be9fd", letterSpacing: "0.18rem", fontSize: "0.75rem", marginBottom: "6px" }}>SPEAKING // COMPROBACIÓN DE VOZ</p>
                <h2 style={{ margin: 0, fontSize: "1.9rem" }}>{currentVocab.sentence}</h2>
                <p style={{ color: "#c8dbf4" }}>Escucha, repite exactamente y pulsa grabar. Si coincide, te da OK automático.</p>
                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "16px" }}>
                  <button onClick={() => speak(currentVocab.sentence)} style={{ borderRadius: "999px", padding: "12px 18px", background: "linear-gradient(90deg, #22d3ee, #0284c7)", color: "#fff", border: "none", fontWeight: 900, cursor: "pointer" }}>👄 Boca IA pronuncia</button>
                  <button onClick={startSpeechCheck} style={{ borderRadius: "999px", padding: "12px 18px", background: "linear-gradient(90deg, #f97316, #ea580c)", color: "#fff", border: "none", fontWeight: 900, cursor: "pointer" }}>🎤 Grabar y validar</button>
                  <button onClick={() => setRound((value) => value + 1)} style={{ borderRadius: "999px", padding: "12px 18px", background: "rgba(255,255,255,0.08)", color: "#fff", border: "1px solid rgba(255,255,255,0.14)", fontWeight: 900, cursor: "pointer" }}>Siguiente frase</button>
                </div>
                <div style={{ marginTop: "18px", borderRadius: "16px", padding: "12px", border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.04)", color: "#d8e9ff" }}>
                  Última captura de voz: {speechTranscript || "(sin captura aún)"}
                </div>
              </div>
            )}

            {module === "listening" && (
              <div>
                <p style={{ color: "#8be9fd", letterSpacing: "0.18rem", fontSize: "0.75rem", marginBottom: "6px" }}>LISTENING // ELIGE LA TRADUCCIÓN</p>
                <h2 style={{ margin: 0, fontSize: "1.9rem" }}>Escucha y responde</h2>
                <div style={{ display: "flex", gap: "12px", marginTop: "14px", flexWrap: "wrap" }}>
                  <button onClick={() => speak(currentListening.audioText)} style={{ borderRadius: "999px", padding: "12px 18px", background: "linear-gradient(90deg, #a855f7, #ec4899)", color: "#fff", border: "none", fontWeight: 900, cursor: "pointer" }}>Escuchar audio</button>
                  <div style={{ padding: "12px 16px", borderRadius: "999px", border: "1px solid rgba(255,255,255,0.14)", color: "#fff" }}>Nivel {tier}</div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px", marginTop: "18px" }}>
                  {currentListening.options.map((option) => (
                    <button key={option} onClick={() => handleListening(option)} style={{ padding: "16px", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.05)", color: "#fff", fontWeight: 800, textAlign: "left", cursor: "pointer" }}>{option}</button>
                  ))}
                </div>
              </div>
            )}

            <div style={{ marginTop: "18px", borderRadius: "16px", padding: "12px", border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.04)", color: burstTone === "success" ? "#a7f3d0" : "#fecaca", fontWeight: 700 }}>
              {statusText}
            </div>
          </section>
        </section>
      </div>
    </main>
  );
}
