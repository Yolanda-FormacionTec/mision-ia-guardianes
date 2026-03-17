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
          <h2>Biografía</h2>

          <div className="card">
            <h3>¿Qué es una biografía?</h3>
            <p>
              Una biografía es el relato de la vida de una persona, sus logros,
              experiencias y momentos importantes. Nos ayuda a conocer mejor a alguien
              y a comprender cómo sus decisiones han influido en su vida y en la sociedad.
            </p>
          </div>

          <div className="card">
            <h3>Ejemplo de biografía: <strong>Sara García Alonso</strong></h3>

            <img
              src="/astronauta.jpg"
              alt="Sara García Alonso"
              style={{
                width: "220px",
                borderRadius: "10px",
                display: "block",
                margin: "20px auto"
              }}
            />

            <p>
              Sara García Alonso es una bióloga molecular y candidata a astronauta española.
              En septiembre de 2024 fue seleccionada como miembro de la reserva de la Agencia
              Espacial Europea, convirtiéndose en la primera mujer española que entrena
              oficialmente para ir al espacio. Además, trabaja en la investigación para
              encontrar una cura contra el cáncer.
            </p>

            <p>
              Su trayectoria combina ciencia, esfuerzo y un enorme compromiso con el avance
              de la humanidad. Representa a una nueva generación de mujeres que están
              conquistando profesiones históricamente dominadas por hombres.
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
