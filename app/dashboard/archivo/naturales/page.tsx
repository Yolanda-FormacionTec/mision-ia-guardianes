"use client";

import React, { useMemo, useState } from "react";
import ResultConfetti from "@/components/ResultConfetti";
import { useGame } from "@/app/context/GameContext";

type OrganId = "brain" | "lungs" | "heart" | "stomach" | "liver" | "intestines";

const ORGANS = [
  { id: "brain", label: "Cerebro", emoji: "🧠", system: "Sistema nervioso", clue: "Controla pensamientos, memoria y movimientos.", top: "10%", left: "50%" },
  { id: "lungs", label: "Pulmones", emoji: "🫁", system: "Aparato respiratorio", clue: "Toman oxígeno y expulsan dióxido de carbono.", top: "28%", left: "50%" },
  { id: "heart", label: "Corazón", emoji: "❤️", system: "Aparato circulatorio", clue: "Bombea sangre a todo el cuerpo.", top: "37%", left: "48%" },
  { id: "liver", label: "Hígado", emoji: "🟤", system: "Aparato digestivo", clue: "Ayuda a limpiar sustancias y fabricar bilis.", top: "47%", left: "42%" },
  { id: "stomach", label: "Estómago", emoji: "🫙", system: "Aparato digestivo", clue: "Mezcla los alimentos para empezar la digestión.", top: "54%", left: "52%" },
  { id: "intestines", label: "Intestinos", emoji: "🌀", system: "Aparato digestivo", clue: "Absorben nutrientes y agua.", top: "70%", left: "50%" },
] as const;

const SYSTEM_CARDS = [
  { title: "Aparato respiratorio", color: "#38bdf8", points: ["Nariz, tráquea y pulmones.", "Nos ayuda a respirar.", "Lleva oxígeno a la sangre."] },
  { title: "Aparato circulatorio", color: "#f87171", points: ["Corazón, venas y arterias.", "Transporta sangre por el cuerpo.", "Reparte oxígeno y nutrientes."] },
  { title: "Aparato digestivo", color: "#fbbf24", points: ["Boca, estómago, hígado e intestinos.", "Transforma la comida en energía.", "Absorbe nutrientes importantes."] },
  { title: "Sistema nervioso", color: "#a78bfa", points: ["Cerebro, médula y nervios.", "Envía órdenes al cuerpo.", "Coordina sentidos y movimientos."] },
];

const DIGESTIVE_SEQUENCE = [
  "Boca",
  "Esófago",
  "Estómago",
  "Intestino delgado",
  "Intestino grueso",
] as const;

type ScienceConversionChallenge = {
  prompt: string;
  answer: number;
  unit: string;
};

function randomScienceConversion(): ScienceConversionChallenge {
  const items: ScienceConversionChallenge[] = [
    { prompt: "Convierte 4 litros a mililitros", answer: 4000, unit: "ml" },
    { prompt: "Convierte 850 mililitros a litros", answer: 0.85, unit: "L" },
    { prompt: "Convierte 6 decilitros a centilitros", answer: 60, unit: "cl" },
    { prompt: "Convierte 140 centilitros a decilitros", answer: 14, unit: "dl" },
    { prompt: "Convierte 3.2 kilos a gramos", answer: 3200, unit: "g" },
    { prompt: "Convierte 950 gramos a kilos", answer: 0.95, unit: "kg" },
  ];
  return items[Math.floor(Math.random() * items.length)];
}

