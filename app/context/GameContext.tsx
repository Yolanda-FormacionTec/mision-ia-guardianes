"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

// Definimos la estructura de nuestros datos de gamificación
interface GameState {
  xp: number;
  coins: number;
  starEnergy: number;
  breachUnlocked: boolean;
  protocolTriggered: boolean;
  addXp: (amount: number) => void;
  addCoins: (amount: number) => void;
  removeCoins: (amount: number) => boolean; // Devuelve true si pudo restar, false si no hay saldo
  acknowledgeProtocol: () => void;
}

// Creamos el contexto
const GameContext = createContext<GameState | undefined>(undefined);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [xp, setXp] = useState(0);
  const [coins, setCoins] = useState(50); // 50 monedas de bienvenida iniciales
  const [breachUnlocked, setBreachUnlocked] = useState(false);
  const [protocolTriggered, setProtocolTriggered] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // 1. Cargar datos guardados en el navegador al entrar a la web
  useEffect(() => {
    const storedXp = localStorage.getItem("guardianes_xp");
    const storedCoins = localStorage.getItem("guardianes_coins");
    const storedBreachUnlocked = localStorage.getItem("guardianes_breach_unlocked");
    const storedProtocolSeen = localStorage.getItem("guardianes_protocol_seen");
    
    if (storedXp) setXp(parseInt(storedXp, 10));
    if (storedCoins) setCoins(parseInt(storedCoins, 10));
    if (storedBreachUnlocked === "true") setBreachUnlocked(true);
    if (storedProtocolSeen !== "true") setProtocolTriggered(false);
    
    setIsLoaded(true); // Evita errores de hidratación en Next.js
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    if (xp >= 100 && !breachUnlocked) {
      setBreachUnlocked(true);
      setProtocolTriggered(true);
      localStorage.setItem("guardianes_breach_unlocked", "true");
    }
  }, [xp, breachUnlocked, isLoaded]);

  // 2. Guardar automáticamente cada vez que los puntos o monedas cambian
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("guardianes_xp", xp.toString());
      localStorage.setItem("guardianes_coins", coins.toString());
    }
  }, [xp, coins, isLoaded]);

  // Funciones de control seguras
  const addXp = (amount: number) => setXp((prev) => prev + amount);
  
  const addCoins = (amount: number) => setCoins((prev) => prev + amount);
  
  const removeCoins = (amount: number) => {
    if (coins >= amount) {
      setCoins((prev) => prev - amount);
      return true; // Transacción exitosa (Ej: comprar pista)
    }
    return false; // Saldo insuficiente
  };

  const acknowledgeProtocol = () => {
    setProtocolTriggered(false);
    localStorage.setItem("guardianes_protocol_seen", "true");
  };

  return (
    <GameContext.Provider value={{ xp, coins, starEnergy: xp, breachUnlocked, protocolTriggered, addXp, addCoins, removeCoins, acknowledgeProtocol }}>
      {children}
    </GameContext.Provider>
  );
}

// Hook personalizado para usar en cualquier página
export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error("useGame debe usarse dentro de un GameProvider");
  }
  return context;
}
