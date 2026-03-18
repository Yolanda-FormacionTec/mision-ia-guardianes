import { NextRequest, NextResponse } from "next/server";

const ADMIN_COOKIE = "guardianes_admin_session";
const ADMIN_SECRET = process.env.TEACHER_ACCESS_CODE || "guardianes-docente-2026";
const RECOVERY_SECRET = process.env.TEACHER_RECOVERY_CODE || "restaurar-guardianes-2026";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const recoveryCode = typeof body?.recoveryCode === "string" ? body.recoveryCode : "";

  if (recoveryCode !== RECOVERY_SECRET) {
    return NextResponse.json(
      { ok: false, message: "Código de recuperación docente no válido." },
      { status: 401 }
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set({
    name: ADMIN_COOKIE,
    value: ADMIN_SECRET,
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });

  return response;
}
