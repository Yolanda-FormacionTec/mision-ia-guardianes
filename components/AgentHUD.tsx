"use client";
import { useEffect, useState } from 'react';

export default function AgentHUD() {
  const [agente, setAgente] = useState<any>(null);

  useEffect(() => {
    const data = localStorage.getItem('agente_activo');
    if (data) setAgente(JSON.parse(data));
  }, []);

  return (
    <div className="p-4 bg-slate-900/50 backdrop-blur-md border-b border-cyan-500/30 flex justify-between items-center text-[10px] tracking-[3px] font-black uppercase">
      <div className="flex items-center gap-4">
        <span className="text-cyan-400 animate-pulse">● TRANSMISIÓN ACTIVA</span>
        <span className="text-white">AGENTE: {agente?.personaje || "DESCONOCIDO"}</span>
      </div>
      <div className="text-white/40">SECTOR: CIENCIAS SOCIALES // ENLACE AKADARCE</div>
    </div>
  );
}