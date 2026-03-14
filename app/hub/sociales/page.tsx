"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Download, Zap, ShoppingBag, Truck, Pickaxe, MapPin, 
  Loader2, FileText, Layout, Award, ExternalLink, CheckCircle, AlertTriangle, X, Layers, ChevronRight, ChevronLeft, RefreshCcw
} from 'lucide-react';

// --- COMPONENTE HUD INTEGRADO (Para evitar errores de importación) ---
function AgentHUD() {
  const [agente, setAgente] = useState<any>(null);
  useEffect(() => {
    const data = localStorage.getItem('agente_activo');
    if (data) setAgente(JSON.parse(data));
  }, []);
  return (
    <div className="p-4 bg-black/40 backdrop-blur-md border-b border-cyan-500/30 flex justify-between items-center text-[10px] tracking-[2px] font-bold uppercase">
      <div className="flex items-center gap-4">
        <span className="text-cyan-400">● EN LÍNEA</span>
        <span className="text-white">AGENTE: {agente?.personaje || "IDENTIFICANDO..."}</span>
      </div>
      <div className="text-white/40">SISTEMA SOCIALES // AKADARCE</div>
    </div>
  );
}

// --- CONFIGURACIÓN DE JUEGOS ---
const JUEGOS_TIPO_EXAMEN = {
  transporte: {
    ejercicios: [
      { id: 1, p: "El Hidroavión es un transporte de tipo...", o: ["Aéreo y Marítimo", "Solo Terrestre", "Espacial"], r: "Aéreo y Marítimo" },
      { id: 2, p: "Un autobús que lleva a 50 personas es...", o: ["Individual", "Colectivo", "Privado"], r: "Colectivo" },
      { id: 3, p: "¿Dónde cargan mercancías los buques?", o: ["Aeropuertos", "Puertos", "Helipuertos"], r: "Puertos" }
    ],
    conceptos: [
      { termino: "Transporte Colectivo", def: "Aquel que permite desplazar a muchas personas." },
      { termino: "Hidroavión", def: "Avión que aterriza en el agua." }
    ]
  },
  comercio: {
    ejercicios: [
      { id: 1, p: "Si España vende aceite a Francia, está...", o: ["Importando", "Exportando", "Ahorrando"], r: "Exportando" },
      { id: 2, p: "El comercio en tu ciudad es...", o: ["Internacional", "Nacional", "Exterior"], r: "Nacional" },
      { id: 3, p: "¿Quién compra el producto final?", o: ["Comerciante", "Consumidor", "Mayorista"], r: "Consumidor" }
    ],
    conceptos: [
      { termino: "Exportación", def: "Vender productos a otros países." },
      { termino: "Consumidor", def: "Persona que compra el producto final." }
    ]
  }
};

const MENU_TABS = [
  { id: 'general', label: 'General' },
  { id: 'transporte', label: 'Transporte' },
  { id: 'comercio', label: 'Comercio' }
];

