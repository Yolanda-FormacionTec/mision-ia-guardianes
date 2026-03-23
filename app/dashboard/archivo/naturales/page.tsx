"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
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

type BodySystemId = "respiratorio" | "circulatorio" | "digestivo" | "nervioso";

const BODY_SYSTEM_CONTENT: Record<BodySystemId, {
  label: string;
  videoUrl: string;
  description: string;
  parts: string[];
  process: string[];
}> = {
  respiratorio: {
    label: "Aparato respiratorio",
    videoUrl: "https://www.youtube.com/embed/uUpdItCbr24?si=77pbxuNkQYiYRZ-F",
    description: "Observa nariz, tráquea y pulmones: este aparato mete oxígeno y expulsa dióxido de carbono.",
    parts: ["Nariz", "Faringe", "Tráquea", "Bronquios", "Pulmones", "Diafragma"],
    process: [
      "El aire entra por la nariz y se filtra.",
      "Baja por tráquea y bronquios hasta los pulmones.",
      "En los alveolos, el oxígeno pasa a la sangre.",
      "La sangre devuelve dióxido de carbono para expulsarlo al exhalar."
    ],
  },
  circulatorio: {
    label: "Aparato circulatorio",
    videoUrl: "https://www.youtube.com/embed/acwdt48G4Gw?si=RkWC8A2gcEJrp21z",
    description: "Incluye corazón y vasos sanguíneos: transporta oxígeno y nutrientes por todo el cuerpo.",
    parts: ["Corazón", "Arterias", "Venas", "Capilares", "Sangre"],
    process: [
      "El corazón impulsa la sangre con cada latido.",
      "Las arterias llevan sangre con oxígeno hacia los órganos.",
      "En capilares se entregan nutrientes y oxígeno a las células.",
      "Las venas devuelven la sangre al corazón para comenzar de nuevo."
    ],
  },
  digestivo: {
    label: "Aparato digestivo",
    videoUrl: "https://www.youtube.com/embed/LNzUhQLig6o?si=yArOEfBIThTCGAaU",
    description: "Mira intestinos y órganos digestivos: transforman alimentos en energía para vivir y crecer.",
    parts: ["Boca", "Esófago", "Estómago", "Hígado", "Intestino delgado", "Intestino grueso"],
    process: [
      "La comida se mastica y mezcla con saliva en la boca.",
      "Pasa por el esófago hasta el estómago.",
      "En el estómago se mezcla con jugos digestivos.",
      "En el intestino delgado se absorben nutrientes.",
      "En el intestino grueso se absorbe agua y se forman desechos."
    ],
  },
  nervioso: {
    label: "Sistema nervioso",
    videoUrl: "https://www.youtube.com/embed/UOusAbYrRL8?si=2LLrySKPzmjeObQS",
    description: "Con cerebro y nervios, envía mensajes para pensar, sentir y mover el cuerpo.",
    parts: ["Cerebro", "Cerebelo", "Médula espinal", "Nervios"],
    process: [
      "Los sentidos recogen información del entorno.",
      "La información viaja por nervios hasta el cerebro.",
      "El cerebro interpreta y decide una respuesta.",
      "La orden vuelve por nervios a músculos u órganos."
    ],
  },
};

