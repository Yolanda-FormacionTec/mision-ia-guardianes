"use client";
import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function IndexPage() {
  const router = useRouter();

  // REFERENCIA AL VÍDEO
  const videoRef = useRef<HTMLVideoElement>(null);

  // AUTOPLAY SIN ERRORES
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const tryPlay = async () => {
      try {
        await v.play(); // Fuerza la reproducción sin warnings
      } catch (e) {
        // Si el navegador lo bloquea, esperamos a un clic
        const resume = () => {
          v.play();
          window.removeEventListener("click", resume);
        };
        window.addEventListener("click", resume);
      }
    };

    tryPlay();
  }, []);

  // Función de Autenticación para Profesores
  const accederClasificado = () => {
    const password = prompt("SISTEMA CERRADO.\nIntroduce el código de autorización de Nivel Dios:");
    
    if (password === "akadarce123") {
      alert("CÓDIGO ACEPTADO. Bienvenido al sistema central, Agente Autorizado.");
    } else if (password !== null) {
      alert("ACCESO DENEGADO. Protocolo de ciberseguridad activado. Intento registrado.");
    }
  };

  const accederPerfiles = () => {
    router.push('/seleccion');
  };

  return (
    <main className="relative w-screen h-screen bg-black overflow-hidden font-mono text-white flex flex-col items-center justify-center">
      
      {/* VÍDEO DE FONDO SIN ERRORES */}
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0 opacity-40 brightness-50 contrast-125 saturate-50"
      >
        <source src="/akadarce.mp4" type="video/mp4" />
        Tu navegador no soporta el formato de vídeo.
      </video>

      {/* EFECTOS */}
      <div className="idx-scanlines absolute inset-0 z-10 pointer-events-none opacity-30"></div>
      <div className="absolute inset-0 z-10 pointer-events-none shadow-[inset_0_0_150px_rgba(0,0,0,1)]"></div>
      <div className="absolute inset-0 z-10 pointer-events-none bg-red-900/10 mix-blend-overlay animate-pulse"></div>

      {/* CONTENIDO CENTRAL */}
      <div className="relative z-20 flex flex-col items-center justify-center w-full px-4">
        
        <div className="mb-16 text-center">
          <p className="text-red-500 font-black tracking-[10px] text-xs md:text-sm animate-pulse drop-shadow-[0_0_8px_rgba(255,0,0,0.8)] mb-2">
            ⚠ SEÑAL INTERCEPTADA ⚠
          </p>
         
          <div className="mt-4 border-t border-b border-cyan-500/30 py-2 inline-block">
            <p className="text-cyan-400 text-[10px] md:text-xs font-bold tracking-[4px] uppercase">
              Protocolos Activos: Ética Digital | Ciberseguridad | IA
            </p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-8 md:gap-16 items-center justify-center w-full max-w-3xl">
          
          <button 
            className="idx-glitch-btn group" 
            data-text="CLASIFICADO"
            onClick={accederClasificado}
          >
            <span className="relative z-10 flex items-center justify-center gap-3">
              <span className="text-red-500 group-hover:animate-ping">🔒</span>
              CLASIFICADO
            </span>
          </button>

          <button 
            className="idx-glitch-btn idx-btn-cyan group" 
            data-text="PERFILES"
            onClick={accederPerfiles}
          >
            <span className="relative z-10 flex items-center justify-center gap-3">
              <span className="text-cyan-400 group-hover:animate-ping">✇</span>
              PERFILES
            </span>
          </button>

        </div>
      </div>

      {/* CSS */}
      <style dangerouslySetInnerHTML={{__html: `
        .idx-scanlines {
          background: linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,0) 50%, rgba(0,0,0,0.2) 50%, rgba(0,0,0,0.2));
          background-size: 100% 4px;
        }
        .idx-glitch-title {
          position: relative;
          text-shadow: 0.05em 0 0 rgba(255,0,0,0.75), -0.025em -0.05em 0 rgba(0,255,255,0.75), 0.025em 0.05em 0 rgba(0,0,255,0.75);
          animation: idx-glitch-anim 500ms infinite;
        }
        .idx-glitch-btn {
          position: relative;
          background: rgba(10, 10, 10, 0.8);
          border: 2px solid #ff003c;
          color: #fff;
          font-family: monospace;
          font-size: 1.2rem;
          font-weight: 900;
          letter-spacing: 6px;
          padding: 20px 40px;
          width: 280px;
          text-transform: uppercase;
          cursor: pointer;
          overflow: hidden;
          box-shadow: 0 0 15px rgba(255, 0, 60, 0.3), inset 0 0 10px rgba(255, 0, 60, 0.2);
          transition: all 0.2s ease;
          backdrop-filter: blur(4px);
          clip-path: polygon(10% 0, 100% 0, 100% 70%, 90% 100%, 0 100%, 0 30%);
        }
        .idx-glitch-btn.idx-btn-cyan {
          border-color: #00e5ff;
          box-shadow: 0 0 15px rgba(0, 229, 255, 0.3), inset 0 0 10px rgba(0, 229, 255, 0.2);
        }
        .idx-glitch-btn:hover {
          background: rgba(255, 0, 60, 0.2);
          box-shadow: 0 0 30px rgba(255, 0, 60, 0.6), inset 0 0 20px rgba(255, 0, 60, 0.5);
          text-shadow: 2px 2px 0px #000;
        }
        .idx-glitch-btn.idx-btn-cyan:hover {
          background: rgba(0, 229, 255, 0.2);
          box-shadow: 0 0 30px rgba(0, 229, 255, 0.6), inset 0 0 20px rgba(0, 229, 255, 0.5);
        }
        .idx-glitch-btn::before, .idx-glitch-btn::after {
          content: attr(data-text);
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0,0,0,0.9);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          z-index: 5;
          opacity: 0;
        }
        .idx-glitch-btn:hover::before {
          animation: idx-glitch-btn-anim 0.3s cubic-bezier(.25, .46, .45, .94) both infinite;
          color: #00e5ff;
          opacity: 1;
        }
        .idx-glitch-btn:hover::after {
          animation: idx-glitch-btn-anim 0.3s cubic-bezier(.25, .46, .45, .94) reverse both infinite;
          color: #ff003c;
          opacity: 1;
        }
        @keyframes idx-glitch-anim {
          0% { text-shadow: 0.05em 0 0 rgba(255,0,0,0.75), -0.05em -0.025em 0 rgba(0,255,255,0.75), -0.025em 0.05em 0 rgba(0,0,255,0.75); }
          14% { text-shadow: 0.05em 0 0 rgba(255,0,0,0.75), -0.05em -0.025em 0 rgba(0,255,255,0.75), -0.025em 0.05em 0 rgba(0,0,255,0.75); }
          15% { text-shadow: -0.05em -0.025em 0 rgba(255,0,0,0.75), 0.025em 0.025em 0 rgba(0,255,255,0.75), -0.05em -0.05em 0 rgba(0,0,255,0.75); }
          49% { text-shadow: -0.05em -0.025em 0 rgba(255,0,0,0.75), 0.025em 0.025em 0 rgba(0,255,255,0.75), -0.05em -0.05em 0 rgba(0,0,255,0.75); }
          50% { text-shadow: 0.025em 0.05em 0 rgba(255,0,0,0.75), 0.05em 0 0 rgba(0,255,255,0.75), 0 -0.05em 0 rgba(0,0,255,0.75); }
          99% { text-shadow: 0.025em 0.05em 0 rgba(255,0,0,0.75), 0.05em 0 0 rgba(0,255,255,0.75), 0 -0.05em 0 rgba(0,0,255,0.75); }
          100% { text-shadow: -0.025em 0 0 rgba(255,0,0,0.75), -0.025em -0.025em 0 rgba(0,255,255,0.75), -0.025em -0.05em 0 rgba(0,0,255,0.75); }
        }
        @keyframes idx-glitch-btn-anim {
          0% { clip-path: polygon(0 2%, 100% 2%, 100% 5%, 0 5%); transform: translate(-2px, 2px); }
          20% { clip-path: polygon(0 15%, 100% 15%, 100% 15%, 0 15%); transform: translate(2px, -2px); }
          40% { clip-path: polygon(0 10%, 100% 10%, 100% 20%, 0 20%); transform: translate(-2px, 2px); }
          60% { clip-path: polygon(0 80%, 100% 80%, 100% 80%, 0 80%); transform: translate(2px, -2px); }
          80% { clip-path: polygon(0 50%, 100% 50%, 100% 55%, 0 55%); transform: translate(-2px, 2px); }
          100% { clip-path: polygon(0 70%, 100% 70%, 100% 80%, 0 80%); transform: translate(2px, -2px); }
        }
      `}} />
    </main>
  );
}