export default function SuiteAgenciaSociales() {
  const [tab, setTab] = useState('general');
  const [input, setInput] = useState("");
  const [katiaMsg, setKatiaMsg] = useState("¡Sincronización lista! Escribe tu informe.");
  const [katiaMood, setKatiaMood] = useState('idle');
  const [score, setScore] = useState(0);
  const [examStep, setExamStep] = useState(0);
  const [aciertos, setAciertos] = useState(0);
  const [fallos, setFallos] = useState(0);
  const [wikiPopup, setWikiPopup] = useState<any>(null);

  // --- FUNCIÓN DEL BOTÓN PRINCIPAL ---
  const analizarInforme = async () => {
    if (!input.trim()) {
        setKatiaMsg("¡Agente! El informe está vacío. No puedo analizar la nada.");
        return;
    }
    
    setKatiaMood('loading');
    setKatiaMsg("Escaneando integridad gramatical...");

    try {
      const params = new URLSearchParams({ text: input, language: 'es' });
      const res = await fetch('https://api.languagetool.org/v2/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString()
      });
      const data = await res.json();

      if (data.matches && data.matches.length > 0) {
        setKatiaMood('alert');
        setKatiaMsg(`¡ERROR! Detectado: "${data.matches[0].message}". Corrígelo.`);
      } else {
        setKatiaMood('happy');
        setKatiaMsg("¡PERFECTO! Has ganado +50 Qubits de Oro.");
        setScore(prev => prev + 50);
        setInput(""); 
      }
    } catch (e) {
      setKatiaMood('alert');
      setKatiaMsg("Fallo de conexión. Inténtalo de nuevo.");
    }
  };

  const handleRespuesta = (opt: string, correcta: string) => {
    if (opt === correcta) {
      setAciertos(prev => prev + 1);
      if (examStep < 2) setExamStep(prev => prev + 1);
      else {
        setScore(prev => prev + 100);
        setExamStep(0);
        setKatiaMood('happy');
        setKatiaMsg("¡Misión Cumplida! +100 Qubits.");
      }
    } else {
      setFallos(prev => prev + 1);
    }
  };

  return (
    <main className="min-h-screen bg-[#0a0a0c] text-white pb-24 font-sans">
      <AgentHUD />

      <div className="max-w-7xl mx-auto p-8 flex justify-between items-center">
        <div className="bg-slate-900/50 p-6 rounded-3xl border border-white/10">
          <p className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest">Nivel de Inteligencia</p>
          <p className="text-xl font-black">AGENTE ÉLITE</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] text-yellow-500 font-bold uppercase tracking-widest">Qubits acumulados</p>
          <p className="text-4xl font-black text-yellow-400">{score} 🪙</p>
        </div>
      </div>

      <nav className="max-w-7xl mx-auto px-8 flex gap-3 mb-10">
        {MENU_TABS.map(m => (
          <button key={m.id} onClick={() => {setTab(m.id); setExamStep(0);}}
            className={`px-6 py-3 rounded-xl font-bold uppercase text-[10px] transition-all
            ${tab === m.id ? 'bg-cyan-500 text-black shadow-lg' : 'bg-slate-900 text-slate-500'}`}>
            {m.label}
          </button>
        ))}
      </nav>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-10 px-8">
        <div className="lg:col-span-2">
          {tab === 'general' ? (
            <div className="bg-slate-900/50 p-10 rounded-[40px] border border-white/5">
              <h2 className="text-2xl font-black mb-6 text-cyan-400 flex items-center gap-3"><Layout /> SECTOR TERCIARIO</h2>
              <div className="aspect-video bg-black rounded-3xl overflow-hidden border-2 border-slate-800">
                <iframe className="w-full h-full" src="https://www.youtube.com/embed/INY7f3T3v1w" frameBorder="0" allowFullScreen></iframe>
              </div>
            </div>
          ) : (
            <div className="bg-white text-slate-900 p-10 rounded-[40px] shadow-2xl relative">
              <div className="flex justify-between items-center mb-10">
                <h3 className="text-2xl font-black uppercase tracking-tighter">Desafío de {tab}</h3>
                <div className="flex gap-2">
                  <span className="bg-emerald-100 text-emerald-600 px-3 py-1 rounded-full text-xs font-bold">✓ {aciertos}</span>
                  <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs font-bold">✗ {fallos}</span>
                </div>
              </div>

              {/* Lógica de Examen */}
              {JUEGOS_TIPO_EXAMEN[tab as keyof typeof JUEGOS_TIPO_EXAMEN] && (
                <div className="text-center">
                  <p className="text-xs font-bold text-slate-400 mb-2">PREGUNTA {examStep + 1} DE 3</p>
                  <h4 className="text-xl font-black mb-8">
                    {JUEGOS_TIPO_EXAMEN[tab as keyof typeof JUEGOS_TIPO_EXAMEN].ejercicios[examStep].p}
                  </h4>
                  <div className="grid gap-3">
                    {JUEGOS_TIPO_EXAMEN[tab as keyof typeof JUEGOS_TIPO_EXAMEN].ejercicios[examStep].o.map(opt => (
                      <button key={opt} 
                        onClick={() => handleRespuesta(opt, JUEGOS_TIPO_EXAMEN[tab as keyof typeof JUEGOS_TIPO_EXAMEN].ejercicios[examStep].r)}
                        className="py-4 px-6 rounded-2xl border-2 border-slate-200 font-bold hover:bg-cyan-500 hover:text-white transition-all">
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* COLUMNA DERECHA: KATIA */}
        <aside>
          <div className="bg-slate-900 p-8 rounded-[40px] border border-white/10 sticky top-10 text-center">
            <img src="/katia.gif" className="w-32 h-32 mx-auto mb-6 object-contain" alt="IA" />
            <div className="bg-white text-slate-900 p-4 rounded-2xl text-[11px] font-bold mb-6 italic">
              "{katiaMsg}"
            </div>
            <textarea 
              value={input} 
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe el informe aquí..."
              className="w-full h-32 bg-black border border-slate-800 rounded-xl p-4 text-cyan-400 font-bold mb-4 focus:border-cyan-500 outline-none"
            />
            <button 
              onClick={analizarInforme}
              disabled={katiaMood === 'loading'}
              className="w-full bg-yellow-500 text-black py-4 rounded-xl font-black uppercase text-[10px] shadow-[0_4px_0_#b45309] active:translate-y-1 transition-all"
            >
              {katiaMood === 'loading' ? 'Escaneando...' : 'Validar y Ganar Qubits'}
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
}