import { NextRequest, NextResponse } from "next/server";

const ADMIN_COOKIE = "guardianes_admin_session";
const ADMIN_SECRET = process.env.TEACHER_ACCESS_CODE || "guardianes-docente-2026";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const password = typeof body?.password === "string" ? body.password : "";

  if (password !== ADMIN_SECRET) {
    return NextResponse.json({ ok: false, message: "Código docente no válido." }, { status: 401 });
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