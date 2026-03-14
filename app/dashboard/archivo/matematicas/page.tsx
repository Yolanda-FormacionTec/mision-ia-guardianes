import React from 'react';
import Link from 'next/link';
import AgentHUD from '@/components/AgentHUD';

export default function ArchivoMates() {
  return (
    <main className="min-h-screen bg-slate-950 font-mono text-white pb-20">
      <AgentHUD />

      <div className="p-6 max-w-6xl mx-auto">
        {/* BOTÓN VOLVER */}
        <Link href="/dashboard" className="text-cyan-500 text-[10px] font-black tracking-[0.3em] hover:text-white transition-colors flex items-center gap-2 mb-8">
          <span>◀ VOLVER AL CENTRO DE MANDO</span>
        </Link>

        {/* CABECERA DE DEPARTAMENTO */}
        <div className="flex items-end gap-6 mb-12 border-b border-blue-500/30 pb-8">
          <span className="text-7xl">📐</span>
          <div>
            <h1 className="text-4xl font-black uppercase italic tracking-tighter">Dpto. de Matemáticas</h1>
            <p className="text-blue-400 text-xs font-bold tracking-[0.2em] mt-1 uppercase">Módulo de Entrenamiento: Análisis de Datos & Satélites</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* COLUMNA IZQUIERDA: VÍDEO TUTORIAL (Ocupa 2 columnas) */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span> Video-Briefing: Interpretación de Satélites
            </h3>
            
            {/* Simulador de Reproductor de Vídeo */}
            <div className="aspect-video bg-black border-2 border-slate-800 rounded-lg flex items-center justify-center relative group cursor-pointer overflow-hidden shadow-2xl">
              <div className="absolute inset-0 bg-[url('https://www.nasa.gov/sites/default/files/styles/full_width/public/thumbnails/image/edu_what_is_a_satellite.jpg')] bg-cover bg-center opacity-40 group-hover:scale-105 transition-transform duration-700"></div>
              <div className="relative z-10 flex flex-col items-center">
                <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 group-hover:bg-cyan-500 group-hover:border-cyan-400 transition-all">
                  <span className="text-3xl ml-1 text-white">▶</span>
                </div>
                <p className="mt-4 text-[10px] font-black tracking-widest bg-black/80 px-4 py-2 border border-white/20">REPRODUCIR INFORME VISUAL</p>
              </div>
            </div>

            <div className="bg-slate-900/50 p-6 border-l-4 border-blue-500">
              <h4 className="font-black text-xs uppercase mb-2">Nota del Agente Shara:</h4>
              <p className="text-slate-400 text-xs leading-relaxed italic">
                "Este vídeo te enseñará a distinguir entre nubes reales y patrones de incendios forestales. Préstale atención, los datos no mienten, pero hay que saber leerlos."
              </p>
            </div>
          </div>

          {/* COLUMNA DERECHA: RECURSOS PDF Y AYUDA */}
          <div className="space-y-8">
            <div>
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-500 mb-6">Expedientes PDF</h3>
              <div className="space-y-4">
                {[
                  { title: 'Guía de Gráficos', size: '1.2 MB', type: 'PDF' },
                  { title: 'Ejercicios de Patrones', size: '2.4 MB', type: 'DOCX' },
                  { title: 'Mapa de Calor Copernicus', size: '5.8 MB', type: 'IMG' }
                ].map((doc, i) => (
                  <div key={i} className="bg-slate-900 border border-slate-800 p-4 hover:border-blue-500 transition-all cursor-pointer flex items-center justify-between group">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl opacity-50 group-hover:opacity-100">📄</span>
                      <div>
                        <p className="text-[11px] font-black uppercase">{doc.title}</p>
                        <p className="text-[9px] text-slate-600 font-bold">{doc.size} - {doc.type}</p>
                      </div>
                    </div>
                    <span className="text-xs group-hover:text-blue-500">⬇</span>
                  </div>
                ))}
              </div>
            </div>

            {/* ZONA DE AYUDA A.U.R.A. */}
            <div className="bg-blue-600/10 border border-blue-500/20 p-6 rounded-lg relative overflow-hidden">
               <div className="absolute top-0 right-0 p-2 text-4xl opacity-10">🤖</div>
               <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-3">Soporte A.U.R.A.</h4>
               <p className="text-[11px] text-slate-300 leading-relaxed mb-4">
                 ¿Tienes dudas con los cálculos? Activa mi núcleo de procesamiento para recibir una pista.
               </p>
               <button className="w-full py-2 bg-blue-600 text-[9px] font-black tracking-widest hover:bg-blue-500 transition-all uppercase">Solicitar Ayuda</button>
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}