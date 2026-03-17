"use client";

import React, { useState, useEffect } from "react";
import { CheckCircle, Play, PenTool, Download, FileText, MonitorPlay, Coins, Star, RotateCw, ChevronLeft, ChevronRight, BrainCircuit, AlertCircle, BookOpen } from "lucide-react";
import { useGame } from "@/app/context/GameContext";
import { audioManager } from "@/lib/audioManager";

type Flashcard = { pregunta: string; respuesta: string };

// BANCO DE PREGUNTAS: SECTORES + COMERCIO
const PREDEFINED_QUIZ = [
  { q: "¿Qué sector obtiene recursos directamente de la naturaleza?", options: ["Sector Primario", "Sector Secundario", "Sector Terciario"], a: "Sector Primario" },
  { q: "¿A qué sector pertenece una fábrica de coches?", options: ["Sector Primario", "Sector Secundario", "Sector Terciario"], a: "Sector Secundario" },
  { q: "¿Cuál de estos es un servicio del sector terciario?", options: ["Un hospital.", "Una mina de carbón.", "Un campo de trigo."], a: "Un hospital." },
  { q: "Si España le vende aceite de oliva a Japón, ¿qué está haciendo?", options: ["Importando", "Exportando", "Comercio interior"], a: "Exportando" },
  { q: "¿Qué es el comercio interior?", options: ["Comprar y vender en tu propio país", "Viajar al espacio", "Vender a otros continentes"], a: "Comprar y vender en tu propio país" },
  { q: "¿Cómo ayuda la Inteligencia Artificial en el comercio mundial?", options: ["Calcula las rutas de barcos más rápidas", "Se come los productos", "Conduce sola siempre"], a: "Calcula las rutas de barcos más rápidas" }
];