export default function NaturalesPage() {
  const { addCoins, addXp } = useGame();
  const [placed, setPlaced] = useState<Partial<Record<OrganId, boolean>>>({});
  const [dragging, setDragging] = useState<OrganId | null>(null);
  const [feedback, setFeedback] = useState("Arrastra cada órgano a su lugar dentro del cuerpo.");
  const [showStudyCards, setShowStudyCards] = useState(false);
  const [digestiveOrder, setDigestiveOrder] = useState<string[]>([]);
  const [digestiveStepsShuffled, setDigestiveStepsShuffled] = useState<string[]>(() => [...DIGESTIVE_SEQUENCE]);
  const [burstTone, setBurstTone] = useState<"success" | "error">("success");
  const [burstKey, setBurstKey] = useState(0);
  const [activeBodySystem, setActiveBodySystem] = useState<BodySystemId>("respiratorio");

  const remaining = useMemo(() => ORGANS.filter((organ) => !placed[organ.id]), [placed]);

  const triggerBurst = (tone: "success" | "error") => {
    setBurstTone(tone);
    setBurstKey((value) => value + 1);
  };

  useEffect(() => {
    setDigestiveStepsShuffled([...DIGESTIVE_SEQUENCE].sort(() => Math.random() - 0.5));
  }, []);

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
          <p style={{ color: "#93c5fd", letterSpacing: "0.16rem", fontSize: "0.75rem", marginBottom: "8px" }}>AULA VISUAL // APARATOS DEL CUERPO</p>
          <h2 style={{ marginTop: 0, fontSize: "1.45rem" }}>Aprende cada aparato con vídeo y guía didáctica</h2>
          <p style={{ color: "#d8e9ff", marginBottom: "12px" }}>
            Selecciona un aparato para ver su explicación visual, las partes principales y el proceso paso a paso.
          </p>

          <div style={{ width: "100%", minHeight: "320px", borderRadius: "18px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.15)", background: "rgba(2,6,23,0.85)" }}>
            <iframe
              key={activeBodySystem}
              title={`Video ${BODY_SYSTEM_CONTENT[activeBodySystem].label}`}
              src={BODY_SYSTEM_CONTENT[activeBodySystem].videoUrl}
              width="100%"
              height="320"
              style={{ border: "none", display: "block" }}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "12px" }}>
            <button
              onClick={() => setActiveBodySystem("respiratorio")}
              style={{ borderRadius: "999px", padding: "9px 14px", border: "none", background: activeBodySystem === "respiratorio" ? "linear-gradient(90deg, #f59e0b, #ea580c)" : "rgba(255,255,255,0.1)", color: "#fff", fontWeight: 900, cursor: "pointer" }}
            >
              Respiratorio
            </button>
            <button
              onClick={() => setActiveBodySystem("circulatorio")}
              style={{ borderRadius: "999px", padding: "9px 14px", border: "none", background: activeBodySystem === "circulatorio" ? "linear-gradient(90deg, #22c55e, #16a34a)" : "rgba(255,255,255,0.1)", color: "#fff", fontWeight: 900, cursor: "pointer" }}
            >
              Circulatorio
            </button>
            <button
              onClick={() => setActiveBodySystem("digestivo")}
              style={{ borderRadius: "999px", padding: "9px 14px", border: "none", background: activeBodySystem === "digestivo" ? "linear-gradient(90deg, #38bdf8, #0ea5e9)" : "rgba(255,255,255,0.1)", color: "#fff", fontWeight: 900, cursor: "pointer" }}
            >
              Digestivo
            </button>
            <button
              onClick={() => setActiveBodySystem("nervioso")}
              style={{ borderRadius: "999px", padding: "9px 14px", border: "none", background: activeBodySystem === "nervioso" ? "linear-gradient(90deg, #a78bfa, #6366f1)" : "rgba(255,255,255,0.1)", color: "#fff", fontWeight: 900, cursor: "pointer" }}
            >
              Nervioso
            </button>
          </div>

          <p style={{ marginTop: "10px", color: "#86efac", marginBottom: 0 }}>
            {BODY_SYSTEM_CONTENT[activeBodySystem].description}
          </p>

          <div style={{ marginTop: "12px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "12px" }}>
            <article style={{ borderRadius: "16px", border: "1px solid rgba(56,189,248,0.35)", background: "rgba(14,116,144,0.12)", padding: "12px" }}>
              <p style={{ marginTop: 0, marginBottom: "8px", color: "#7dd3fc", letterSpacing: "0.08rem", fontWeight: 800, fontSize: "0.78rem" }}>PARTES PRINCIPALES</p>
              <ul style={{ margin: 0, paddingLeft: "18px", color: "#e0f2fe", lineHeight: 1.6 }}>
                {BODY_SYSTEM_CONTENT[activeBodySystem].parts.map((part) => (
                  <li key={part}>{part}</li>
                ))}
              </ul>
            </article>

            <article style={{ borderRadius: "16px", border: "1px solid rgba(74,222,128,0.35)", background: "rgba(21,128,61,0.12)", padding: "12px" }}>
              <p style={{ marginTop: 0, marginBottom: "8px", color: "#86efac", letterSpacing: "0.08rem", fontWeight: 800, fontSize: "0.78rem" }}>CÓMO FUNCIONA (PASO A PASO)</p>
              <ol style={{ margin: 0, paddingLeft: "18px", color: "#dcfce7", lineHeight: 1.6 }}>
                {BODY_SYSTEM_CONTENT[activeBodySystem].process.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </article>
          </div>
        </section>
      </div>
    </main>
  );
}
