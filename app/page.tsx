"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Stage = "entrada" | "sintonia" | "acceso";
type AuthMode = "existing" | "new";

type AgentProfile = {
  id: string;
  nombre: string;
  rol: string;
  img: string;
  habilidades: string[];
};

type AgentUser = {
  username: string;
  usernameLower: string;
  passHash: string;
  recoveryHash?: string;
  profileId: string;
  createdAt: number;
};

const USERS_KEY = "ia3000_users_v1";
const ACTIVE_KEY = "ia3000_active_user_v1";

const AGENTS: AgentProfile[] = [
  {
    id: "Axel",
    nombre: "AXEL",
    rol: "ESTRATEGA DE CAMPO",
    img: "/perfiles/Axel.jpg",
    habilidades: ["Comunicacion tactica", "Coordinacion de equipo", "Control de zonas"],
  },
  {
    id: "Cesar",
    nombre: "CESAR",
    rol: "ANALISTA DE SENALES",
    img: "/perfiles/Cesar.jpg",
    habilidades: ["Descifrado rapido", "Lectura de patrones", "Precision numerica"],
  },
  {
    id: "Iris",
    nombre: "IRIS",
    rol: "CRIPTO-INTELIGENCIA",
    img: "/perfiles/Iris.jpg",
    habilidades: ["Sigilo digital", "Contraespionaje", "Intercepcion segura"],
  },
  {
    id: "Kai",
    nombre: "KAI",
    rol: "OPERACIONES TACTICAS",
    img: "/perfiles/Kai.jpg",
    habilidades: ["Movilidad avanzada", "Reaccion bajo presion", "Apoyo ofensivo"],
  },
  {
    id: "Shara",
    nombre: "SHARA",
    rol: "NEXO DE SISTEMAS",
    img: "/perfiles/Shara.jpg",
    habilidades: ["Infiltracion de red", "Ruptura de protocolos", "Diagnostico critico"],
  },
  {
    id: "Zoe",
    nombre: "ZOE",
    rol: "NAVEGACION ESTRATEGICA",
    img: "/perfiles/Zoe.jpg",
    habilidades: ["Rastreo de objetivos", "Orientacion en terreno", "Deteccion de riesgo"],
  },
];

function findAgentById(id: string): AgentProfile {
  return AGENTS.find((a) => a.id === id) || AGENTS[0];
}

