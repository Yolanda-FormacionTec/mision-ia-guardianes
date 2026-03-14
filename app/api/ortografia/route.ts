import { NextResponse } from "next/server";

// API de ortografía: recibe texto, devuelve puntos si está bien escrito
// Usa LanguageTool para verificar ortografía
export async function POST(request: Request) {
  try {
    const { texto } = await request.json();
    if (!texto || typeof texto !== "string") {
      return NextResponse.json({ error: "Texto requerido" }, { status: 400 });
    }

    const params = new URLSearchParams({ text: texto, language: "es" });
    const res = await fetch("https://api.languagetool.org/v2/check", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
    });
    const data = await res.json();

    if (data.matches && data.matches.length > 0) {
      return NextResponse.json({
        error: data.matches[0].message || "Error de ortografía detectado",
      });
    }

    // Texto correcto: devolver puntos
    return NextResponse.json({ puntos: 50 });
  } catch (e) {
    return NextResponse.json(
      { error: "Error al validar la ortografía" },
      { status: 500 }
    );
  }
}
