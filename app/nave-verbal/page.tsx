"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

const NaveVerbalMulti = dynamic(() => import("@/components/NaveVerbalMulti"), {
  ssr: false,
  loading: () => <p>Cargando juego...</p>,
});

export default function NaveVerbalPage() {
  const [start, setStart] = useState(false);

  return (
    <main className="admin-root">
      <h1 className="card-title">🎮 Nave Verbal</h1>

      {!start && (
        <button
          onClick={() => setStart(true)}
          className="px-6 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700"
        >
          Empezar juego
        </button>
      )}

      {start && <NaveVerbalMulti />}
    </main>
  );
}
