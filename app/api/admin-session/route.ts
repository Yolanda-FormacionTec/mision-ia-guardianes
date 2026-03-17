import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const ADMIN_COOKIE = "guardianes_admin_session";
const ADMIN_SECRET = process.env.TEACHER_ACCESS_CODE || "guardianes-docente-2026";

export async function GET() {
  const store = await cookies();
  const authenticated = store.get(ADMIN_COOKIE)?.value === ADMIN_SECRET;
  return NextResponse.json({ authenticated });
}