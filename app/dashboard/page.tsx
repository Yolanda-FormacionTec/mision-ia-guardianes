"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
  const router = useRouter();
  const [agente, setAgente] = useState<any>(null);

  // LÓGICA INTACTA: Recuperación del perfil del agente
  useEffect(() => {
    const datos = localStorage.getItem('agente_activo');
    if (datos) {
      setAgente(JSON.parse(datos));
    } else {
      router.push('/seleccion');
    }
  }, [router]);

  // Pantalla de carga mientras se obtienen los datos
  if (!agente) {
    return (
      <div className="h-screen w-screen bg-[#050508] text-[#00e5ff] flex items-center justify-center font-mono text-2xl animate-pulse tracking-[10px]">
        ENLAZANDO CON SERVIDOR CENTRAL...
      </div>
    );
  }

  return (
    <main className="stx-dashboard-wrapper p-4 md:p-10 min-h-screen overflow-x-hidden">
      
      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* =========================================
            CABECERA: DATOS DEL AGENTE
            ========================================= */}
        <header className="stx-header-panel">
           <div>
             <h1 className="text-3xl md:text-5xl font-black text-white tracking-[4px] uppercase stx-title-glitch drop-shadow-[0_0_8px_rgba(0,229,255,0.3)]">
               CUARTEL GENERAL
             </h1>
             <p className="text-gray-400 text-xs md:text-sm tracking-widest mt-2 uppercase">
               Red Segura // Enlace Estable
             </p>
           </div>
           
           <div className="stx-avatar-box">
              <div className="text-right hidden sm:block">
                <p className="text-[#00e5ff] font-black text-sm uppercase tracking-widest">{agente.nombre}</p>
                <p className="text-gray-400 text-[10px] font-bold uppercase">AGENTE // {agente.clase}</p>
              </div>
              <img src={`/${agente.id}.jpg`} alt={agente.nombre} className="stx-avatar-img" />
           </div>
        </header>

        {/* =========================================
            SECCIÓN 1: ARCHIVOS DE MATERIAS
            ========================================= */}
        <section className="mb-14">
          <h2 className="text-lg text-white font-black tracking-widest uppercase mb-6 flex items-center gap-3 drop-shadow-md">
            <span className="w-2 h-2 bg-[#00e5ff] rounded-full shadow-[0_0_10px_#00e5ff]"></span>
            ARCHIVOS DE MATERIAS
          </h2>
          
          <div className="stx-grid-asignaturas">
            
            {/* LENGUA (AHORA ENLAZADA A LA MISIÓN ARCADE CON SU COLOR TEMÁTICO) */}
            <div className="stx-card-asignatura group stx-card-purple" onClick={() => router.push('/dashboard/archivo/lengua')}>
               <img src="/subjects/lengua.jpg" alt="Lengua" className="stx-img-asignatura stx-img-purple" onError={(e) => e.currentTarget.src = 'https://via.placeholder.com/300x300/111/8b5cf6?text=LENGUA'} />
               <div className="stx-label-asignatura stx-label-purple">LENGUA</div>
            </div>

            {/* MATEMÁTICAS (Pendiente de ruta) */}
            <div className="stx-card-asignatura group" onClick={() => router.push('#')}>
               <img src="/subjects/mates.jpg" alt="Matemáticas" className="stx-img-asignatura" onError={(e) => e.currentTarget.src = 'https://via.placeholder.com/300x300/111/00e5ff?text=MATE'} />
               <div className="stx-label-asignatura">MATEMÁTICAS</div>
            </div>
            
            {/* NATURALES (Pendiente de ruta) */}
            <div className="stx-card-asignatura group" onClick={() => router.push('#')}>
               <img src="/subjects/naturales.jpg" alt="Naturales" className="stx-img-asignatura" onError={(e) => e.currentTarget.src = 'https://via.placeholder.com/300x300/111/00e5ff?text=NATURALES'} />
               <div className="stx-label-asignatura">NATURALES</div>
            </div>

            {/* INGLÉS (Pendiente de ruta) */}
            <div className="stx-card-asignatura group" onClick={() => router.push('#')}>
               <img src="/subjects/ingles.jpg" alt="Inglés" className="stx-img-asignatura" onError={(e) => e.currentTarget.src = 'https://via.placeholder.com/300x300/111/00e5ff?text=INGLES'} />
               <div className="stx-label-asignatura">INGLÉS</div>
            </div>

            {/* SOCIALES (Misión Completada) */}
            <div className="stx-card-asignatura group stx-card-purple" onClick={() => router.push('/dashboard/archivo/sociales')}>
               <img src="/subjects/sociales.jpg" alt="Sociales" className="stx-img-asignatura stx-img-purple" onError={(e) => e.currentTarget.src = 'https://via.placeholder.com/300x300/111/8b5cf6?text=SOCIALES'} />
               <div className="stx-label-asignatura stx-label-purple">SOCIALES</div>
            </div>

          </div>
        </section>

        {/* =========================================
            SECCIÓN 2: MISIONES DE CAMPO
            ========================================= */}
        <section>
          <h2 className="text-lg text-white font-black tracking-widest uppercase mb-6 flex items-center gap-3 drop-shadow-md">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_red]"></span>
            MISIONES DE CAMPO
          </h2>

          <div className="stx-grid-misiones">
             
             {/* MISIÓN 1: COPÉRNICO */}
             <div className="stx-card-mision mision-cyan group max-w-2xl">
                <div>
                  <div className="text-[#00e5ff] font-black text-3xl mb-3 opacity-80 group-hover:opacity-100 transition-opacity">01</div>
                  <h2 className="text-xl font-black text-white mb-2 uppercase tracking-widest">OPERACIÓN SATÉLITE</h2>
                  <p className="text-sm text-gray-400 italic leading-relaxed">
                    Conexión directa con radar Copernicus. Rastrea temperaturas y calcula la media aritmética para prever anomalías climáticas críticas.
                  </p>
                </div>
                <button 
                  onClick={() => router.push('/dashboard/misiones/operacion')} 
                  className="stx-btn stx-btn-cyan"
                >
                  INICIAR MISIÓN
                </button>
             </div>

          </div>
        </section>

      </div>

      {/* =========================================
          ESTILOS CSS BLINDADOS
          ========================================= */}
      <style dangerouslySetInnerHTML={{__html: `
        .stx-dashboard-wrapper {
          background-color: #050508;
          background-image: 
            radial-gradient(circle at 50% 0%, rgba(0, 229, 255, 0.05) 0%, transparent 60%),
            linear-gradient(rgba(15, 15, 20, 0.8) 1px, transparent 1px),
            linear-gradient(90deg, rgba(15, 15, 20, 0.8) 1px, transparent 1px);
          background-size: 100% 100%, 30px 30px, 30px 30px;
          font-family: monospace;
        }

        .stx-header-panel {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: center;
          gap: 1.5rem;
          border-bottom: 2px solid rgba(0, 229, 255, 0.2);
          padding-bottom: 1.5rem;
          margin-bottom: 2.5rem;
        }

        .stx-avatar-box {
          display: flex;
          align-items: center;
          gap: 1.2rem;
          background: rgba(0, 0, 0, 0.6);
          border: 1px solid rgba(0, 229, 255, 0.3);
          padding: 0.75rem 1.2rem;
          border-radius: 8px;
          box-shadow: 0 0 15px rgba(0, 229, 255, 0.05);
          backdrop-filter: blur(4px);
        }

        .stx-avatar-img {
          width: 65px;
          height: 65px;
          object-fit: cover;
          border-radius: 6px;
          border: 2px solid #00e5ff;
          box-shadow: 0 0 10px rgba(0, 229, 255, 0.4);
          filter: contrast(110%) saturate(90%);
        }

        .stx-grid-asignaturas {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 1.5rem;
          justify-items: center;
        }

        .stx-card-asignatura {
          width: 100%;
          max-width: 200px;
          aspect-ratio: 1 / 1;
          background: #000;
          border: 2px solid #1e293b;
          border-radius: 8px;
          overflow: hidden;
          position: relative;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 5px 15px rgba(0,0,0,0.8);
        }

        .stx-card-asignatura:hover {
          border-color: #00e5ff;
          box-shadow: 0 0 20px rgba(0, 229, 255, 0.4), inset 0 0 10px rgba(0, 229, 255, 0.2);
          transform: translateY(-4px);
        }

        /* Variación Temática: PURPLE (Para Lengua y Sociales) */
        .stx-card-purple:hover {
          border-color: #8b5cf6 !important;
          box-shadow: 0 0 20px rgba(139, 92, 246, 0.4), inset 0 0 10px rgba(139, 92, 246, 0.2) !important;
        }
        .stx-card-purple:hover .stx-label-purple {
          border-top-color: rgba(139, 92, 246, 0.5);
          color: #8b5cf6;
        }

        .stx-img-asignatura {
          width: 100%;
          height: 100%;
          object-fit: cover;
          filter: grayscale(40%) brightness(0.8) contrast(120%);
          transition: all 0.3s ease;
        }

        .stx-card-asignatura:hover .stx-img-asignatura {
          filter: grayscale(0%) brightness(1) contrast(110%);
          transform: scale(1.05);
        }

        .stx-label-asignatura {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          background: rgba(0, 0, 0, 0.85);
          color: #00e5ff;
          font-weight: 900;
          text-align: center;
          padding: 0.6rem;
          font-size: 0.85rem;
          letter-spacing: 2px;
          text-transform: uppercase;
          backdrop-filter: blur(4px);
          border-top: 1px solid rgba(0, 229, 255, 0.3);
          transition: all 0.3s ease;
        }
        
        .stx-label-purple {
          color: #8b5cf6;
          border-top: 1px solid rgba(139, 92, 246, 0.3);
        }

        .stx-grid-misiones {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 2rem;
        }

        .stx-card-mision {
          background: rgba(10, 15, 25, 0.9);
          border: 1px solid #1e293b;
          border-radius: 12px;
          padding: 2rem;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
          box-shadow: 0 10px 30px rgba(0,0,0,0.5);
        }

        .stx-card-mision::before {
          content: '';
          position: absolute;
          top: 0; left: 0; width: 4px; height: 100%;
          background: #334155;
          transition: background 0.3s ease;
        }

        .stx-card-mision.mision-cyan:hover {
          border-color: rgba(0, 229, 255, 0.5);
          box-shadow: 0 10px 40px rgba(0, 229, 255, 0.15);
        }
        .stx-card-mision.mision-cyan:hover::before { background: #00e5ff; }

        .stx-btn {
          width: 100%;
          min-height: 50px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-family: monospace;
          font-weight: 900;
          font-size: 0.9rem;
          letter-spacing: 3px;
          text-transform: uppercase;
          border-radius: 6px;
          transition: all 0.2s ease;
          cursor: pointer;
          margin-top: 2rem;
        }

        .stx-btn-cyan {
          background: rgba(0, 229, 255, 0.05);
          color: #00e5ff;
          border: 1px solid rgba(0, 229, 255, 0.5);
        }
        .stx-btn-cyan:hover {
          background: rgba(0, 229, 255, 0.2);
          box-shadow: 0 0 20px rgba(0, 229, 255, 0.3), inset 0 0 10px rgba(0, 229, 255, 0.2);
          text-shadow: 0 0 5px #00e5ff;
        }

        .stx-title-glitch {
          text-shadow: 2px 0 0 rgba(255, 0, 60, 0.5), -2px 0 0 rgba(0, 229, 255, 0.5);
        }
      `}} />
    </main>
  );
}