export default function GuardianesLanding() {
  const router = useRouter();

  const [stage, setStage] = useState<Stage>("entrada");
  const [mode, setMode] = useState<AuthMode>("existing");
  const [users, setUsers] = useState<AgentUser[]>([]);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [signupRecoveryCode, setSignupRecoveryCode] = useState("");
  const [profileId, setProfileId] = useState<string>(AGENTS[0].id);
  const [showUserRecovery, setShowUserRecovery] = useState(false);
  const [recoveryUser, setRecoveryUser] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [recoveryNewPassword, setRecoveryNewPassword] = useState("");
  const [msg, setMsg] = useState("");

  const transitionVideoRef = useRef<HTMLVideoElement | null>(null);
  const radioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      setUsers(Array.isArray(parsed) ? parsed : []);
    } catch {
      setUsers([]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    return () => {
      stopAndDestroyRadio();
    };
  }, []);

  function initRadio() {
    if (radioRef.current) return;
    const audio = new Audio("/audio/radio.mp3");
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0.26;
    radioRef.current = audio;
  }

  async function playRadio() {
    initRadio();
    try {
      await radioRef.current?.play();
    } catch {
      // Reproduccion bloqueada por navegador hasta nueva interaccion.
    }
  }

  function stopAndDestroyRadio() {
    const audio = radioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    audio.removeAttribute("src");
    audio.load();
    radioRef.current = null;
  }

  async function hashPassword(value: string): Promise<string> {
    const bytes = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    const arr = Array.from(new Uint8Array(digest));
    return arr.map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  async function goToSintonia() {
    setStage("sintonia");
    await playRadio();
    setTimeout(() => {
      transitionVideoRef.current?.play().catch(() => {
        stopAndDestroyRadio();
        setStage("acceso");
      });
    }, 30);
  }

  function endSintonia() {
    stopAndDestroyRadio();
    setStage("acceso");
  }

  async function handleAuthSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMsg("");

    const cleanUser = username.trim();
    if (!cleanUser || !password) {
      setMsg("Completa usuario y contrasena.");
      return;
    }

    const usernameLower = cleanUser.toLowerCase();
    const passHash = await hashPassword(password);

    if (mode === "existing") {
      const found = users.find((u) => u.usernameLower === usernameLower);
      if (!found || found.passHash !== passHash) {
        setMsg("Credenciales invalidas.");
        return;
      }
      activateUser(found);
      return;
    }

    const exists = users.some((u) => u.usernameLower === usernameLower);
    if (exists) {
      setMsg("Ese usuario ya existe. Usa 'Entrar con tu agente'.");
      return;
    }

    if (!signupRecoveryCode.trim()) {
      setMsg("Define un código de recuperación para poder restaurar la contraseña.");
      return;
    }

    const recoveryHash = await hashPassword(signupRecoveryCode.trim().toLowerCase());

    const created: AgentUser = {
      username: cleanUser,
      usernameLower,
      passHash,
      recoveryHash,
      profileId,
      createdAt: Date.now(),
    };

    setUsers((prev) => [...prev, created]);
    activateUser(created);
  }

  async function handleUserRecovery() {
    setMsg("");

    const cleanUser = recoveryUser.trim();
    const cleanCode = recoveryCode.trim().toLowerCase();
    const cleanPassword = recoveryNewPassword.trim();

    if (!cleanUser || !cleanCode || !cleanPassword) {
      setMsg("Completa usuario, código de recuperación y nueva contraseña.");
      return;
    }

    const usernameLower = cleanUser.toLowerCase();
    const index = users.findIndex((u) => u.usernameLower === usernameLower);

    if (index === -1) {
      setMsg("No existe ese usuario.");
      return;
    }

    const codeHash = await hashPassword(cleanCode);
    const legacyCodeOk = cleanCode === "restaurar-usuario-2026";
    const storedRecoveryHash = users[index].recoveryHash;
    const isRecoveryValid = storedRecoveryHash ? storedRecoveryHash === codeHash : legacyCodeOk;

    if (!isRecoveryValid) {
      setMsg("Código de recuperación inválido.");
      return;
    }

    const newPassHash = await hashPassword(cleanPassword);
    setUsers((prev) =>
      prev.map((u, i) =>
        i === index
          ? {
              ...u,
              passHash: newPassHash,
              recoveryHash: storedRecoveryHash || codeHash,
            }
          : u
      )
    );

    setUsername(cleanUser);
    setPassword("");
    setShowUserRecovery(false);
    setRecoveryUser("");
    setRecoveryCode("");
    setRecoveryNewPassword("");
    setMsg("Contraseña restablecida. Ya puedes entrar con tu agente.");
    setMode("existing");
  }

  function activateUser(user: AgentUser) {
    const profile = findAgentById(user.profileId);

    localStorage.setItem(ACTIVE_KEY, user.usernameLower);
    localStorage.setItem("guardianes_nombre", user.username);
    localStorage.setItem("guardianes_agente", user.profileId);
    localStorage.setItem("guardianes_score", localStorage.getItem("guardianes_score") || "0");

    localStorage.setItem(
      "agente_activo",
      JSON.stringify({
        id: profile.id,
        nombre: user.username,
        rol: profile.rol,
        clase: "AGENTE",
      })
    );

    stopAndDestroyRadio();
    router.push("/dashboard");
  }

  const selectedProfile = findAgentById(profileId);

  return (
    <main className="shell">
      {stage === "entrada" && (
        <section className="screen entrada-screen active-screen">
          <div className="entrada-box">
            <p className="top-red">CENTRO DE MANDO</p>
            <h1 className="main-red">ATENCION, HAS SIDO SELECCIONADO PARA SER UN AGENTE SECRETO DE IA 3000</h1>
            <p className="sub-red">PULSA ENTRAR PARA ACCEDER A LA AGENCIA</p>
            <button className="btn-red" onClick={goToSintonia} type="button">
              ENTRAR
            </button>
          </div>
        </section>
      )}

      {stage === "sintonia" && (
        <section className="screen video-screen active-screen">
          <video
            ref={transitionVideoRef}
            className="transition-video"
            playsInline
            preload="auto"
            autoPlay
            onEnded={endSintonia}
            onError={endSintonia}
          >
            <source src="/videos/akadarce.mp4" type="video/mp4" />
          </video>
          <button className="skip-btn" type="button" onClick={endSintonia}>
            SALTAR
          </button>
        </section>
      )}

      {stage === "acceso" && (
        <section className="screen acceso-screen active-screen">
          <div className="acceso-panel">
            <h2 className="panel-title">IDENTIFICACION DE AGENTE</h2>

            <div className="mode-row">
              <button
                type="button"
                className={`mode-btn ${mode === "existing" ? "active" : ""}`}
                onClick={() => setMode("existing")}
              >
                ENTRAR CON TU AGENTE
              </button>
              <button
                type="button"
                className={`mode-btn ${mode === "new" ? "active" : ""}`}
                onClick={() => setMode("new")}
              >
                CREAR AGENTE NUEVO
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="auth-form" autoComplete="off">
              <label>
                USUARIO
                <input value={username} onChange={(e) => setUsername(e.target.value)} maxLength={24} />
              </label>
              <label>
                CONTRASENA
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} maxLength={64} />
              </label>

              {mode === "new" && (
                <>
                  <label>
                    PERSONAJE
                    <select value={profileId} onChange={(e) => setProfileId(e.target.value)}>
                      {AGENTS.map((agent) => (
                        <option value={agent.id} key={agent.id}>
                          {agent.nombre}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    CODIGO DE RECUPERACION
                    <input
                      value={signupRecoveryCode}
                      onChange={(e) => setSignupRecoveryCode(e.target.value)}
                      maxLength={64}
                      placeholder="Ejemplo: mi-pista-secreta"
                    />
                  </label>

                  <div className="profile-preview">
                    <img src={selectedProfile.img} alt={selectedProfile.nombre} />
                    <div>
                      <p className="agent-name">{selectedProfile.nombre}</p>
                      <p className="agent-role">{selectedProfile.rol}</p>
                      <p className="abilities-title">HABILIDADES</p>
                      <ul className="abilities-list">
                        {selectedProfile.habilidades.map((habilidad) => (
                          <li key={habilidad}>{habilidad}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </>
              )}

              <button className="btn-red" type="submit">
                {mode === "existing" ? "ACCEDER" : "CREAR Y ACCEDER"}
              </button>
            </form>

            {msg && <p className="warn-msg">{msg}</p>}

            <div className="recover-box">
              <button
                type="button"
                className="recover-toggle"
                onClick={() => setShowUserRecovery((prev) => !prev)}
              >
                {showUserRecovery ? "OCULTAR RECUPERACION" : "OLVIDE MI CONTRASENA"}
              </button>

              {showUserRecovery && (
                <div className="recover-panel">
                  <label>
                    USUARIO
                    <input value={recoveryUser} onChange={(e) => setRecoveryUser(e.target.value)} maxLength={24} />
                  </label>
                  <label>
                    CODIGO DE RECUPERACION
                    <input type="password" value={recoveryCode} onChange={(e) => setRecoveryCode(e.target.value)} maxLength={64} />
                  </label>
                  <label>
                    NUEVA CONTRASENA
                    <input type="password" value={recoveryNewPassword} onChange={(e) => setRecoveryNewPassword(e.target.value)} maxLength={64} />
                  </label>
                  <button type="button" className="mode-btn active" onClick={handleUserRecovery}>
                    RESTABLECER CONTRASENA
                  </button>
                  <p className="recover-note">
                    Cuentas antiguas sin código pueden usar una vez: restaurar-usuario-2026
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <style jsx>{`
        .shell {
          min-height: 100vh;
          background: #020204;
          color: #ffd7df;
          overflow-x: hidden;
          position: relative;
          font-family: "Times New Roman", serif;
        }

        .shell::before {
          content: "";
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 1;
          opacity: 0.22;
          background: repeating-linear-gradient(
            0deg,
            rgba(0, 0, 0, 0.42),
            rgba(0, 0, 0, 0.42) 1px,
            transparent 1px,
            transparent 3px
          );
        }

        .screen {
          display: none;
          min-height: 100vh;
          position: relative;
          z-index: 2;
        }

        .active-screen {
          display: flex;
        }

        .entrada-screen {
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 24px;
          background: radial-gradient(circle at 50% -25%, rgba(157, 0, 20, 0.25), transparent 46%), #010102;
        }

        .entrada-box {
          width: min(100%, 900px);
          display: grid;
          gap: 16px;
        }

        .top-red {
          color: #f5f7ff;
          text-shadow: 0 0 10px rgba(255, 255, 255, 0.28);
          letter-spacing: 0.32em;
          font-size: clamp(0.86rem, 1.5vw, 1.1rem);
          text-transform: uppercase;
        }

        .main-red {
          color: #ff224b;
          text-shadow: 0 0 12px rgba(255, 34, 75, 0.46);
          text-transform: uppercase;
          font-style: italic;
          letter-spacing: 0.05em;
          line-height: 1.25;
          font-size: clamp(1.4rem, 3.2vw, 2.8rem);
        }

        .sub-red {
          color: #f5f7ff;
          text-shadow: 0 0 8px rgba(255, 255, 255, 0.18);
          letter-spacing: 0.18em;
          text-transform: uppercase;
          font-size: clamp(0.88rem, 1.6vw, 1.14rem);
        }

        .btn-red {
          margin: 6px auto 0;
          border: 1px solid rgba(255, 38, 76, 0.85);
          background: linear-gradient(150deg, rgba(255, 39, 78, 0.2), rgba(255, 39, 78, 0.4));
          color: #fff;
          border-radius: 999px;
          padding: 12px 24px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          cursor: pointer;
          font-weight: 700;
          box-shadow: 0 0 16px rgba(255, 39, 78, 0.4);
        }

        .btn-red:hover {
          box-shadow: 0 0 24px rgba(255, 39, 78, 0.65);
        }

        .video-screen {
          align-items: center;
          justify-content: center;
          background: #000;
          overflow: hidden;
        }

        .transition-video {
          width: 100%;
          height: 100vh;
          object-fit: cover;
          display: block;
        }

        .skip-btn {
          position: absolute;
          bottom: 22px;
          right: 22px;
          border: 1px solid rgba(255, 255, 255, 0.5);
          background: rgba(0, 0, 0, 0.5);
          color: #ffd7df;
          padding: 8px 14px;
          letter-spacing: 0.13em;
          text-transform: uppercase;
          cursor: pointer;
          border-radius: 8px;
        }

        .acceso-screen {
          align-items: center;
          justify-content: center;
          padding: 22px;
          background: radial-gradient(circle at 15% -10%, rgba(255, 42, 79, 0.16), transparent 40%),
            radial-gradient(circle at 100% 0%, rgba(70, 228, 255, 0.12), transparent 34%),
            #05060a;
        }

        .acceso-panel {
          width: min(100%, 760px);
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: rgba(7, 8, 13, 0.86);
          border-radius: 16px;
          padding: 18px;
          box-shadow: 0 16px 32px rgba(0, 0, 0, 0.45);
        }

        .panel-title {
          color: #ff6f88;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          font-size: clamp(1.05rem, 1.9vw, 1.52rem);
          margin-bottom: 14px;
        }

        .mode-row {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          margin-bottom: 12px;
        }

        .mode-btn {
          border: 1px solid rgba(255, 255, 255, 0.2);
          background: rgba(255, 255, 255, 0.05);
          color: #e7f6ff;
          border-radius: 999px;
          padding: 9px 12px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          cursor: pointer;
          font-size: 0.8rem;
        }

        .mode-btn.active {
          border-color: rgba(255, 39, 78, 0.85);
          background: rgba(255, 39, 78, 0.2);
          box-shadow: 0 0 14px rgba(255, 39, 78, 0.4);
        }

        .auth-form {
          display: grid;
          gap: 12px;
        }

        .auth-form label {
          display: grid;
          gap: 8px;
          font-size: 0.84rem;
          letter-spacing: 0.08em;
          color: #9bdfff;
          text-transform: uppercase;
        }

        .auth-form input,
        .auth-form select {
          border: 1px solid rgba(255, 255, 255, 0.2);
          background: rgba(0, 0, 0, 0.45);
          color: #ffe9ed;
          border-radius: 10px;
          padding: 11px 12px;
          outline: none;
        }

        .auth-form input:focus,
        .auth-form select:focus {
          border-color: rgba(255, 39, 78, 0.8);
          box-shadow: 0 0 12px rgba(255, 39, 78, 0.35);
        }

        .profile-preview {
          display: grid;
          grid-template-columns: 92px 1fr;
          gap: 10px;
          align-items: center;
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.03);
          padding: 8px;
        }

        .profile-preview img {
          width: 92px;
          height: 92px;
          object-fit: cover;
          object-position: center;
          display: block;
          border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .agent-name {
          color: #ff8ca2;
          letter-spacing: 0.11em;
          text-transform: uppercase;
          font-weight: 700;
          margin: 0;
        }

        .agent-role {
          color: #b7dcf0;
          margin-top: 4px;
          font-size: 0.84rem;
        }

        .abilities-title {
          margin-top: 10px;
          color: #ff8ca2;
          font-size: 0.75rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          font-weight: 700;
        }

        .abilities-list {
          margin-top: 6px;
          padding-left: 16px;
          color: #e8f6ff;
          font-size: 0.82rem;
          line-height: 1.45;
        }

        .warn-msg {
          margin-top: 10px;
          color: #ffd36a;
          min-height: 1.2rem;
        }

        .recover-box {
          margin-top: 14px;
          border-top: 1px dashed rgba(255, 255, 255, 0.2);
          padding-top: 12px;
        }

        .recover-toggle {
          border: 1px solid rgba(80, 227, 255, 0.45);
          background: rgba(80, 227, 255, 0.1);
          color: #c8f5ff;
          border-radius: 10px;
          padding: 9px 12px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          cursor: pointer;
          font-size: 0.78rem;
        }

        .recover-panel {
          margin-top: 10px;
          display: grid;
          gap: 10px;
        }

        .recover-note {
          color: #ffe6ad;
          font-size: 0.78rem;
          line-height: 1.35;
          margin: 0;
        }

        @media (max-width: 640px) {
          .profile-preview {
            grid-template-columns: 1fr;
          }

          .profile-preview img {
            width: 100%;
            height: 200px;
          }
        }
      `}</style>
    </main>
  );
}