export default function NaturalesPage() {
  const { addCoins, addXp } = useGame();
  const [placed, setPlaced] = useState<Partial<Record<OrganId, boolean>>>({});
  const [dragging, setDragging] = useState<OrganId | null>(null);
  const [feedback, setFeedback] = useState("Arrastra cada órgano a su lugar dentro del cuerpo.");
  const [showStudyCards, setShowStudyCards] = useState(false);
  const [digestiveOrder, setDigestiveOrder] = useState<string[]>([]);
  const [scienceConversion, setScienceConversion] = useState<ScienceConversionChallenge>(() => randomScienceConversion());
  const [scienceAnswer, setScienceAnswer] = useState("");
  const [scienceStreak, setScienceStreak] = useState(0);
  const [burstTone, setBurstTone] = useState<"success" | "error">("success");
  const [burstKey, setBurstKey] = useState(0);

  const remaining = useMemo(() => ORGANS.filter((organ) => !placed[organ.id]), [placed]);
  const digestiveStepsShuffled = useMemo(
    () => [...DIGESTIVE_SEQUENCE].sort(() => Math.random() - 0.5),
    []
  );

  const triggerBurst = (tone: "success" | "error") => {
    setBurstTone(tone);
    setBurstKey((value) => value + 1);
  };

  const toggleDigestiveStep = (step: string) => {
    setDigestiveOrder((current) => {
      if (current.includes(step)) {
        return current.filter((item) => item !== step);
      }
      return [...current, step];
    });
  };

  const checkDigestiveOrder = () => {
    if (digestiveOrder.length !== DIGESTIVE_SEQUENCE.length) {
      setFeedback("Completa todos los pasos de la digestión antes de validar.");
      triggerBurst("error");
      return;
    }

    const isCorrect = digestiveOrder.every((item, index) => item === DIGESTIVE_SEQUENCE[index]);

    if (isCorrect) {
      setFeedback("Secuencia digestiva perfecta. Tu informe biológico está listo.");
      addXp(15);
      addCoins(4);
      triggerBurst("success");
    } else {
      setFeedback("La secuencia no es correcta. Piensa por dónde viaja primero el alimento.");
      triggerBurst("error");
    }
  };

  const submitScienceConversion = () => {
    const user = parseFloat(scienceAnswer.replace(",", "."));
    if (Number.isNaN(user)) return;

    const ok = Math.abs(user - scienceConversion.answer) < 0.001;
    if (ok) {
      const next = scienceStreak + 1;
      setScienceStreak(next);
      setFeedback("Conversión correcta. El laboratorio de medidas está bajo control.");
      addXp(6 + Math.min(4, next));
      addCoins(1 + (next >= 3 ? 1 : 0));
      triggerBurst("success");
      setScienceConversion(randomScienceConversion());
      setScienceAnswer("");
      return;
    }

    setScienceStreak(0);
    setFeedback(`No es correcto. Valor esperado: ${scienceConversion.answer} ${scienceConversion.unit}.`);
    triggerBurst("error");
  };

  const handleDrop = (target: OrganId) => {
    if (!dragging) return;
    if (dragging === target) {
      if (!placed[target]) {
        setPlaced((value) => ({ ...value, [target]: true }));
        const organ = ORGANS.find((item) => item.id === target);
        setFeedback(`Correcto: ${organ?.label}. ${organ?.clue}`);
        addXp(10);
        addCoins(2);
        triggerBurst("success");
      }
    } else {
      setFeedback("Ese órgano no va ahí. Piensa en qué parte del cuerpo trabaja.");
      triggerBurst("error");
    }
    setDragging(null);
  };

  return (
    <main style={{ minHeight: "100vh", background: "radial-gradient(circle at top, rgba(248, 113, 113, 0.18), transparent 32%), linear-gradient(180deg, #08060d 0%, #0d172a 42%, #061018 100%)", color: "#f8fbff", padding: "24px" }}>
      <div style={{ maxWidth: "1180px", margin: "0 auto" }}>
        <section style={{ borderRadius: "24px", padding: "24px", background: "rgba(8, 15, 28, 0.86)", border: "1px solid rgba(255,255,255,0.12)", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(transparent 50%, rgba(255,255,255,0.03) 50%)", backgroundSize: "100% 4px", opacity: 0.18, pointerEvents: "none" }} />
          <p style={{ color: "#7dd3fc", letterSpacing: "0.26rem", fontSize: "0.74rem", marginBottom: "10px" }}>LABORATORIO BIOLÓGICO // CUERPO HUMANO</p>
          <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", lineHeight: 1.05, margin: 0 }}>Aparatos del cuerpo humano</h1>
          <p style={{ color: "#d8e9ff", maxWidth: "780px", lineHeight: 1.65 }}>
            Módulo muy visual para cuarto de primaria. Primero repasas qué hace cada aparato y después montas el cuerpo colocando cada órgano en su sitio.
          </p>
        </section>

        <section style={{ marginTop: "16px" }}>
          <button
            onClick={() => setShowStudyCards((value) => !value)}
            style={{
              borderRadius: "999px",
              padding: "10px 16px",
              border: "1px solid rgba(125,211,252,0.42)",
              background: "rgba(125,211,252,0.1)",
              color: "#dff6ff",
              fontWeight: 800,
              letterSpacing: "0.08rem",
              cursor: "pointer"
            }}
          >
            {showStudyCards ? "Ocultar pistas de estudio" : "Mostrar pistas de estudio"}
          </button>

          {showStudyCards && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px", marginTop: "14px" }}>
              {SYSTEM_CARDS.map((card) => (
                <article key={card.title} style={{ borderRadius: "22px", padding: "18px", background: "rgba(10, 17, 31, 0.88)", border: `1px solid ${card.color}55`, boxShadow: `0 0 24px ${card.color}22` }}>
                  <p style={{ color: card.color, letterSpacing: "0.16rem", fontSize: "0.72rem", fontWeight: 800 }}>PISTA</p>
                  <h2 style={{ marginTop: "6px", marginBottom: "12px", fontSize: "1.2rem" }}>{card.title}</h2>
                  {card.points.map((point) => (
                    <p key={point} style={{ margin: "8px 0", color: "#d8e9ff" }}>{point}</p>
                  ))}
                </article>
              ))}
            </div>
          )}
        </section>

        <section style={{ marginTop: "20px", display: "grid", gridTemplateColumns: "320px 1fr", gap: "20px" }}>
          <aside style={{ borderRadius: "24px", padding: "20px", background: "rgba(10, 17, 31, 0.88)", border: "1px solid rgba(255,255,255,0.12)" }}>
            <p style={{ color: "#7dd3fc", letterSpacing: "0.16rem", fontSize: "0.74rem" }}>PIEZAS DEL PUZLE</p>
            <h2 style={{ marginTop: "8px", fontSize: "1.5rem" }}>Coloca los órganos</h2>
            <p style={{ color: "#d8e9ff", lineHeight: 1.6 }}>{feedback}</p>
            <div style={{ display: "grid", gap: "12px", marginTop: "16px" }}>
              {remaining.map((organ) => (
                <button
                  key={organ.id}
                  draggable
                  onDragStart={() => setDragging(organ.id)}
                  onDragEnd={() => setDragging(null)}
                  style={{ borderRadius: "18px", padding: "14px", border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.05)", color: "#fff", textAlign: "left", cursor: "grab" }}
                >
                  <span style={{ fontSize: "1.5rem", marginRight: "10px" }}>{organ.emoji}</span>
                  <strong>{organ.label}</strong>
                </button>
              ))}
            </div>
          </aside>

          <section style={{ position: "relative", borderRadius: "28px", minHeight: "760px", padding: "24px", background: "rgba(6, 12, 24, 0.92)", border: "1px solid rgba(255,255,255,0.12)", overflow: "hidden" }}>
            <ResultConfetti tone={burstTone} burstKey={burstKey} />
            <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(circle at center, rgba(125,211,252,0.12), transparent 42%)" }} />
            <div style={{ position: "relative", width: "280px", height: "680px", margin: "0 auto", borderRadius: "140px 140px 100px 100px", background: "linear-gradient(180deg, rgba(228, 209, 202, 0.95), rgba(199, 165, 156, 0.94))", boxShadow: "inset 0 0 18px rgba(0,0,0,0.18), 0 0 28px rgba(125,211,252,0.12)" }}>
              <div style={{ position: "absolute", top: "-82px", left: "50%", transform: "translateX(-50%)", width: "120px", height: "120px", borderRadius: "999px", background: "linear-gradient(180deg, rgba(228, 209, 202, 0.96), rgba(199, 165, 156, 0.94))" }} />
              <div style={{ position: "absolute", left: "-42px", top: "160px", width: "54px", height: "240px", borderRadius: "999px", background: "linear-gradient(180deg, rgba(228, 209, 202, 0.96), rgba(199, 165, 156, 0.92))" }} />
              <div style={{ position: "absolute", right: "-42px", top: "160px", width: "54px", height: "240px", borderRadius: "999px", background: "linear-gradient(180deg, rgba(228, 209, 202, 0.96), rgba(199, 165, 156, 0.92))" }} />
              <div style={{ position: "absolute", left: "58px", bottom: "-210px", width: "54px", height: "220px", borderRadius: "999px", background: "linear-gradient(180deg, rgba(228, 209, 202, 0.96), rgba(199, 165, 156, 0.92))" }} />
              <div style={{ position: "absolute", right: "58px", bottom: "-210px", width: "54px", height: "220px", borderRadius: "999px", background: "linear-gradient(180deg, rgba(228, 209, 202, 0.96), rgba(199, 165, 156, 0.92))" }} />

              {ORGANS.map((organ) => (
                <div
                  key={organ.id}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => handleDrop(organ.id)}
                  style={{
                    position: "absolute",
                    top: organ.top,
                    left: organ.left,
                    transform: "translate(-50%, -50%)",
                    width: organ.id === "intestines" ? "120px" : organ.id === "lungs" ? "130px" : "90px",
                    minHeight: organ.id === "intestines" ? "100px" : "70px",
                    borderRadius: "24px",
                    border: placed[organ.id] ? "2px solid #22c55e" : "2px dashed rgba(15, 23, 42, 0.35)",
                    background: placed[organ.id] ? "rgba(34,197,94,0.16)" : "rgba(255,255,255,0.18)",
                    display: "grid",
                    placeItems: "center",
                    color: "#0f172a",
                    fontWeight: 900,
                    padding: "8px",
                    textAlign: "center"
                  }}
                >
                  {placed[organ.id] ? (
                    <div>
                      <div style={{ fontSize: "1.7rem" }}>{organ.emoji}</div>
                      <div>{organ.label}</div>
                    </div>
                  ) : (
                    <span style={{ fontSize: "1.2rem", opacity: 0.65 }}>?</span>
                  )}
                </div>
              ))}
            </div>
          </section>
        </section>

        <section style={{ marginTop: "18px", borderRadius: "24px", padding: "18px", background: "rgba(8, 15, 28, 0.86)", border: "1px solid rgba(255,255,255,0.12)" }}>
          <p style={{ color: "#fbbf24", letterSpacing: "0.16rem", fontSize: "0.75rem", marginBottom: "8px" }}>MISIÓN EXTRA // APARATO DIGESTIVO</p>
          <h2 style={{ marginTop: 0, fontSize: "1.45rem" }}>Ordena el camino de la comida</h2>
          <p style={{ color: "#d8e9ff", marginTop: "4px" }}>
            Pulsa los pasos en orden correcto. Si te equivocas, revisa las pistas de estudio y vuelve a intentarlo.
          </p>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "12px" }}>
            {digestiveStepsShuffled.map((step) => {
              const selectedIndex = digestiveOrder.indexOf(step);
              return (
                <button
                  key={step}
                  onClick={() => toggleDigestiveStep(step)}
                  style={{
                    borderRadius: "999px",
                    padding: "10px 14px",
                    border: selectedIndex >= 0 ? "1px solid rgba(34,197,94,0.6)" : "1px solid rgba(255,255,255,0.15)",
                    background: selectedIndex >= 0 ? "rgba(34,197,94,0.16)" : "rgba(255,255,255,0.06)",
                    color: "#fff",
                    fontWeight: 800,
                    cursor: "pointer"
                  }}
                >
                  {selectedIndex >= 0 ? `${selectedIndex + 1}. ${step}` : step}
                </button>
              );
            })}
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "14px" }}>
            <button
              onClick={checkDigestiveOrder}
              style={{ borderRadius: "999px", padding: "10px 16px", border: "none", background: "linear-gradient(90deg, #22c55e, #16a34a)", color: "#fff", fontWeight: 900, cursor: "pointer" }}
            >
              Validar secuencia
            </button>
            <button
              onClick={() => setDigestiveOrder([])}
              style={{ borderRadius: "999px", padding: "10px 16px", border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.06)", color: "#fff", fontWeight: 900, cursor: "pointer" }}
            >
              Limpiar
            </button>
          </div>
        </section>

        <section style={{ marginTop: "18px", borderRadius: "24px", padding: "18px", background: "rgba(8, 15, 28, 0.86)", border: "1px solid rgba(255,255,255,0.12)" }}>
          <p style={{ color: "#67e8f9", letterSpacing: "0.16rem", fontSize: "0.75rem", marginBottom: "8px" }}>LABORATORIO DE MEDIDAS // NATURALES</p>
          <h2 style={{ marginTop: 0, fontSize: "1.45rem" }}>Convierte unidades del cuerpo y la ciencia</h2>
          <p style={{ color: "#d8e9ff" }}>Entrena litros, mililitros, decilitros, centilitros, gramos y kilos.</p>

          <div style={{ borderRadius: "16px", border: "1px solid rgba(125,211,252,0.34)", padding: "12px", background: "rgba(6,182,212,0.08)", marginTop: "10px" }}>
            <p style={{ margin: 0, color: "#cffafe", fontWeight: 800 }}>{scienceConversion.prompt}</p>
            <div style={{ display: "flex", gap: "10px", marginTop: "10px", flexWrap: "wrap" }}>
              <input
                value={scienceAnswer}
                onChange={(event) => setScienceAnswer(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && submitScienceConversion()}
                placeholder={`Resultado en ${scienceConversion.unit}`}
                style={{ borderRadius: "10px", border: "1px solid rgba(255,255,255,0.18)", background: "rgba(0,0,0,0.24)", color: "#fff", padding: "9px 10px", minWidth: "190px" }}
              />
              <button
                onClick={submitScienceConversion}
                style={{ borderRadius: "999px", padding: "9px 14px", border: "none", background: "linear-gradient(90deg, #22d3ee, #0284c7)", color: "#fff", fontWeight: 900, cursor: "pointer" }}
              >
                Validar conversión
              </button>
            </div>
            <p style={{ marginTop: "8px", marginBottom: 0, color: "#bae6fd" }}>Racha laboratorio: {scienceStreak}</p>
          </div>
        </section>
      </div>
    </main>
  );
}
