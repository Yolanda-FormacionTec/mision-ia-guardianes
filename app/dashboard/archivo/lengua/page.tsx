"use client";

import React, { useState } from "react";
import TildeInvaders from "@/app/components/TildeInvaders";
import CQZMarioGame from "@/app/components/CQZMarioGame";
import VerbosGame from "@/components/VerbosGame";
import NaveVerbalMulti from "@/components/NaveVerbalMulti";
import { audioManager } from "@/lib/audioManager";

const REVIEW_CARDS = [
  { front: "¿Qué es una biografía?", back: "Es un texto que cuenta la vida de una persona y sus hechos importantes." },
  { front: "¿Qué expresa un verbo?", back: "Acciones, estados o procesos." },
  { front: "¿Cuándo usamos la Q?", back: "En palabras como queso, quince o pequeño." },
  { front: "¿Para qué sirve un campo semántico?", back: "Para agrupar palabras con un significado parecido." },
  { front: "¿Qué revisa Katia?", back: "Ortografía, claridad y cuidado al escribir." },
  { front: "¿Qué debes buscar en Tilde Invaders?", back: "Las palabras que están mal escritas para hacer clic en ellas." },
];

export default function LenguajeUnidad8Page(): React.ReactElement {
  const [activeTab, setActiveTab] = useState("biografia");
  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewFlipped, setReviewFlipped] = useState(false);
  const cambiarSeccion = (nextTab: string) => {
    audioManager.killSwitch();
    audioManager.playEffect("click");
    setActiveTab(nextTab);
    setReviewFlipped(false);
  };

  return (
    <div className="content">

      {/* -------------------- */}
      {/*        TABS MENU     */}
      {/* -------------------- */}
      <div className="tabs">
        <button
          className={`tab-btn ${activeTab === "biografia" ? "active" : ""}`}
          onClick={() => cambiarSeccion("biografia")}
        >
          Biografía
        </button>

        <button
          className={`tab-btn ${activeTab === "verbos" ? "active" : ""}`}
          onClick={() => cambiarSeccion("verbos")}
        >
          Los Verbos
        </button>

        <button
          className={`tab-btn ${activeTab === "cqz" ? "active" : ""}`}
          onClick={() => cambiarSeccion("cqz")}
        >
          Ortografía
        </button>

        <button
          className={`tab-btn ${activeTab === "semantico" ? "active" : ""}`}
          onClick={() => cambiarSeccion("semantico")}
        >
          C. Semántico
        </button>

        <button
          className={`tab-btn ${activeTab === "juegos" ? "active" : ""}`}
          onClick={() => cambiarSeccion("juegos")}
        >
          Repaso y Juegos
        </button>
      </div>

      {/* ------------------------ */}
      {/* PANEL BIOGRAFÍA          */}
      {/* ------------------------ */}
      {activeTab === "biografia" && (
        <div className="tab-panel">
          <h2>Biografía de Enlace Espacial</h2>

          <div
            className="card"
            style={{
              background: "linear-gradient(135deg, rgba(6,10,28,0.95), rgba(16,35,66,0.78))",
              border: "1px solid rgba(56,189,248,0.4)",
              boxShadow: "0 0 24px rgba(56,189,248,0.2)",
              position: "relative",
              overflow: "hidden"
            }}
          >
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(transparent 50%, rgba(255,255,255,0.04) 50%)", backgroundSize: "100% 4px", opacity: 0.2, pointerEvents: "none" }} />
            <p style={{ color: "#7dd3fc", letterSpacing: "0.22rem", fontSize: ".72rem", marginBottom: "8px" }}>ARCHIVO DE MISIÓN // SARA GARCÍA ALONSO</p>
            <h3 style={{ marginTop: 0, fontSize: "1.6rem" }}>Referencia científica para Guardianes IA</h3>
            <p style={{ color: "#dbeafe", lineHeight: 1.6, marginBottom: 0 }}>
              Esta sección conecta Lengua con ciencia real: leer biografías, ordenar hechos y escribir con precisión.
              El objetivo es que el alumnado vea que el lenguaje también construye misiones espaciales.
            </p>
          </div>

          <div className="card">
            <h3>¿Qué es una biografía?</h3>
            <p>
              Una biografía es el relato de la vida de una persona, sus logros,
              experiencias y momentos importantes. Nos ayuda a conocer mejor a alguien
              y a comprender cómo sus decisiones han influido en su vida y en la sociedad.
            </p>
          </div>

          <div className="card">
            <h3>Expediente: Sara García Alonso</h3>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px", marginTop: "16px", marginBottom: "18px" }}>
              <div style={{ borderRadius: "14px", padding: "14px", background: "linear-gradient(135deg, rgba(231,29,54,0.18), rgba(255,255,255,0.04))", border: "1px solid rgba(231,29,54,0.35)" }}>
                <p style={{ margin: 0, color: "#ffb6c1", letterSpacing: "0.14rem", fontSize: ".72rem" }}>MISIÓN</p>
                <p style={{ margin: "8px 0 0", fontWeight: 900 }}>Reserva de astronautas ESA</p>
              </div>
              <div style={{ borderRadius: "14px", padding: "14px", background: "linear-gradient(135deg, rgba(56,189,248,0.18), rgba(255,255,255,0.04))", border: "1px solid rgba(56,189,248,0.35)" }}>
                <p style={{ margin: 0, color: "#9fe7ff", letterSpacing: "0.14rem", fontSize: ".72rem" }}>CAMPO</p>
                <p style={{ margin: "8px 0 0", fontWeight: 900 }}>Biología molecular y cáncer</p>
              </div>
              <div style={{ borderRadius: "14px", padding: "14px", background: "linear-gradient(135deg, rgba(250,204,21,0.18), rgba(255,255,255,0.04))", border: "1px solid rgba(250,204,21,0.35)" }}>
                <p style={{ margin: 0, color: "#ffe588", letterSpacing: "0.14rem", fontSize: ".72rem" }}>IMPACTO</p>
                <p style={{ margin: "8px 0 0", fontWeight: 900 }}>Primera española en reserva oficial</p>
              </div>
            </div>

            <div style={{ width: "100%", maxWidth: "780px", margin: "18px auto", borderRadius: "12px", overflow: "hidden", border: "1px solid #2b445b", background: "#0b1220" }}>
              <video
                controls
                playsInline
                preload="metadata"
                style={{ width: "100%", height: "100%", display: "block", objectFit: "cover" }}
              >
                <source src="/videos/sara.mp4" type="video/mp4" />
              </video>
            </div>

            <p>
              Sara García Alonso (León, 1989) es una bióloga molecular y candidata a astronauta española.
              En septiembre de 2024 fue seleccionada como miembro de la reserva de la Agencia Espacial
              Europea (ESA), convirtiéndose así en la primera mujer española que entrena oficialmente
              para ir al espacio.
            </p>

            <h4 style={{ marginTop: "14px" }}>Trayectoria</h4>

            <div style={{ display: "grid", gap: "10px", margin: "14px 0 18px" }}>
              <div style={{ borderLeft: "4px solid #38bdf8", paddingLeft: "12px" }}>
                <strong>2018</strong> · Doctorado cum laude en biología molecular del cáncer.
              </div>
              <div style={{ borderLeft: "4px solid #f97316", paddingLeft: "12px" }}>
                <strong>2019</strong> · Investigación posdoctoral en el CNIO con Mariano Barbacid.
              </div>
              <div style={{ borderLeft: "4px solid #22c55e", paddingLeft: "12px" }}>
                <strong>2022</strong> · Selección entre más de 22 000 candidatos europeos.
              </div>
              <div style={{ borderLeft: "4px solid #e879f9", paddingLeft: "12px" }}>
                <strong>2024</strong> · Inicio del entrenamiento de reserva en Colonia.
              </div>
            </div>

            <p>
              García terminó el bachillerato con matrícula de honor y estudió el grado y el máster de
              biotecnología por la Universidad de León. En 2018, se doctoró cum laude en biología
              molecular del cáncer en la Universidad de Salamanca y fue premio extraordinario. Durante
              su doctorado, trabajó como asistente de investigación para el Centro de Investigación del
              Cáncer de la Universidad de Salamanca y más tarde en el Consejo Superior de Investigaciones
              Científicas (CSIC), enfocándose en investigaciones sobre medicina personalizada del cáncer.
            </p>

            <p>
              En 2019, empezó a trabajar como investigadora posdoctoral en el Grupo de Oncología
              Experimental del Centro Nacional de Investigaciones Oncológicas (CNIO), formando parte del
              equipo del bioquímico español Mariano Barbacid. Desde 2022, es investigadora científica y
              lidera un proyecto para descubrir nuevos fármacos contra el cáncer de pulmón y de páncreas.
            </p>

            <p>
              En noviembre de 2022, la Agencia Espacial Europea (ESA) seleccionó a García como reserva
              para su promoción de astronautas de 2022. Junto al ingeniero aeronáutico Pablo Álvarez
              Fernández, fueron elegidos entre más de 22 000 candidatos de toda Europa. Son los
              siguientes españoles que viajarán al espacio desde Miguel López-Alegría y Pedro Duque.
            </p>

            <p>
              En octubre de 2024, comenzó el primero de los tres programas de formación de reserva de
              astronautas de dos meses de duración en el Centro Europeo de Astronautas (EAC) de la ESA
              en Colonia (Alemania).
            </p>

            <p>
              En diciembre de 2025, la revista PNAS publicó resultados de un estudio del Grupo de
              Oncología Experimental en el que presentaron una terapia que consiguió eliminar tumores de
              páncreas en ratones de manera completa y duradera, y sin efectos secundarios notables.
            </p>
          </div>

          <div className="card">
            <h3>¿Por qué es importante su ejemplo?</h3>
            <p>
              Cuando mujeres como Sara García Alonso alcanzan metas extraordinarias, abren
              caminos para las generaciones futuras. Inspiran a niñas y jóvenes a creer que
              pueden dedicarse a la ciencia, la tecnología, la investigación o incluso
              convertirse en astronautas.
            </p>

            <p>
              Su ejemplo demuestra que el talento no tiene género y que la igualdad se
              construye con referentes reales, visibles y valientes. Personas como ella
              ayudan a romper estereotipos y a demostrar que cualquier meta es alcanzable
              con esfuerzo y dedicación.
            </p>
          </div>

          <div className="card">
            <h3>Actividad final</h3>
            <p>
              Escribe tu opinión sobre Sara García Alonso usando el 
              <strong> corrector de Katia</strong>.  
              Según las faltas que tengas, recibirás <strong>puntos extra</strong>.
            </p>
          </div>

          {/* ---------------------- */}
          {/* CORRECTOR KATIA        */}
          {/* ---------------------- */}
          <div className="card" style={{ marginTop: "20px" }}>
            <h3>Corrector Katia</h3>

            <img 
              src="/katia.gif"
              alt="Corrector Katia"
              style={{
                width: "160px",
                display: "block",
                margin: "0 auto 15px",
                borderRadius: "10px"
              }}
            />

            <p>
              Escribe aquí tu opinión sobre <strong>Sara García Alonso</strong>.  
              Katia revisará tu texto, corregirá las faltas y te dará puntos extra.Recuerda que tienes premio por llegar a 1000pt
            </p>

            <textarea
              id="katia-text"
              placeholder="Escribe aquí tu texto..."
              style={{
                width: "100%",
                height: "140px",
                padding: "10px",
                borderRadius: "8px",
                marginTop: "10px",
                resize: "vertical"
              }}
            />

            <div id="katia-result" style={{ marginTop: "15px", fontWeight: "bold" }}></div>

            <button
              className="tab-btn"
              style={{ marginTop: "15px" }}
              onClick={async () => {
                const text = (document.getElementById("katia-text") as HTMLTextAreaElement).value;
                const resultBox = document.getElementById("katia-result");

                if (!text.trim()) {
                  resultBox!.innerHTML = "⚠️ Escribe algo antes de enviarlo.";
                  return;
                }

                try {
                  const response = await fetch("/api/katia-corrector", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ text })
                  });

                  const data = await response.json();

                  // 🚫 INSULTO
                  if (data.insulto) {
                    resultBox!.innerHTML = `
                      <p style="color:#ff4444;">❌ Katia ha detectado lenguaje inapropiado.</p>
                      <p>${data.mensaje}</p>
                    `;
                    return;
                  }

                  // ✔️ CORRECCIÓN NORMAL
                  resultBox!.innerHTML = `
                    <p>✔️ Texto corregido:</p>
                    <p style="background:#222; padding:10px; border-radius:8px;">
                      ${data.corrected}
                    </p>
                    <p>Faltas detectadas: <strong>${data.faltas}</strong></p>
                  `;

                } catch (error) {
                  resultBox!.innerHTML = "❌ Error al conectar con Katia.";
                }
              }}
            >
              Enviar al corrector Katia
            </button>
          </div>
        </div>
      )}

      {/* ---------------------- */}
      {/* PANEL VERBOS           */}
      {/* ---------------------- */}
      {activeTab === "verbos" && (
        <div className="tab-panel">
          <h2>Los Verbos</h2>

          <div className="card">
            <h3>¿Qué es un verbo?</h3>
            <p>
              Un verbo expresa acciones, estados o procesos. Ejemplos: correr,
              pensar, estudiar.
            </p>
          </div>

          <div className="card" style={{ marginTop: "20px" }}>
            <h3>Juego 1: Clasifica verbos</h3>
            <p className="hint">
              Identifica si el verbo es personal, infinitivo, gerundio o participio.
              Cada acierto suma experiencia.
            </p>
            <VerbosGame />
          </div>

          <div className="card" style={{ marginTop: "20px" }}>
            <h3>Juego 2: Nave Verbal Multi</h3>
            <p className="hint">
              Desafío por pantallas: impersonales, infinitivos, gerundios y participios.
              Pulsa solo las palabras correctas para avanzar.
            </p>
            <div style={{ width: "100%", overflowX: "auto" }}>
              <NaveVerbalMulti />
            </div>
          </div>
        </div>
      )}

      {/* ---------------------- */}
      {/* PANEL C/Q/Z            */}
      {/* ---------------------- */}
      {activeTab === "cqz" && (
        <div className="tab-panel">
          <h2>Ortografía Extrema</h2>
          <div className="card">
            <h3>Reglas en modo misión</h3>
            <p>
              Aquí ya no entrenas solo C, Q y Z. El sistema mezcla <strong>B y V</strong>,
              <strong> H y sin H</strong> y <strong>C / Q / Z</strong> en niveles de velocidad.
              Si encadenas aciertos ganas bonus, si fallas salta alerta roja.
            </p>
          </div>
          <div className="card" style={{ marginTop: "20px" }}>
            <h3>Juego: Archivo de fugas ortográficas</h3>
            <CQZMarioGame />
          </div>
        </div>
      )}

      {/* ---------------------- */}
      {/* PANEL SEMÁNTICO        */}
      {/* ---------------------- */}
      {activeTab === "semantico" && (
        <div className="tab-panel">
          <h2>Campo Semántico</h2>
          <div className="card">
            <h3>¿Qué es un campo semántico?</h3>
            <p>
              Un conjunto de palabras que comparten un significado común.  
              Ejemplo: rosa, tulipán, clavel → campo semántico de las flores.
            </p>
          </div>
          <div className="card" style={{ marginTop: "20px" }}>
            <h3>Vídeo: Campo Semántico</h3>
            <div style={{ position: "relative", paddingBottom: "56.25%", height: 0, overflow: "hidden", maxWidth: "100%", marginTop: "15px" }}>
              <iframe
                src="https://www.youtube.com/embed/G-htDC7h8Mk"
                title="Campo Semántico"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", borderRadius: "8px" }}
              />
            </div>
          </div>
        </div>
      )}

      {/* ---------------------- */}
      {/* PANEL JUEGOS           */}
      {/* ---------------------- */}
      {activeTab === "juegos" && (
        <div className="tab-panel">
          <h2>Repaso y Juegos</h2>

          <div className="card">
            <h3>Juego Arcade: Tilde Invaders</h3>
            <p className="hint">
              Haz clic solo en las palabras incorrectas.  
              Si aciertas, ganas puntos. Si fallas, pierdes vidas.
            </p>
            <TildeInvaders />
          </div>

          <div className="card" style={{ marginTop: "20px" }}>
            <h3>Tarjetas de repaso rápido</h3>
            <p className="hint">
              Pulsa la tarjeta para girarla. Úsala como si fuera una misión express tipo Duolingo.
            </p>

            <div
              onClick={() => setReviewFlipped((value) => !value)}
              style={{
                marginTop: "16px",
                borderRadius: "18px",
                minHeight: "180px",
                padding: "22px",
                cursor: "pointer",
                border: "1px solid rgba(56,189,248,0.3)",
                background: reviewFlipped
                  ? "linear-gradient(135deg, rgba(34,197,94,0.16), rgba(255,255,255,0.04))"
                  : "linear-gradient(135deg, rgba(56,189,248,0.16), rgba(255,255,255,0.04))",
                display: "grid",
                placeItems: "center",
                textAlign: "center"
              }}
            >
              <div>
                <p style={{ color: "#9ed8ff", letterSpacing: "0.12rem", fontSize: ".72rem" }}>
                  TARJETA {reviewIndex + 1} / {REVIEW_CARDS.length}
                </p>
                <h4 style={{ fontSize: "1.4rem", marginBottom: "8px" }}>
                  {reviewFlipped ? REVIEW_CARDS[reviewIndex].back : REVIEW_CARDS[reviewIndex].front}
                </h4>
                <p style={{ margin: 0, color: "#d9ebff" }}>
                  {reviewFlipped ? "Pulsa para volver a la pregunta." : "Pulsa para revelar la respuesta."}
                </p>
              </div>
            </div>

            <div style={{ display: "flex", gap: "10px", marginTop: "14px", flexWrap: "wrap" }}>
              <button
                className="tab-btn"
                onClick={() => {
                  setReviewFlipped(false);
                  setReviewIndex((value) => (value === 0 ? REVIEW_CARDS.length - 1 : value - 1));
                }}
              >
                Anterior
              </button>
              <button
                className="tab-btn"
                onClick={() => {
                  setReviewFlipped(false);
                  setReviewIndex((value) => (value + 1) % REVIEW_CARDS.length);
                }}
              >
                Siguiente
              </button>
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
