import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";

const PROTECTED_PREFIXES = [
  "/console",
  "/dashboard",
  "/profile",
  "/trades",
  "/analytics",
  "/ai-analysis",
  "/resources",
  "/forum",
];

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (!isProtected) return NextResponse.next();

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySession(token) : null;

  if (!session) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (pathname === "/console" || pathname.startsWith("/console/")) {
    if (session.role !== "ADMIN") {
      const url = req.nextUrl.clone();
      url.pathname = "/dashboard";
      url.searchParams.set("notice", "administrator-required");
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/console", "/console/:path*", "/dashboard/:path*", "/profile/:path*", "/trades/:path*", "/analytics/:path*", "/ai-analysis/:path*", "/resources/:path*", "/forum/:path*"],
};
