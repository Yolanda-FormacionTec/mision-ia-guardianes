"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function MisionInteractivaReal() {
  const router = useRouter();
  const [montado, setMontado] = useState(false);
  
  // Estados de búsqueda y API
  const [busqueda, setBusqueda] = useState("");
  const [estadoSatelite, setEstadoSatelite] = useState<"esperando" | "buscando" | "conectado" | "error">("esperando");
  const [datosLugar, setDatosLugar] = useState({ nombre: "", lat: 0, lon: 0 });
  const [datosSemana, setDatosSemana] = useState<{ dia: string, temp: number }[]>([]);
  const [mediaCorrecta, setMediaCorrecta] = useState(0);

  // Estados de respuesta
  const [respuesta, setRespuesta] = useState("");
  const [estadoValidacion, setEstadoValidacion] = useState<"idle" | "error" | "success">("idle");

  useEffect(() => { setMontado(true); }, []);

  // 📡 CONEXIÓN API CLIMA (Con matemáticas precisas)
  const buscarLugarReal = async () => {
    if (!busqueda.trim()) return;
    setEstadoSatelite("buscando");
    setEstadoValidacion("idle");
    setRespuesta("");

    try {
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${busqueda}&count=1&language=es`);
      const geoData = await geoRes.json();
      
      if (!geoData.results || geoData.results.length === 0) {
        setEstadoSatelite("error");
        return;
      }

      const lugar = geoData.results[0];
      setDatosLugar({ nombre: `${lugar.name}, ${lugar.country}`, lat: lugar.latitude, lon: lugar.longitude });

      const climaRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lugar.latitude}&longitude=${lugar.longitude}&daily=temperature_2m_max&timezone=auto`);
      const climaData = await climaRes.json();

      const tempsArray = climaData.daily.temperature_2m_max.slice(0, 5);
      const diasArray = ["LUN", "MAR", "MIE", "JUE", "VIE"];
      
      // 1. Redondeamos las temperaturas para los niños
      const nuevosDatos = tempsArray.map((temp: number, index: number) => ({
        dia: diasArray[index],
        temp: Math.round(temp)
      }));

      // 2. Sumamos los números EXACTOS que ven los niños en pantalla
      const sumaTotal = nuevosDatos.reduce((acc: number, curr: any) => acc + curr.temp, 0);
      
      // 3. Calculamos la media y la fijamos a 1 decimal máximo (ej: 15.2 en vez de 15.200000001)
      const mediaCalculada = Number((sumaTotal / 5).toFixed(1));
      
      setDatosSemana(nuevosDatos);
      setMediaCorrecta(mediaCalculada);
      setEstadoSatelite("conectado");

    } catch (error) {
      setEstadoSatelite("error");
    }
  };

  const comprobarMedia = () => {
    if (estadoSatelite !== "conectado") return;
    
    // Cambiamos comas por puntos por si los niños escriben "25,4"
    const mediaAlumno = parseFloat(respuesta.replace(',', '.'));
    
    // Aceptamos exactamente la media calculada, o con un mínimo margen de 0.1
    if (Math.abs(mediaAlumno - mediaCorrecta) <= 0.1) {
      setEstadoValidacion("success");
      setTimeout(() => router.push('/dashboard'), 4000);
    } else {
      setEstadoValidacion("error");
    }
  };

  if (!montado) return <main className="w-screen h-screen bg-black"></main>;

  return (
    <main className="flex flex-row w-screen h-screen bg-[#050505] overflow-hidden font-mono text-white">
      
      {/* 🎮 LADO IZQUIERDO: CONSOLA GAMER DE 480px */}
      <div className="w-[400px] xl:w-[480px] shrink-0 h-full bg-[#0a0f16] flex flex-col relative z-20 border-r-2 border-cyan-500/30 shadow-[10px_0_30px_rgba(0,0,0,0.9)] overflow-y-auto">
        
        {/* HEADER */}
        <div className="p-6 border-b border-cyan-900/50 bg-[#06090e] shrink-0">
          <div className="flex items-center justify-between">
            <h1 className="text-cyan-500 font-black text-xl tracking-[4px] uppercase drop-shadow-[0_0_8px_rgba(0,255,255,0.5)]">
              MISIÓN SATELITAL
            </h1>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-gray-400">REC</span>
              <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse shadow-[0_0_10px_rgba(255,0,0,0.8)]"></div>
            </div>
          </div>
          <p className="text-gray-500 text-[10px] font-bold tracking-widest mt-2">SISTEMA DE ANÁLISIS CLIMÁTICO V.3</p>
        </div>

        <div className="flex-1 p-6 flex flex-col gap-8">
          
          {/* [1] BUSCADOR (Mejorado visualmente) */}
          <div className="bg-[#0e1520] border border-gray-800 p-4 rounded-lg relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500"></div>
            <h3 className="text-[10px] text-cyan-500 font-bold uppercase tracking-widest mb-3">
              [1] INTRODUCIR COORDENADAS (CIUDAD/PAÍS)
            </h3>
            <div className="flex gap-2">
              <input 
                type="text" 
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && buscarLugarReal()}
                placeholder="EJ: SEVILLA, SENEGAL..."
                autoComplete="off"
                className="flex-1 !bg-[#050b14] !text-[#00e5ff] border-2 border-cyan-900/80 px-4 py-3 font-black uppercase tracking-widest outline-none focus:border-[#00e5ff] focus:shadow-[0_0_15px_rgba(0,229,255,0.4)] transition-all placeholder:text-cyan-900/50 rounded text-sm shadow-[inset_0_0_10px_rgba(0,0,0,0.8)]"
              />
              <button 
                onClick={buscarLugarReal}
                className="bg-[#00e5ff] text-black px-6 font-black uppercase tracking-widest hover:bg-white transition-all hover:scale-105 rounded shadow-[0_0_15px_rgba(0,229,255,0.5)] hover:shadow-[0_0_25px_rgba(255,255,255,0.8)] text-sm"
              >
                BUSCAR
              </button>
            </div>
          </div>

          {/* [2] BARRAS TÉRMICAS EXTREMAS (Estilo Neón / Gamer) */}
          <div className={`bg-[#0e1520] border border-gray-800 p-5 rounded-lg relative transition-opacity duration-500 ${estadoSatelite === "conectado" ? "opacity-100" : "opacity-40 pointer-events-none"}`}>
            <div className="absolute top-0 left-0 w-1 h-full bg-purple-500"></div>
            <div className="flex justify-between items-end mb-4">
               <h3 className="text-[10px] text-purple-400 font-bold uppercase tracking-widest">
                 [2] REGISTRO TÉRMICO VIVO
               </h3>
               <span className="text-white text-xs font-bold uppercase text-right leading-tight max-w-[150px] truncate">
                 {datosLugar.nombre || "---"}
               </span>
            </div>
            
            <div className="w-full bg-[#05080c] border border-gray-800 rounded p-4 h-[220px] flex flex-col justify-end relative shadow-inner">
              <div className="flex justify-between items-end h-[150px] w-full border-b-2 border-gray-700 pb-1">
                {(estadoSatelite === "conectado" ? datosSemana : Array(5).fill({temp: 0, dia: '-'})).map((d, i) => {
                  
                  const porcentajeAlto = estadoSatelite === "conectado" 
                    ? Math.max(15, Math.min(((d.temp + 15) / 60) * 100, 100)) 
                    : 5;
                    
                  // 🔥 COLORES GAMER ACTUALIZADOS (>40 Rojo, >=10 Amarillo, <10 Azul)
                  let colorGradiente = 'from-gray-900 to-gray-700';
                  let colorSombra = '';
                  let colorTexto = 'text-gray-500';

                  if (estadoSatelite === "conectado") {
                    if (d.temp > 40) { 
                      colorGradiente = 'from-[#450a0a] via-red-600 to-[#ff003c]'; 
                      colorSombra = 'shadow-[0_0_25px_rgba(255,0,60,0.8)]'; 
                      colorTexto = 'text-[#ff003c] drop-shadow-[0_0_10px_rgba(255,0,60,1)]';
                    }
                    else if (d.temp >= 10) { 
                      colorGradiente = 'from-[#422006] via-yellow-500 to-[#ffe600]'; 
                      colorSombra = 'shadow-[0_0_25px_rgba(255,230,0,0.7)]'; 
                      colorTexto = 'text-[#ffe600] drop-shadow-[0_0_10px_rgba(255,230,0,1)]';
                    }
                    else { 
                      colorGradiente = 'from-[#172554] via-blue-600 to-[#00e5ff]'; 
                      colorSombra = 'shadow-[0_0_25px_rgba(0,229,255,0.7)]'; 
                      colorTexto = 'text-[#00e5ff] drop-shadow-[0_0_10px_rgba(0,229,255,1)]';
                    }
                  }

                  return (
                    <div key={i} className="flex flex-col items-center flex-1 h-full justify-end px-1 relative">
                      <span className={`text-xl lg:text-2xl font-black mb-2 ${colorTexto} ${!estadoSatelite ? 'opacity-0' : 'opacity-100'}`}>
                        {d.temp}°
                      </span>
                      
                      {/* LA BARRA (Con efecto de segmentos/rejilla) */}
                      <div 
                        className={`w-12 xl:w-16 rounded-t-md transition-all duration-1000 bg-gradient-to-t ${colorGradiente} ${colorSombra} border-x border-t border-white/40 relative overflow-hidden`}
                        style={{ height: `${porcentajeAlto}%` }}
                      >
                         {/* Rejilla interior de energía */}
                         <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_4px,rgba(0,0,0,0.6)_5px,rgba(0,0,0,0.6)_6px)]"></div>
                         {/* Brillo en la tapa */}
                         <div className="absolute top-0 w-full h-1 bg-white opacity-90 shadow-[0_0_8px_white]"></div>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              <div className="flex justify-between w-full mt-3">
                {(estadoSatelite === "conectado" ? datosSemana : Array(5).fill({temp: 0, dia: '---'})).map((d, i) => (
                  <span key={i} className="text-xs text-gray-400 font-bold flex-1 text-center">{d.dia}</span>
                ))}
              </div>
            </div>
          </div>

          {/* [3] RESOLUCIÓN (MEDIA) (Mejorada visualmente) */}
          <div className={`bg-[#0e1520] border-2 p-6 rounded-lg relative transition-all duration-500 shadow-2xl
             ${estadoSatelite === "conectado" 
               ? estadoValidacion === 'error' ? 'border-[#ff003c]/80 bg-red-900/10 shadow-[0_0_30px_rgba(255,0,60,0.2)]' : 'border-cyan-500/50' 
               : 'border-gray-800 opacity-40 pointer-events-none'}`}>
             
             <div className="absolute top-0 left-0 w-1 h-full bg-green-500"></div>
             <h3 className="text-[10px] text-green-400 font-bold uppercase tracking-widest mb-2">
               [3] RESOLUCIÓN DE MISIÓN
             </h3>
             <p className="text-[11px] text-gray-400 mb-4 italic leading-relaxed">
               Calcula la <strong>media aritmética</strong> de las 5 temperaturas superiores. (Si te da decimales, usa el punto o la coma).
             </p>
             
             <div className="flex gap-4 w-full">
               <input 
                 type="text" 
                 value={respuesta}
                 onChange={(e) => setRespuesta(e.target.value)}
                 placeholder="00.0"
                 autoComplete="off"
                 className={`w-28 xl:w-32 !bg-[#050b14] border-2 text-center text-3xl font-black py-3 rounded outline-none transition-all shadow-[inset_0_0_20px_rgba(0,0,0,1)]
                 ${estadoValidacion === 'error' ? 'border-[#ff003c] focus:border-red-400 text-[#ff003c] focus:shadow-[0_0_20px_rgba(255,0,60,0.6)]' : 'border-cyan-800 focus:border-[#00e5ff] focus:shadow-[0_0_20px_rgba(0,229,255,0.6)] text-[#00e5ff]'}`}
               />
               <button 
                 onClick={comprobarMedia}
                 className={`flex-1 font-black uppercase tracking-widest text-sm rounded transition-all flex items-center justify-center gap-2
                 ${estadoValidacion === 'success' 
                   ? 'bg-[#00ffcc] text-black shadow-[0_0_30px_rgba(0,255,204,0.8)] scale-105' 
                   : 'bg-[#00e5ff] text-black hover:bg-white hover:shadow-[0_0_25px_rgba(255,255,255,0.8)]'}`}
               >
                 {estadoValidacion === 'success' ? '✔ ÉXITO' : 'VALIDAR DATOS'}
               </button>
             </div>

             {estadoValidacion === 'error' && (
               <p className="text-[#ff003c] text-[10px] font-bold uppercase mt-4 text-center bg-red-500/10 p-2 rounded animate-pulse shadow-[0_0_10px_rgba(255,0,60,0.3)]">
                 ⚠ CÁLCULO INCORRECTO. <span className="opacity-0 hover:opacity-100 text-black cursor-default">({mediaCorrecta})</span>
               </p>
             )}
          </div>
          
        </div>
      </div>

      {/* 🌍 LADO DERECHO: MAPA RADAR */}
      <div className="relative flex-1 h-full bg-gray-900 z-10 overflow-hidden">
        
        <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_150px_rgba(0,0,0,1)] z-10"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] border border-cyan-500/10 rounded-full z-10 pointer-events-none flex items-center justify-center">
          <div className="w-[1px] h-full bg-cyan-500/10 absolute"></div>
          <div className="w-full h-[1px] bg-cyan-500/10 absolute"></div>
        </div>

        {estadoSatelite === "buscando" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-20 text-cyan-500 backdrop-blur-sm">
             <div className="w-20 h-20 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mb-6"></div>
             <h2 className="font-black text-2xl tracking-[8px] text-center animate-pulse">ENLAZANDO SATÉLITE...</h2>
          </div>
        )}
        
        {estadoSatelite === "error" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-900/90 z-20 text-white backdrop-blur-sm">
             <h2 className="font-black text-2xl tracking-[8px] text-center">ERROR DE SEÑAL</h2>
             <p className="mt-4 font-bold tracking-widest">NO SE ENCUENTRA EL OBJETIVO</p>
          </div>
        )}
        
        <iframe 
          src={estadoSatelite === "conectado" 
            ? `https://embed.windy.com/embed.html?type=map&location=coordinates&metricTemp=%C2%B0C&zoom=5&overlay=temp&product=ecmwf&level=surface&lat=${datosLugar.lat}&lon=${datosLugar.lon}&marker=true`
            : "https://embed.windy.com/embed.html?type=map&location=coordinates&metricTemp=%C2%B0C&zoom=3&overlay=temp&product=ecmwf&level=surface&lat=40&lon=-3"} 
          className="w-full h-full object-cover grayscale-[15%] contrast-125 hue-rotate-15"
          style={{ border: 0 }} 
          allowFullScreen 
          loading="lazy"
        ></iframe>
      </div>
      
    </main>
  );
}