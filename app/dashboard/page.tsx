"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useGame } from "@/app/context/GameContext";
import { audioManager } from "@/lib/audioManager";

type Zona = "laboratorio" | "brecha";

export default function Dashboard() {
  const router = useRouter();
  const { xp, coins, breachUnlocked, protocolTriggered, acknowledgeProtocol } = useGame();

  // Sincronizar puntuación visible con XP del contexto
  useEffect(() => {
    setScore(xp);
  }, [xp]);
  const [agente, setAgente] = useState<any>(null);
  const [zona, setZona] = useState<Zona>("laboratorio");
  const [showThanks, setShowThanks] = useState(false);
  const [playerName, setPlayerName] = useState<string>("");
  const [score, setScore] = useState<number>(0);
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [adminMessage, setAdminMessage] = useState("");
  const [adminLoading, setAdminLoading] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState("");
  const [recoveryMessage, setRecoveryMessage] = useState("");
  const [recoveryLoading, setRecoveryLoading] = useState(false);

  useEffect(() => {
    const datos = localStorage.getItem("agente_activo");
    if (datos) {
      setAgente(JSON.parse(datos));
    } else {
      router.push("/seleccion");
      return;
    }

    const nombre = localStorage.getItem("guardianes_nombre");
    if (nombre) setPlayerName(nombre);

    return () => audioManager.killSwitch();
  }, [router]);

  useEffect(() => {
    let mounted = true;

    const checkSession = async () => {
      try {
        const res = await fetch("/api/admin-session", { cache: "no-store" });
        const data = await res.json();
        if (mounted && data?.authenticated) {
          setAdminAuthenticated(true);
          setAdminMessage("Acceso docente activo.");
        }
      } catch {
        if (mounted) setAdminMessage("No se pudo verificar sesión docente.");
      }
    };

    checkSession();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (protocolTriggered) audioManager.playEffect("alarm");
  }, [protocolTriggered]);

  if (!agente) {
    return (
      <div className="h-screen w-screen bg-[#011627] text-[#9ad9ff] flex items-center justify-center font-mono text-xl animate-pulse tracking-[6px]">
        ENLAZANDO CON CENTRO DE MANDO...
      </div>
    );
  }

  const cambiarZona = (next: Zona) => {
    audioManager.killSwitch();
    audioManager.playEffect("click");
    setZona(next);
  };

  const abrirRuta = (path: string) => {
    audioManager.killSwitch();
    audioManager.playEffect("click");
    router.push(path);
  };

  const loginAdmin = async () => {
    if (!adminPassword.trim()) {
      setAdminMessage("Introduce la contraseña docente.");
      return;
    }

    setAdminLoading(true);
    setAdminMessage("Validando acceso...");

    try {
      const res = await fetch("/api/admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: adminPassword }),
      });
      const data = await res.json();

      if (!res.ok || !data?.ok) {
        setAdminAuthenticated(false);
        setAdminMessage(data?.message || "Contraseña incorrecta.");
        return;
      }

      setAdminAuthenticated(true);
      setAdminPassword("");
      setAdminMessage("Acceso docente concedido.");
    } catch {
      setAdminMessage("Error de conexión con el control docente.");
    } finally {
      setAdminLoading(false);
    }
  };

  const logoutAdmin = async () => {
    setAdminLoading(true);
    try {
      await fetch("/api/admin-logout", { method: "POST" });
      setAdminAuthenticated(false);
      setAdminMessage("Sesión docente cerrada.");
    } catch {
      setAdminMessage("No se pudo cerrar la sesión docente.");
    } finally {
      setAdminLoading(false);
    }
  };

  const recoverAdminAccess = async () => {
    if (!recoveryCode.trim()) {
      setRecoveryMessage("Introduce el código de recuperación docente.");
      return;
    }

    setRecoveryLoading(true);
    setRecoveryMessage("Validando recuperación...");

    try {
      const res = await fetch("/api/admin-recovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recoveryCode }),
      });
      const data = await res.json();

      if (!res.ok || !data?.ok) {
        setRecoveryMessage(data?.message || "Código de recuperación inválido.");
        return;
      }

      setAdminAuthenticated(true);
      setRecoveryCode("");
      setRecoveryMessage("Acceso docente recuperado.");
      setAdminMessage("Acceso docente concedido por recuperación.");
    } catch {
      setRecoveryMessage("Error de conexión durante la recuperación.");
    } finally {
      setRecoveryLoading(false);
    }
  };

  return (
    <main className={`cmd-wrap ${protocolTriggered ? "cmd-flash" : ""}`}>
      <style dangerouslySetInnerHTML={{ __html: `
         .cmd-wrap { min-height: 100vh; padding: 18px; background: radial-gradient(circle at 22% 0%, rgba(231,29,54,.18), transparent 34%), radial-gradient(circle at 85% 10%, rgba(56,189,248,.10), transparent 24%), linear-gradient(180deg, #070511 0%, #011627 48%, #08030c 100%); color: #fff; font-family: monospace; position: relative; overflow: hidden; }
         .glass { background: rgba(255,255,255,.06); backdrop-filter: blur(15px); border: 1px solid rgba(154,217,255,.25); border-radius: 14px; }
         .arcade { border: 1px solid #E71D36; border-bottom: 4px solid #8f1322; box-shadow: 0 0 16px rgba(231,29,54,.35); }
         .agent-card { padding: 16px; display: grid; grid-template-columns: auto 1fr auto; gap: 14px; align-items: center; }
        .energy { height: 10px; border-radius: 999px; background: rgba(255,255,255,.12); overflow: hidden; }
        .energy > span { height: 100%; display: block; background: linear-gradient(90deg,#E71D36,#ff8798); box-shadow: 0 0 12px rgba(231,29,54,.7); }
        .zone-grid { display:grid; grid-template-columns: repeat(auto-fit,minmax(260px,1fr)); gap: 14px; margin-top: 16px; }
        .zone { padding: 16px; position: relative; overflow: hidden; transition: transform .22s ease, border-color .22s ease, box-shadow .22s ease; }
        .zone:hover { transform: translateY(-4px); box-shadow: 0 0 24px rgba(231,29,54,.22); }
        .zone-media { width: 100%; height: 140px; object-fit: cover; border-radius: 10px; border: 1px solid rgba(154,217,255,.25); margin-bottom: 10px; }
        .zone h3 { font-weight: 900; letter-spacing: .16rem; margin-bottom: 8px; }
        .zone p { color: #cde8ff; font-size: .86rem; line-height: 1.45; }
        .admin-input { width: 100%; border-radius: 8px; padding: 10px; border: 1px solid rgba(154,217,255,.28); background: rgba(0,0,0,.3); color: #fff; margin-top: 10px; }
        .zone-tag { display: inline-flex; align-items: center; gap: 8px; padding: 6px 10px; border-radius: 999px; background: rgba(255,255,255,.05); border: 1px solid rgba(154,217,255,.28); color: #9ad9ff; font-size: .68rem; letter-spacing: .14rem; margin-bottom: 10px; }
        .btn { width: 100%; margin-top: 12px; background: rgba(231,29,54,.2); color: #fff; border: 1px solid #E71D36; border-bottom: 4px solid #8f1322; border-radius: 8px; padding: 11px; font-weight: 900; letter-spacing: .12rem; cursor: pointer; }
        .btn:hover { filter: brightness(1.1); }
        .btn[disabled] { opacity: .45; cursor: not-allowed; filter: none; }
        .tabs { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
        .tab { min-width: 180px; border-radius: 8px; padding: 10px; cursor: pointer; font-weight: 900; letter-spacing: .12rem; border: 1px solid rgba(154,217,255,.3); color: #9ad9ff; background: rgba(255,255,255,.03); }
        .tab.active { color: #fff; border-color: #E71D36; box-shadow: 0 0 14px rgba(231,29,54,.45); }
        .locked::after { content: ""; position: absolute; inset: 0; background: repeating-linear-gradient(0deg, rgba(255,255,255,.08), rgba(255,255,255,.08) 2px, transparent 2px, transparent 4px); animation: static .2s linear infinite; }
        .locked-label { margin-top: 12px; font-size: .76rem; color: #ff8c9a; letter-spacing: .1rem; }
        .thanks-modal { position: fixed; inset: 0; background: rgba(0,0,0,.85); display: grid; place-items: center; z-index: 80; }
         .thanks-shell { width: min(860px, 94vw); padding: 16px; }
         .cmd-flash { animation: redflash .35s linear 6; }
         .protocol { position: fixed; inset: 0; z-index: 90; background: rgba(231,29,54,.2); display: grid; place-items: center; }
         .protocol-box { width: min(520px, 90vw); padding: 20px; text-align: center; border: 1px solid #E71D36; background: rgba(1,22,39,.95); box-shadow: 0 0 30px rgba(231,29,54,.45); }
         @keyframes static { from { transform: translateY(0) } to { transform: translateY(4px) } }
         @keyframes redflash { 50% { filter: saturate(1.6) brightness(1.3); } }
         .scanlines { position: absolute; inset: 0; pointer-events: none; opacity: .18; background: linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,0) 50%, rgba(0,0,0,0.35) 50%, rgba(0,0,0,0.35)); background-size: 100% 4px; z-index: 1; }
      ` }} />

      <div className="scanlines" />

      <section className="glass agent-card">
        <img src={`/perfiles/${(agente?.id || "").charAt(0).toUpperCase() + (agente?.id || "").slice(1)}.jpg`} alt={agente.nombre} style={{ width: 78, height: 78, borderRadius: 10, objectFit: "cover", border: "2px solid #9ad9ff" }} />
        <div>
          <p style={{ color: "#9ad9ff", fontSize: ".7rem", letterSpacing: ".18rem" }}>EXPEDIENTE CLASIFICADO</p>
          <h1 style={{ fontWeight: 900, letterSpacing: ".18rem", fontSize: "1.15rem" }}>{agente.nombre} // {agente.clase || agente.rol || "AGENTE"}</h1>
          <p style={{ color: "#cde8ff", fontSize: ".82rem" }}>Energía Estelar: {xp}/100</p>
          <div className="energy"><span style={{ width: `${Math.min(100, xp)}%` }} /></div>
        </div>
        <div style={{ textAlign: "right" }}>
          <p style={{ color: "#9ad9ff", fontSize: ".7rem", letterSpacing: ".18rem" }}>BANCO GLOBAL</p>
          <p style={{ fontWeight: 900, color: "#ffd166", fontSize: "1.4rem" }}>{coins} 🪙</p>
          <button className="tab" onClick={() => setShowThanks(true)}>VER VIDEO SARA</button>
        </div>
      </section>

      <section className="glass" style={{ padding: 16, marginTop: 14, display: "flex", gap: 12, alignItems: "center" }}>
        <div style={{ flex: 1 }}>
          <p style={{ color: "#9ad9ff", fontSize: ".7rem", letterSpacing: ".18rem" }}>AGENTE ACTIVO</p>
          <h3 style={{ fontWeight: 900, letterSpacing: ".16rem" }}>{playerName || agente?.real || agente?.nombre || "SIN NOMBRE"}</h3>
        </div>
        <div style={{ textAlign: "right" }}>
          <p style={{ color: "#9ad9ff", fontSize: ".7rem", letterSpacing: ".18rem" }}>PUNTUACIÓN GUARDADA</p>
          <p style={{ fontWeight: 900, color: "#ffd166", fontSize: "1.4rem" }}>{score} ⚡</p>
        </div>
      </section>

      <div className="tabs">
        <button className={`tab ${zona === "laboratorio" ? "active" : ""}`} onClick={() => cambiarZona("laboratorio")}>ZONA 1: LABORATORIO</button>
        <button className={`tab ${zona === "brecha" ? "active" : ""}`} onClick={() => cambiarZona("brecha")}>ZONA 2: LA BRECHA</button>
      </div>

      {zona === "laboratorio" && (
        <section className="zone-grid">
          <article className="glass zone">
            <img src="/asignaturas/lengua.jpg" alt="Lengua" className="zone-media" />
            <p className="zone-tag">DOSSIER LINGÜÍSTICO</p>
            <h3>MISIÓN LENGUA</h3>
            <p>Ortografía extrema, verbos, repaso visual y expedientes narrativos con estética VHS.</p>
            <button className="btn arcade" onClick={() => abrirRuta("/dashboard/archivo/lengua")}>ABRIR LABORATORIO LENGUA</button>
          </article>
          <article className="glass zone">
            <img src="/asignaturas/sociales.jpg" alt="Sociales" className="zone-media" />
            <p className="zone-tag">ARCHIVO TERRITORIAL</p>
            <h3>MISIÓN SOCIALES</h3>
            <p>Agua, aire, sectores económicos y comercio con recompensas de Energía Estelar.</p>
            <button className="btn arcade" onClick={() => abrirRuta("/dashboard/archivo/sociales")}>ABRIR LABORATORIO SOCIALES</button>
          </article>
          <article className="glass zone">
            <img src="/asignaturas/mates.jpg" alt="Matemáticas" className="zone-media" />
            <p className="zone-tag">NÚCLEO DE CÁLCULO</p>
            <h3>MISIÓN MATEMÁTICAS</h3>
            <p>Cálculo, lógica y resolución de problemas por niveles.</p>
            <button className="btn arcade" onClick={() => abrirRuta("/dashboard/archivo/matematicas")}>ABRIR LABORATORIO MATEMÁTICAS</button>
          </article>
          <article className="glass zone">
            <img src="/asignaturas/ingles.jpg" alt="Inglés" className="zone-media" />
            <p className="zone-tag">ASIGNATURA DE INGLÉS</p>
            <h3>MISIÓN INGLÉS</h3>
            <p>Vocabulario por niveles, listening, speaking y writing con bonus y cronómetro.</p>
            <button className="btn arcade" onClick={() => abrirRuta("/dashboard/archivo/ingles")}>ABRIR MÓDULO INGLÉS</button>
          </article>
          <article className="glass zone">
            <img src="/asignaturas/deporte.jpg" alt="Deportes" className="zone-media" />
            <p className="zone-tag">ASIGNATURA DEPORTES</p>
            <h3>MISIÓN DEPORTES</h3>
            <p>Deportes explicados, calentamiento guiado y deportista desconocido del día.</p>
            <button className="btn arcade" onClick={() => abrirRuta("/dashboard/archivo/deportes")}>ABRIR MÓDULO DEPORTES</button>
          </article>
          <article className="glass zone">
            <img src="/asignaturas/musica.jpg" alt="Música" className="zone-media" />
            <p className="zone-tag">ASIGNATURA MÚSICA</p>
            <h3>MISIÓN MÚSICA</h3>
            <p>Figuras rítmicas, órgano interactivo, pentagrama, enciclopedia de instrumentos y musicoterapia.</p>
            <button className="btn arcade" onClick={() => abrirRuta("/dashboard/archivo/musica")}>ABRIR MÓDULO MÚSICA</button>
          </article>
          <article className="glass zone">
            <img src="/asignaturas/naturales.jpg" alt="Naturales" className="zone-media" />
            <p className="zone-tag">LABORATORIO BIOLÓGICO</p>
            <h3>MISIÓN NATURALES</h3>
            <p>Aparatos del cuerpo humano, funciones vitales y puzzle para colocar órganos.</p>
            <button className="btn arcade" onClick={() => abrirRuta("/dashboard/archivo/naturales")}>ABRIR MÓDULO NATURALES</button>
          </article>
        </section>
      )}

      {zona === "brecha" && (
        <section className="zone-grid">
          <article className="glass zone">
            <img src="/asignaturas/sociales.jpg" alt="Misión Satelital" className="zone-media" />
            <h3>MISIÓN SATELITAL</h3>
            <p>Sensores térmicos, temperatura en tiempo real y cálculo de medias por localización.</p>
            <button className="btn arcade" onClick={() => abrirRuta("/dashboard/misiones/operacion")}>ABRIR MISIÓN SATELITAL</button>
          </article>
          <article className={`glass zone ${breachUnlocked ? "" : "locked"}`}>
            <h3>PORTAL ÉTICA IA</h3>
            <p>Zona de decisiones críticas sobre IA responsable, privacidad y sesgos algorítmicos.</p>
            {!breachUnlocked ? (
              <p className="locked-label">BLOQUEADA // REQUIERE 100 ENERGÍA ESTELAR</p>
            ) : !adminAuthenticated ? (
              <>
                <p className="locked-label">EDICIÓN BLOQUEADA // SOLO DOCENTE</p>
                <input
                  type="password"
                  value={adminPassword}
                  onChange={(event) => setAdminPassword(event.target.value)}
                  placeholder="Contraseña: guardianes-docente-2026"
                  className="admin-input"
                />
                <button className="btn arcade" disabled={adminLoading} onClick={loginAdmin}>
                  {adminLoading ? "VERIFICANDO..." : "AUTORIZAR DOCENTE"}
                </button>
                {!!adminMessage && <p className="locked-label">{adminMessage}</p>}

                <div style={{ marginTop: "12px", borderTop: "1px dashed rgba(255,255,255,.2)", paddingTop: "10px" }}>
                  <p className="locked-label">¿Olvidaste la contraseña? Usa código de recuperación.</p>
                  <input
                    type="password"
                    value={recoveryCode}
                    onChange={(event) => setRecoveryCode(event.target.value)}
                    placeholder="Código recuperación: restaurar-guardianes-2026"
                    className="admin-input"
                  />
                  <button className="btn" disabled={recoveryLoading} onClick={recoverAdminAccess}>
                    {recoveryLoading ? "RECUPERANDO..." : "RECUPERAR ACCESO DOCENTE"}
                  </button>
                  {!!recoveryMessage && <p className="locked-label">{recoveryMessage}</p>}
                </div>
              </>
            ) : (
              <>
                <p className="zone-tag">ACCESO DOCENTE ACTIVADO</p>
                <button className="btn arcade" onClick={() => abrirRuta("/clasificado")}>ABRIR PANEL DE SUBIDAS</button>
                <button className="btn" disabled={adminLoading} onClick={logoutAdmin}>
                  {adminLoading ? "CERRANDO..." : "CERRAR SESIÓN DOCENTE"}
                </button>
              </>
            )}
          </article>
        </section>
      )}

      {showThanks && (
        <div className="thanks-modal" onClick={() => { audioManager.killSwitch(); setShowThanks(false); }}>
          <div className="glass thanks-shell" onClick={(e) => e.stopPropagation()}>
            <video controls playsInline className="w-full rounded-lg border border-[#E71D36]">
              <source src="/videos/sara.mp4" type="video/mp4" />
            </video>
            <p style={{ marginTop: 10, textAlign: "center", color: "#ffd7de", letterSpacing: ".08rem" }}>
              Gracias, Sara García, por enviarnos este material.
            </p>
          </div>
        </div>
      )}

      {protocolTriggered && (
        <div className="protocol">
          <div className="protocol-box">
            <h2 style={{ fontWeight: 900, color: "#ff7f8e", letterSpacing: ".18rem" }}>PROTOCOLO DE APERTURA</h2>
            <p style={{ margin: "12px 0", color: "#ffe2e7", fontSize: ".92rem" }}>
              Alarma hidráulica activa. Portal de Ética desbloqueado por superar 100 puntos.
            </p>
            <button className="btn arcade" onClick={() => { audioManager.killSwitch(); acknowledgeProtocol(); }}>CONTINUAR</button>
          </div>
        </div>
      )}
    </main>
  );
}
