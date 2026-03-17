"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { audioManager } from "@/lib/audioManager";

type Agente = {
  id: string;
  nombre: string;
  rol: string;
  bio: string;
  color: string;
  energia: number;
  stats: Record<string, number>;
  fuertes: string[];
};

export default function SeleccionAgente() {
  const router = useRouter();
  const [agenteModal, setAgenteModal] = useState<Agente | null>(null);

  const agentes: Agente[] = [
    { id: "Shara", nombre: "SHARA", rol: "HACKER DE SECRETOS", bio: "Lee códigos prohibidos y rompe protocolos del revés.", color: "#E71D36", energia: 82, stats: { Instinto: 5, Hackeo: 5, Valor: 3 }, fuertes: ["Infiltración digital", "Códigos prohibidos", "Rompe protocolos"] },
    { id: "Iris", nombre: "IRIS", rol: "ESCUDO FANTASMA", bio: "Invisible ante radar, protege a Guardianes desde las sombras.", color: "#7FDBFF", energia: 74, stats: { Sigilo: 5, Defensa: 5, Misterio: 4 }, fuertes: ["Cobertura remota", "Sigilo absoluto", "Defensa reactiva"] },
    { id: "Zoe", nombre: "ZOE", rol: "RASTREADORA", bio: "Detecta peligros y guía al escuadrón en terreno hostil.", color: "#2ECC40", energia: 77, stats: { Rastreo: 5, Valentía: 4, Instinto: 5 }, fuertes: ["Detectora de riesgo", "Guía táctica", "Instinto salvaje"] },
    { id: "Cesar", nombre: "CÉSAR", rol: "EL DESCIFRADOR", bio: "No hay acertijo cifrado que resista su análisis.", color: "#39CCCC", energia: 86, stats: { Inteligencia: 5, Visión: 4, Cálculo: 5 }, fuertes: ["Cálculo preciso", "Rompe cifrados", "Análisis lógico"] },
    { id: "Axel", nombre: "AXEL", rol: "LA VOZ", bio: "Controla la comunicación táctica y activa enlaces clave.", color: "#FF851B", energia: 70, stats: { Carisma: 5, Estrategia: 4, Señal: 5 }, fuertes: ["Comunicación táctica", "Sincroniza equipos", "Activa enlaces"] },
    { id: "Kai", nombre: "KAI", rol: "MAESTRO SOMBRA", bio: "Localiza rutas ocultas y protege la retaguardia.", color: "#B10DC9", energia: 79, stats: { Velocidad: 5, Sigilo: 5, Memoria: 4 }, fuertes: ["Rutas ocultas", "Memoria táctica", "Movilidad ninja"] },
  ];

  const procesarVinculo = (agente: Agente) => {
    audioManager.killSwitch();
    audioManager.playEffect("click");
    const clase = prompt("¿UNIDAD A o UNIDAD B?")?.toUpperCase() || "A";
    const nombreReal = prompt("Introduce tu NOMBRE REAL:") || "Agente";
    const pass = prompt("Crea tu CLAVE DE ACCESO:") || "1234";
    const user = { ...agente, real: nombreReal, clase, pass };
    const db = JSON.parse(localStorage.getItem("usuarios_akadarce") || "[]");
    db.push(user);
    localStorage.setItem("usuarios_akadarce", JSON.stringify(db));
    localStorage.setItem("agente_activo", JSON.stringify(user));
    localStorage.setItem("guardianes_agente", agente.id);
    localStorage.setItem("guardianes_nombre", nombreReal);
    localStorage.setItem("guardianes_score", "0");
    router.push("/dashboard");
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .sel-wrap { min-height: 100vh; background: radial-gradient(circle at 25% 15%, rgba(231,29,54,.16), transparent 40%), #011627; color: #fff; font-family: monospace; padding: 32px 18px; }
        .sel-head { text-align: center; margin-bottom: 24px; }
        .sel-title { letter-spacing: .35rem; font-size: clamp(1.4rem, 4vw, 2.8rem); font-weight: 900; color: #E71D36; text-shadow: 0 0 18px rgba(231,29,54,.5); }
        .sel-sub { font-weight: 700; letter-spacing: .2rem; color: #9ad9ff; margin-top: .6rem; font-size: .8rem; }
        .sel-grid { max-width: 980px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fit,minmax(165px,1fr)); gap: 16px; }
        .agent-file { border: 1px solid rgba(154,217,255,.35); background: rgba(255,255,255,.06); backdrop-filter: blur(15px); border-radius: 12px; padding: 12px; cursor: pointer; box-shadow: 0 0 0 rgba(231,29,54,0); transition: all .2s ease; }
        .agent-file:hover { transform: translateY(-4px); box-shadow: 0 0 24px rgba(231,29,54,.35); border-color: rgba(231,29,54,.8); }
        .agent-file-tag { font-size: .62rem; letter-spacing: .18rem; color: #9ad9ff; margin-bottom: 8px; }
        .agent-file img { width: 100%; height: 160px; object-fit: cover; border-radius: 8px; border: 2px solid rgba(154,217,255,.35); filter: saturate(.85); }
        .agent-name { margin-top: 10px; font-weight: 900; letter-spacing: .18rem; text-align: center; }
        .modal-x { position: fixed; inset: 0; display: grid; place-items: center; background: rgba(0,0,0,.86); z-index: 60; }
        .modal-shell { width: min(860px, 92vw); display: grid; grid-template-columns: 1fr 1.2fr; border-radius: 12px; overflow: hidden; border: 1px solid rgba(231,29,54,.6); background: rgba(1,22,39,.9); backdrop-filter: blur(15px); box-shadow: 0 0 30px rgba(231,29,54,.35); }
        @media(max-width: 760px){ .modal-shell { grid-template-columns: 1fr; } }
        .modal-left { padding: 20px; border-right: 1px solid rgba(154,217,255,.25); }
        .modal-right { padding: 20px; }
        .close-btn { position: absolute; top: 8px; right: 14px; font-size: 1.8rem; color: #9ad9ff; background: transparent; border: none; cursor: pointer; }
        .energy { height: 10px; background: rgba(255,255,255,.1); border-radius: 999px; overflow: hidden; margin: 8px 0 14px; }
        .energy > span { height: 100%; display: block; background: linear-gradient(90deg, #E71D36, #ff7a8c); box-shadow: 0 0 10px rgba(231,29,54,.7); }
        .connect { width: 100%; background: #E71D36; color: #fff; border: none; border-bottom: 4px solid #8f1322; border-radius: 8px; padding: 13px 10px; margin-top: 16px; font-weight: 900; letter-spacing: .15rem; cursor: pointer; }
      ` }} />

      <main className="sel-wrap">
        <header className="sel-head">
          <h1 className="sel-title">EXPEDIENTES CLASIFICADOS</h1>
          <p className="sel-sub">ELIGE TU PERFIL DE AGENTE PARA ACCEDER AL LABORATORIO</p>
        </header>

        <div className="sel-grid">
          {agentes.map((a) => (
            <article key={a.id} className="agent-file" onClick={() => { audioManager.playEffect("interference"); setAgenteModal(a); }}>
              <p className="agent-file-tag">EXPEDIENTE IA-{a.id.toUpperCase()}</p>
              <img src={`/perfiles/${a.id}.jpg`} alt={a.nombre} />
              <p className="agent-name" style={{ color: a.color }}>{a.nombre}</p>
            </article>
          ))}
        </div>
      </main>

      {agenteModal && (
        <div className="modal-x">
          <div className="modal-shell">
            <button className="close-btn" onClick={() => setAgenteModal(null)}>×</button>
            <section className="modal-left">
              <img src={`/perfiles/${agenteModal.id}.jpg`} alt={agenteModal.nombre} style={{ width: "100%", borderRadius: 10, border: `2px solid ${agenteModal.color}` }} />
              <h2 style={{ marginTop: 14, fontWeight: 900, letterSpacing: ".2rem", color: agenteModal.color }}>{agenteModal.nombre}</h2>
              <p style={{ fontSize: ".72rem", letterSpacing: ".12rem", color: "#9ad9ff" }}>{agenteModal.rol}</p>
            </section>
            <section className="modal-right">
              <p style={{ fontWeight: 800, letterSpacing: ".16rem", color: "#9ad9ff", fontSize: ".72rem" }}>NIVEL DE ENERGÍA</p>
              <div className="energy"><span style={{ width: `${agenteModal.energia}%` }} /></div>
              <p style={{ color: "#d4ebff", lineHeight: 1.5, fontSize: ".92rem" }}>{agenteModal.bio}</p>
              <div style={{ marginTop: 12 }}>
                <p style={{ fontWeight: 800, letterSpacing: ".16rem", color: "#9ad9ff", fontSize: ".72rem", marginBottom: 6 }}>PUNTOS FUERTES</p>
                <ul style={{ color: "#e2f6ff", lineHeight: 1.5, paddingLeft: 18 }}>
                  {agenteModal.fuertes.map((f) => (
                    <li key={f} style={{ listStyle: "square", marginBottom: 4 }}>{f}</li>
                  ))}
                </ul>
              </div>
              <div style={{ marginTop: 12 }}>
                {Object.entries(agenteModal.stats).map(([k, v]) => (
                  <p key={k} style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid rgba(154,217,255,.16)", padding: "6px 0", fontSize: ".83rem" }}>
                    <span>{k.toUpperCase()}</span><span style={{ color: "#E71D36", fontWeight: 900 }}>{"▮".repeat(v)}</span>
                  </p>
                ))}
              </div>
              <button className="connect" onClick={() => procesarVinculo(agenteModal)}>VINCULAR PERFIL</button>
            </section>
          </div>
        </div>
      )}
    </>
  );
}
