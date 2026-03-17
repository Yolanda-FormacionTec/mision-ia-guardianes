import { NextResponse } from "next/server";
import { ORTHOGRAPHY_LOOKUP } from "@/lib/orthographyMissionData";

type SpellingIssue = {
  word: string;
  message: string;
  suggestion?: string;
};

function sanitizeToken(token: string) {
  return token.toLowerCase().replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "");
}

function getCustomIssues(text: string): SpellingIssue[] {
  const tokens = text.match(/[\p{L}áéíóúÁÉÍÓÚñÑüÜ]+/gu) ?? [];

  return tokens.flatMap((token) => {
    const clean = sanitizeToken(token);
    const rule = ORTHOGRAPHY_LOOKUP[clean];

    if (!rule) {
      return [];
    }

    return [{
      word: token,
      message: rule.message,
      suggestion: rule.correct,
    }];
  });
}

async function getLanguageToolIssues(text: string): Promise<SpellingIssue[]> {
  try {
    const params = new URLSearchParams({ text, language: "es" });
    const response = await fetch("https://api.languagetool.org/v2/check", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
    });

    if (!response.ok) {
      return [];
    }

    const data = await response.json();

    return (data.matches ?? []).map((match: any) => ({
      word: text.substring(match.offset, match.offset + match.length),
      message: match.message || "Error de ortografía detectado",
      suggestion: match.replacements?.[0]?.value,
    }));
  } catch {
    return [];
  }
}

function dedupeIssues(issues: SpellingIssue[]) {
  const seen = new Set<string>();

  return issues.filter((issue) => {
    const key = `${issue.word.toLowerCase()}::${issue.message}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

export async function POST(request: Request) {
  try {
    const { texto } = await request.json();

    if (!texto || typeof texto !== "string") {
      return NextResponse.json({ error: "Texto requerido" }, { status: 400 });
    }

    const [customIssues, languageToolIssues] = await Promise.all([
      Promise.resolve(getCustomIssues(texto)),
      getLanguageToolIssues(texto),
    ]);

    const issues = dedupeIssues([...customIssues, ...languageToolIssues]);

    if (issues.length > 0) {
      return NextResponse.json({
        error: issues[0].message,
        errors: issues,
      });
    }

    return NextResponse.json({ puntos: 50, mensaje: "Texto correcto" });
  } catch {
    return NextResponse.json(
      { error: "Error al validar la ortografía" },
      { status: 500 }
    );
  }
}
