"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

const TildeInvaders = dynamic(() => import("@/app/components/TildeInvaders"), {
  ssr: false,
});


export default function TildeLocuraPage() {
  const [start, setStart] = useState(false);

  return (
    <main className="admin-root text-center text-white">
      <h1 className="card-title mb-6">🎮 Tilde Invaders</h1>

      {!start && (
        <button
          onClick={() => setStart(true)}
          className="px-6 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700"
        >
          Empezar juego
        </button>
      )}

      {start && <TildeInvaders />}
    </main>
  );
}
