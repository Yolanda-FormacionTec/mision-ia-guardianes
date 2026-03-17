import { NextResponse } from "next/server";
import { ORTHOGRAPHY_RULES } from "@/lib/orthographyMissionData";

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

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

    ORTHOGRAPHY_RULES.forEach(({ wrong, correct }) => {
      const error = new RegExp(`\\b${escapeRegExp(wrong)}\\b`, "gi");
      const matches = corrected.match(error);
      if (matches) {
        faltas += matches.length;
        corrected = corrected.replace(error, correct);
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
