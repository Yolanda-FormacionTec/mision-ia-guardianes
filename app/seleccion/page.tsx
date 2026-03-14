"use client";
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';

export default function SeleccionAgente() {
  const router = useRouter();
  const [agenteModal, setAgenteModal] = useState<any>(null);
  const audioCtx = useRef<AudioContext | null>(null);

  const agentes = [
    { id: 'shara', nombre: 'SHARA', rol: 'HACKER DE SECRETOS', bio: 'Lee códigos prohibidos. Ha hackeado sistemas del revés.', color: '#ff0000', misiones: 42, stats: { instinto: 5, hackeo: 5, valor: 3 } },
    { id: 'iris', nombre: 'IRIS', rol: 'ESCUDO FANTASMA', bio: 'Invisible ante el radar. Protege al equipo desde las sombras.', color: '#00ccff', misiones: 28, stats: { sigilo: 5, defensa: 5, misterio: 4 } },
    { id: 'zoe', nombre: 'ZOE', rol: 'RASTREADORA', bio: 'Huele el peligro antes de que ocurra. Guía del Amazonas.', color: '#00ff00', misiones: 35, stats: { rastreo: 5, valentia: 4, instinto: 5 } },
    { id: 'cesar', nombre: 'CÉSAR', rol: 'EL DESCIFRADOR', bio: 'Cerebro nivel PS5. No hay acertijo que se le resista.', color: '#00ffff', misiones: 51, stats: { inteligencia: 5, vision: 4, calculo: 5 } },
    { id: 'axel', nombre: 'AXEL', rol: 'LA VOZ', bio: 'Sus palabras abren puertas blindadas. Maestro de la lengua.', color: '#ff8c00', misiones: 19, stats: { carisma: 5, engaño: 4, mensajes: 5 } },
    { id: 'kai', nombre: 'KAI', rol: 'MAESTRO SOMBRA', bio: 'Si algo está oculto en el mapa, Kai lo encontrará primero.', color: '#8a2be2', misiones: 33, stats: { velocidad: 5, sigilo: 5, memoria: 4 } },
  ];

  const ejecutarGlitch = () => {
    if (!audioCtx.current) audioCtx.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    const ctx = audioCtx.current;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    source.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  };

  const procesarVinculo = (agente: any) => {
    // Si el navegador bloquea los prompt, esto es lo que hacía que "no condujera a nada". 
    // He añadido un try-catch para asegurar que la redirección funcione siempre.
    try {
      const clase = prompt("¿UNIDAD A o UNIDAD B?")?.toUpperCase() || "A";
      const nombreReal = prompt("Introduce tu NOMBRE REAL:") || "Agente";
      const pass = prompt("Crea tu CLAVE DE ACCESO:") || "1234";

      const user = { ...agente, real: nombreReal, clase, pass };
      
      const db = JSON.parse(localStorage.getItem('usuarios_akadarce') || '[]');
      db.push(user);
      localStorage.setItem('usuarios_akadarce', JSON.stringify(db));
      localStorage.setItem('agente_activo', JSON.stringify(user));
      
      // Redirigir al Dashboard
      router.push('/dashboard');
    } catch (error) {
      console.error("Error al vincular:", error);
      alert("Hubo un error, pero te redirigimos al panel.");
      localStorage.setItem('agente_activo', JSON.stringify(agente));
      router.push('/dashboard');
    }
  };

  return (
    <>
      {/* TUS ESTILOS ORIGINALES INCRUSTADOS PARA QUE NO SE ROMPAN NUNCA MÁS */}
      <style dangerouslySetInnerHTML={{__html: `
        .stranger-container { background-color: #050505; min-height: 100vh; color: white; font-family: monospace; position: relative; display: flex; flex-direction: column; align-items: center; padding: 40px 20px; }
        .radar-bg { position: absolute; top: 0; left: 0; width: 100%; height: 100%; opacity: 0.1; pointer-events: none; background: radial-gradient(circle at center, transparent 0%, #000 100%), repeating-linear-gradient(0deg, transparent, transparent 20px, #00ffff 21px); z-index: 0; }
        .selection-header { position: relative; z-index: 10; text-align: center; margin-bottom: 40px; }
        .glitch-title { font-size: 3rem; font-weight: 900; font-style: italic; color: #00ffff; letter-spacing: 5px; text-transform: uppercase; text-shadow: 0 0 10px rgba(0,255,255,0.5); margin-bottom: 10px; }
        .subtitle { font-size: 1rem; font-weight: bold; color: white; letter-spacing: 2px; text-transform: uppercase; }
        .agents-grid-compact { position: relative; z-index: 10; display: grid; grid-template-columns: repeat(3, 1fr); gap: 30px; max-width: 800px; width: 100%; }
        @media (max-width: 768px) { .agents-grid-compact { grid-template-columns: repeat(2, 1fr); } }
        .agent-mini-card { display: flex; flex-direction: column; align-items: center; cursor: pointer; transition: transform 0.2s; }
        .agent-mini-card:hover { transform: scale(1.05); }
        .img-frame { width: 110px; height: 110px; border: 3px solid; border-radius: 8px; overflow: hidden; margin-bottom: 15px; background: #111; }
        .img-frame img { width: 100%; height: 100%; object-fit: cover; filter: grayscale(100%); transition: filter 0.3s; }
        .agent-mini-card:hover .img-frame img { filter: grayscale(0%); }
        .agent-mini-card h3 { font-size: 1.1rem; font-weight: 900; letter-spacing: 2px; text-transform: uppercase; margin: 0; }
        .modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.85); display: flex; align-items: center; justify-content: center; z-index: 100; backdrop-filter: blur(4px); }
        .modal-content-fixed { background: #0b1221; max-width: 700px; width: 90%; border-radius: 12px; position: relative; display: flex; flex-direction: row; overflow: hidden; border: 1px solid #1a2642; box-shadow: 0 20px 50px rgba(0,0,0,0.5); }
        @media (max-width: 600px) { .modal-content-fixed { flex-direction: column; } }
        .close-btn { position: absolute; top: 10px; right: 15px; font-size: 28px; color: #888; background: none; border: none; cursor: pointer; z-index: 10; }
        .close-btn:hover { color: white; }
        .side-left { width: 40%; background: rgba(0,0,0,0.5); padding: 30px; display: flex; flex-direction: column; align-items: center; justify-content: center; border-right: 1px solid #1a2642; }
        .modal-avatar { width: 140px; height: 140px; border-radius: 50%; object-fit: cover; border: 4px solid; margin-bottom: 15px; }
        .side-left h2 { font-size: 2rem; font-weight: 900; font-style: italic; margin: 0; letter-spacing: 2px; }
        .side-right { width: 60%; padding: 30px; display: flex; flex-direction: column; justify-content: center; }
        .role-title { font-size: 1.2rem; font-weight: 900; color: white; letter-spacing: 2px; margin-bottom: 10px; }
        .bio-desc { font-size: 0.85rem; color: #aaa; font-style: italic; margin-bottom: 30px; line-height: 1.5; }
        .connect-btn { padding: 15px; border: none; border-radius: 6px; font-weight: 900; font-size: 1rem; letter-spacing: 2px; color: black; cursor: pointer; text-transform: uppercase; transition: transform 0.2s; }
        .connect-btn:hover { transform: scale(1.02); }
      `}} />

      <main className="stranger-container">
        <div className="radar-bg"></div>
        
        <header className="selection-header">
          <h1 className="glitch-title">Protocolo de igualdad activado</h1>
          {/* EL TEXTO EXACTO QUE ME HAS PEDIDO */}
          <h2 className="subtitle">ELIGE TU PERFIL DE AGENTE PARA ACCEDER A LAS MISIONES</h2>
        </header>

        <div className="agents-grid-compact">
          {agentes.map(a => (
            <div key={a.id} className="agent-mini-card" onClick={() => { ejecutarGlitch(); setAgenteModal(a); }}>
              <div className="img-frame" style={{ borderColor: a.color }}>
                <img src={`/${a.id}.jpg`} alt={a.nombre} />
              </div>
              <h3 style={{ color: a.color }}>{a.nombre}</h3>
            </div>
          ))}
        </div>

        {agenteModal && (
          <div className="modal-overlay">
            <div className="modal-content-fixed" style={{ borderTop: `5px solid ${agenteModal.color}` }}>
              <button className="close-btn" onClick={() => setAgenteModal(null)}>×</button>
              
              <div className="side-left">
                <img src={`/${agenteModal.id}.jpg`} alt={agenteModal.nombre} className="modal-avatar" style={{ borderColor: agenteModal.color }} />
                <h2 style={{ color: agenteModal.color }}>{agenteModal.nombre}</h2>
              </div>
              
              <div className="side-right">
                <h3 className="role-title">{agenteModal.rol}</h3>
                <p className="bio-desc">"{agenteModal.bio}"</p>
                <button 
                  className="connect-btn" 
                  style={{ backgroundColor: agenteModal.color, boxShadow: `0 0 15px ${agenteModal.color}80` }}
                  onClick={() => procesarVinculo(agenteModal)}
                >
                  VINCULAR PERFIL
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}