export default function SocialesDuolingoPage(): React.ReactElement {
  const [activeTab, setActiveTab] = useState("general");
  
  // CONEXIÓN AL CEREBRO GLOBAL
  const { xp, coins, addXp, addCoins, removeCoins } = useGame();

  const [spellingText, setSpellingText] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [feedback, setFeedback] = useState<"idle" | "correct" | "error">("idle");
  const [errors, setErrors] = useState<{word: string, message: string}[]>([]);
  const [coinAnim, setCoinAnim] = useState<string | null>(null);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizOptions, setQuizOptions] = useState<string[]>([]);
  const [quizFeedback, setQuizFeedback] = useState<"idle" | "correct" | "error">("idle");

  useEffect(() => {
    // TARJETAS COMBINADAS
    setFlashcards([
      { pregunta: "¿Qué obtiene el sector primario?", respuesta: "Recursos directos de la naturaleza." },
      { pregunta: "¿Qué hace el sector secundario?", respuesta: "Transforma materias primas en productos." },
      { pregunta: "¿Qué es la Exportación?", respuesta: "Vender productos de nuestro país a otros países." },
      { pregunta: "¿Qué es la Importación?", respuesta: "Comprar productos fabricados en otros países." }
    ]);
    loadNewQuiz();
    return () => audioManager.killSwitch();
  }, []);

  const loadNewQuiz = () => {
    const nextIdx = Math.floor(Math.random() * PREDEFINED_QUIZ.length);
    setQuizIndex(nextIdx);
    setQuizOptions([...PREDEFINED_QUIZ[nextIdx].options].sort(() => Math.random() - 0.5));
    setQuizFeedback("idle");
  };

  const handleQuizAnswer = (answer: string) => {
    if (quizFeedback !== "idle") return;
    const correctAns = PREDEFINED_QUIZ[quizIndex].a;
    if (answer === correctAns) {
      setQuizFeedback("correct");
      addCoins(10);
      addXp(25);
      setCoinAnim("+10 Monedas");
    } else {
      setQuizFeedback("error");
      removeCoins(5);
      setCoinAnim("-5 Monedas");
    }
    setTimeout(() => { setCoinAnim(null); loadNewQuiz(); }, 2000);
  };

  const handleCheck = async () => {
    if (!spellingText.trim()) return;
    setIsChecking(true);
    setFeedback("idle");
    setErrors([]);

    try {
      const response = await fetch("/api/ortografia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texto: spellingText }),
      });
      const data = await response.json();

      if (data.errors && data.errors.length > 0) {
        setFeedback("error");
        setErrors(data.errors.map((item: any) => ({
          word: item.word,
          message: item.suggestion ? `${item.message} Sugerencia: ${item.suggestion}` : item.message
        })));
        removeCoins(5);
        setCoinAnim("-5 Monedas");
      } else if (data.puntos) {
        setFeedback("correct");
        addCoins(15);
        addXp(50);
        setCoinAnim("+15 Monedas");
      } else {
        setFeedback("error");
        setErrors([{ word: "texto", message: data.error || "No se pudo validar el texto." }]);
      }
    } catch {
      setFeedback("error");
      setErrors([{ word: "conexión", message: "No se pudo revisar la ortografía en este momento." }]);
    } finally {
      setIsChecking(false);
      setTimeout(() => setCoinAnim(null), 3000);
    }
  };

  // PESTAÑAS COMPLETAS + COMERCIO
  const tabs = [
    { id: "general", label: "Tema General", videoType: "local", videoSrc: "/El_Viaje_de_las_Cosas.mp4" },
    { id: "primario", label: "Sector Primario", videoType: "youtube", videoSrc: "https://www.youtube.com/embed/INY7f3T3v1w" },
    { id: "secundario", label: "Sector Secundario", videoType: "youtube", videoSrc: "https://www.youtube.com/embed/bndRw2TMtmQ" },
    { id: "terciario", label: "Sector Terciario", videoType: "youtube", videoSrc: "https://www.youtube.com/embed/ufk9Y3hjFws?start=3" },
    { id: "comercio", label: "El Comercio", videoType: "none", videoSrc: "" }, // NUEVA PESTAÑA
    { id: "repaso", label: "Repaso y Juegos", videoType: "none", videoSrc: "" },
  ];

  const cambiarSeccion = (nextTab: string) => {
    audioManager.killSwitch();
    audioManager.playEffect("click");
    setActiveTab(nextTab);
    setFeedback("idle");
    setErrors([]);
  };

  const currentTabData = tabs.find(t => t.id === activeTab);

  return (
    <main className="min-h-screen bg-[#0B172A] text-white font-sans p-6 md:p-10 flex flex-col items-center pb-24">
      
      {/* HEADER */}
      <div className="w-full max-w-5xl mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <h1 className="text-3xl font-extrabold text-white tracking-wide">Sociales</h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-[#38BDF8] font-black bg-[#1E293B] px-4 py-2 rounded-2xl border-2 border-[#334155]">
            <Star size={20} className="fill-[#38BDF8]" /> {xp} XP
          </div>
          <div className="flex items-center gap-2 text-[#FBBF24] font-black bg-[#1E293B] px-4 py-2 rounded-2xl border-2 border-[#334155] relative">
            <Coins size={20} className="fill-[#FBBF24]" /> {coins}
            {coinAnim && <span className={`absolute -top-6 left-1/2 -translate-x-1/2 font-black text-sm animate-bounce ${coinAnim.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>{coinAnim}</span>}
          </div>
        </div>
      </div>

      {/* NAVEGACIÓN */}
      <nav className="w-full max-w-5xl flex flex-wrap justify-center gap-4 mb-12">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => cambiarSeccion(tab.id)}
            className={`px-4 py-3 rounded-2xl font-black text-sm md:text-base uppercase transition-all border-2 ${activeTab === tab.id ? "bg-[#38BDF8] border-[#0284C7] text-[#0B172A] border-b-4" : "bg-[#1E3A8A] border-[#1E40AF] border-b-4 text-white hover:bg-[#3B82F6]"}`}>
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="w-full max-w-5xl">
        {activeTab !== "repaso" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
            
            {/* COLUMNA IZQUIERDA: VÍDEO O EXPLICACIÓN DE COMERCIO */}
            <div className="flex flex-col items-center gap-5">
              <div className="flex items-center gap-2 mb-2 w-full justify-center md:justify-start">
                {activeTab === "comercio" ? <BookOpen className="text-[#38BDF8]" /> : <Play className="text-[#38BDF8]" />}
                <h2 className="text-2xl font-bold">{activeTab === "comercio" ? "Explicación" : "Lección Visual"}</h2>
              </div>
              
              {activeTab === "comercio" ? (
                // CONTENIDO PEDAGÓGICO DEL COMERCIO
                <div className="bg-[#1E293B] border-2 border-[#334155] rounded-3xl p-6 shadow-lg w-full max-w-[480px]">
                  <h3 className="text-xl font-bold text-[#38BDF8] mb-4">¿Qué es el Comercio?</h3>
                  <ul className="space-y-4 text-sm font-bold">
                    <li className="flex flex-col gap-1">
                      <span className="text-[#22C55E] text-lg uppercase tracking-wider">Comercio Interior</span> 
                      <span className="text-gray-300">Es comprar y vender dentro de nuestro propio país (como ir a la frutería o al supermercado).</span>
                    </li>
                    <li className="flex flex-col gap-1">
                      <span className="text-[#FBBF24] text-lg uppercase tracking-wider">Comercio Exterior</span> 
                      <span className="text-gray-300">Es cuando nuestro país hace negocios con otros países del mundo. Se divide en dos:</span>
                    </li>
                    <li className="pl-4 border-l-2 border-[#EF4444]">
                      <span className="text-[#EF4444] block">📦 Exportar:</span> Vender los productos que hacemos a otros países.
                    </li>
                    <li className="pl-4 border-l-2 border-[#8B5CF6]">
                      <span className="text-[#8B5CF6] block">🛒 Importar:</span> Comprar cosas que han sido fabricadas fuera.
                    </li>
                  </ul>
                  <div className="mt-6 p-4 bg-[#0B172A] rounded-xl border border-[#334155]">
                    <p className="text-xs text-gray-300 leading-relaxed">
                      🤖 <strong className="text-[#38BDF8]">El toque IA:</strong> ¿Sabías que los enormes barcos mercantes usan Inteligencia Artificial? Actúa como un super-GPS que calcula las mejores rutas oceánicas para evitar tormentas, llegar más rápido y gastar menos combustible.
                    </p>
                  </div>
                </div>
              ) : (
                // REPRODUCTOR DE VÍDEO NORMAL PARA LAS OTRAS PESTAÑAS
                <div className="bg-[#1E293B] border-2 border-[#334155] rounded-3xl p-4 shadow-lg w-full max-w-[480px]">
                  <div className="w-full aspect-video rounded-2xl overflow-hidden bg-black">
                    {currentTabData?.videoType === "local" ? (
                      <video controls className="w-full h-full object-cover" src={currentTabData.videoSrc} />
                    ) : (
                      <iframe className="w-full h-full" src={currentTabData?.videoSrc} title="YouTube" allowFullScreen></iframe>
                    )}
                  </div>
                </div>
              )}

              {/* DESCARGAS (Solo en "general") */}
              {activeTab === "general" && (
                <div className="w-full max-w-[480px] flex flex-col gap-3">
                  <h3 className="text-[#38BDF8] font-bold text-lg">Recursos de la Misión</h3>
                  <a href="/soci1.pdf" download className="bg-[#EF4444] text-white font-bold py-3 px-4 rounded-2xl flex justify-between items-center border-b-4 border-[#991B1B]">
                    <div className="flex items-center gap-3"><FileText size={20} /> Resumen (PDF)</div><Download size={20} />
                  </a>
                  <a href="/presentacion_general.pptx" download className="bg-[#F59E0B] text-white font-bold py-3 px-4 rounded-2xl flex justify-between items-center border-b-4 border-[#B45309]">
                    <div className="flex items-center gap-3"><MonitorPlay size={20} /> Presentación (PPTX)</div><Download size={20} />
                  </a>
                </div>
              )}
            </div>

            {/* COLUMNA DERECHA: KATIA Y CORRECTOR (Visible en todas las lecciones) */}
            <div className="flex flex-col gap-5">
              <div className="flex items-center gap-2 mb-2">
                <PenTool className="text-[#38BDF8]" />
                <h2 className="text-2xl font-bold">Misión de Escritura</h2>
              </div>
              
              <div className="bg-[#1E293B] border-2 border-[#334155] rounded-3xl p-6 flex flex-col gap-4 shadow-lg">
                <div className="flex items-start gap-4">
                  <div className="bg-[#0B172A] border-2 border-[#334155] rounded-2xl p-4 relative flex-1">
                    <p className="text-white font-bold text-sm">
                      {feedback === "idle" && "¡Miau! Escribe un resumen de lo que has aprendido. Si aciertas, ganas monedas."}
                      {feedback === "correct" && "¡Excelente ortografía! +15 Monedas al banco global."}
                      {feedback === "error" && "¡Uy! He encontrado algunos errores. Revisa lo que he marcado."}
                    </p>
                  </div>
                  <img src="/katia.gif" alt="Katia" className="w-20 h-20 object-contain" onError={(e) => (e.currentTarget.src = 'https://i.imgur.com/8QG9sW6.png')} />
                </div>

                <textarea
                  value={spellingText}
                  onChange={(e) => { setSpellingText(e.target.value); if (feedback !== "idle") setFeedback("idle"); }}
                  placeholder="Escribe tu redacción aquí..."
                  style={{ color: feedback === "correct" ? "#4ade80" : feedback === "error" ? "#f87171" : "white" }}
                  className={`w-full min-h-[160px] border-2 rounded-2xl p-4 font-bold text-lg transition-all resize-none focus:outline-none
                    ${feedback === "idle" ? "bg-[#0F172A] border-[#334155]" : ""}
                    ${feedback === "correct" ? "bg-[#064e3b] border-[#10b981]" : ""}
                    ${feedback === "error" ? "bg-[#451a1a] border-[#ef4444]" : ""}
                  `}
                />

                {errors.length > 0 && (
                  <div className="bg-[#2d1616] border border-[#ef4444] rounded-xl p-3 flex flex-col gap-2">
                    {errors.slice(0, 3).map((err, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-[#f87171]">
                        <AlertCircle size={14} /> <span>Revisa "<strong>{err.word}</strong>": {err.message}</span>
                      </div>
                    ))}
                  </div>
                )}

                <button onClick={handleCheck} disabled={isChecking || !spellingText.trim()}
                  style={{ color: !spellingText.trim() ? "#6b7280" : feedback === "idle" ? "#0B172A" : "white" }}
                  className={`w-full py-4 rounded-2xl font-black text-xl uppercase border-b-4 transition-all
                    ${!spellingText.trim() ? "bg-[#334155] border-[#1E293B]" : 
                      feedback === "correct" ? "bg-[#22C55E] border-[#166534]" :
                      feedback === "error" ? "bg-[#EF4444] border-[#991B1B]" :
                      "bg-[#38BDF8] border-[#0284C7] hover:brightness-110 active:border-b-0 active:translate-y-1"}
                  `}>
                  {isChecking ? "Revisando..." : "Comprobar"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VISTA REPASO Y JUEGOS */}
        {activeTab === "repaso" && (
          <div className="flex flex-col gap-12 items-center w-full">
            <div className="w-full max-w-2xl">
              <div className="flex items-center gap-3 mb-6 border-b-2 border-[#1E293B] pb-4">
                <FileText className="text-[#8B5CF6]" size={28} />
                <h2 className="text-3xl font-bold">Tarjetas de Repaso</h2>
              </div>
              <div className="flex flex-col items-center gap-6">
                <div onClick={() => setIsFlipped(!isFlipped)} className="w-full min-h-[220px] bg-[#1E293B] border-2 border-[#334155] rounded-3xl p-8 flex flex-col justify-center items-center text-center cursor-pointer shadow-lg">
                  {!isFlipped ? (
                    <><span className="text-gray-400 text-xs font-bold uppercase mb-4 flex items-center gap-2"><RotateCw size={14} /> Pregunta</span>
                    <p className="text-white font-bold text-2xl" style={{ color: 'white' }}>{flashcards[currentCardIndex]?.pregunta}</p></>
                  ) : (
                    <><span className="text-[#38BDF8] text-xs font-bold uppercase mb-4 flex items-center gap-2"><CheckCircle size={14} /> Respuesta</span>
                    <p className="font-bold text-2xl" style={{ color: '#38BDF8' }}>{flashcards[currentCardIndex]?.respuesta}</p></>
                  )}
                </div>
                <div className="flex gap-4 w-full">
                  <button onClick={() => {setIsFlipped(false); setCurrentCardIndex(prev => (prev - 1 + flashcards.length) % flashcards.length)}} className="flex-1 bg-[#0F172A] border-2 border-[#334155] border-b-4 py-4 rounded-2xl flex justify-center text-white"><ChevronLeft /></button>
                  <button onClick={() => {setIsFlipped(false); setCurrentCardIndex(prev => (prev + 1) % flashcards.length)}} className="flex-1 bg-[#0F172A] border-2 border-[#334155] border-b-4 py-4 rounded-2xl flex justify-center text-white"><ChevronRight /></button>
                </div>
              </div>
            </div>

            {/* QUIZ (EJERCICIOS) */}
            <div className="w-full max-w-2xl border-t-2 border-[#1E293B] pt-12">
              <div className="flex items-center gap-3 mb-6">
                <BrainCircuit className="text-[#FBBF24]" size={28} />
                <h2 className="text-3xl font-bold text-white">¡Gana Monedas!</h2>
              </div>
              <div className="bg-[#1E293B] border-2 border-[#334155] rounded-3xl p-8 shadow-lg">
                <h3 className="text-xl font-bold text-white text-center mb-6" style={{ color: 'white' }}>{PREDEFINED_QUIZ[quizIndex].q}</h3>
                <div className="flex flex-col gap-4">
                  {quizOptions.map((opt, idx) => (
                    <button 
                      key={idx} 
                      onClick={() => handleQuizAnswer(opt)} 
                      disabled={quizFeedback !== "idle"}
                      style={{ color: 'white' }} 
                      className={`w-full p-4 rounded-2xl font-bold text-left border-2 border-b-4 transition-all
                        ${quizFeedback === "idle" ? "bg-[#0B172A] border-[#334155] hover:border-[#38BDF8]" : 
                          opt === PREDEFINED_QUIZ[quizIndex].a ? "bg-[#22C55E] border-[#166534]" : "bg-[#0B172A] border-[#334155] opacity-50"}
                      `}>
                      {opt}
                    </button>
                  ))}
                </div>
                {quizFeedback === "correct" && <p className="text-center text-[#22C55E] font-black text-xl animate-bounce mt-4">¡Correcto! +10 Monedas</p>}
                {quizFeedback === "error" && <p className="text-center text-[#EF4444] font-black text-xl mt-4">Ups... Te han restado 5 monedas</p>}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
