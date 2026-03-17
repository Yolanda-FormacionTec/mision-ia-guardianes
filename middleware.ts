import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ADMIN_COOKIE = "guardianes_admin_session";
const ADMIN_SECRET = process.env.TEACHER_ACCESS_CODE || "guardianes-docente-2026";

export function middleware(request: NextRequest) {
  const adminSession = request.cookies.get(ADMIN_COOKIE)?.value;

  if (adminSession !== ADMIN_SECRET) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/dashboard";
    redirectUrl.searchParams.set("adminRequired", "1");
    return NextResponse.redirect(redirectUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/clasificado/:path*"],
};
