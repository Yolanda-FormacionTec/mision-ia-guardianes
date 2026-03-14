import { NextResponse } from "next/server";

const REGLAS_ORTOGRAFIA: { error: RegExp; correccion: string }[] = [
  { error: /\bhaver\b/gi, correccion: "haber" },
  { error: /\bhiso\b/gi, correccion: "hizo" },
  { error: /\bexámen\b/gi, correccion: "examen" },
  { error: /\bcamion\b/gi, correccion: "camión" },
  { error: /\barbol\b/gi, correccion: "árbol" },
  { error: /\bvalla\b/gi, correccion: "vaya" },
  { error: /\bcazería\b/gi, correccion: "cacería" },
  { error: /\bfacil\b/gi, correccion: "fácil" },
  { error: /\baccion\b/gi, correccion: "acción" },
  { error: /\bcorazon\b/gi, correccion: "corazón" },
  { error: /\bposter\b/gi, correccion: "póster" },
  { error: /\bsofa\b/gi, correccion: "sofá" },
  { error: /\btelevision\b/gi, correccion: "televisión" },
  { error: /\bavion\b/gi, correccion: "avión" },
  { error: /\bleccion\b/gi, correccion: "lección" },
  { error: /\bemocion\b/gi, correccion: "emoción" },
  { error: /\bperdon\b/gi, correccion: "perdón" },
  { error: /\bexplicacion\b/gi, correccion: "explicación" },
  { error: /\binformacion\b/gi, correccion: "información" },
  { error: /\bestacion\b/gi, correccion: "estación" }
];

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "No text provided" },
        { status: 400 }
      );
    }

    const original = text.toLowerCase();

    const normalizado = original
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ");

    const insultos = [
      "tonto", "idiota", "imbecil", "gilipollas", "capullo",
      "mierda", "asco", "puta", "puto", "zorra", "guarra",
      "subnormal", "bobo", "estupido", "payaso", "cerdo",
      "perra", "maricon", "pendejo", "baboso", "asqueroso",
      "rata", "basura"
    ];

    const frasesAgresivas = [
      "te odio",
      "me das asco",
      "eres una mierda",
      "ojalá te mueras",
      "no vales nada",
      "eres horrible",
      "nadie te quiere"
    ];

    const contieneInsulto = insultos.some((i) =>
      normalizado.split(/\s+/).some((p) => p.includes(i) || p === i)
    );
    const contieneFraseAgresiva = frasesAgresivas.some((f) =>
      original.includes(f)
    );

    if (contieneInsulto || contieneFraseAgresiva) {
      return NextResponse.json({
        insulto: true,
        mensaje: "El texto contiene lenguaje inapropiado.",
        corrected: text,
        faltas: 0
      });
    }

    let corrected = text;
    let faltas = 0;

    REGLAS_ORTOGRAFIA.forEach(({ error, correccion }) => {
      const matches = corrected.match(error);
      if (matches) {
        faltas += matches.length;
        corrected = corrected.replace(error, correccion);
      }
    });

    return NextResponse.json({
      insulto: false,
      corrected,
      faltas
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}
