"use client";

import React, { useState } from "react";
import TildeInvaders from "@/app/components/TildeInvaders";
import CQZMarioGame from "@/app/components/CQZMarioGame";
import { audioManager } from "@/lib/audioManager";

export default function LenguajeUnidad8Page(): React.ReactElement {
  const [activeTab, setActiveTab] = useState("biografia");
  const cambiarSeccion = (nextTab: string) => {
    audioManager.killSwitch();
    audioManager.playEffect("click");
    setActiveTab(nextTab);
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
          C / Q / Z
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
        </div>
      )}

      {/* ---------------------- */}
      {/* PANEL C/Q/Z            */}
      {/* ---------------------- */}
      {activeTab === "cqz" && (
        <div className="tab-panel">
          <h2>Uso de C / Q / Z</h2>
          <div className="card">
            <h3>Reglas básicas</h3>
            <p>
              La letra C se usa para el sonido suave ante E, I.  
              La Q se usa en palabras como “que”, “quien”.  
              La Z aparece en palabras terminadas en -anza, -ez, -izo.
            </p>
          </div>
          <div className="card" style={{ marginTop: "20px" }}>
            <h3>Juego: Aventura C / Q / Z</h3>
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

        </div>
      )}
    </div>
  );
}
