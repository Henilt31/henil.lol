import { NextResponse, type NextRequest } from "next/server";
import { hasOwnerSession } from "@/lib/owner-session";

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith("/owner/sign-in") || pathname === "/api/owner/session") {
    return NextResponse.next();
  }

  const ok = await hasOwnerSession(req.cookies.get("owner")?.value);
  if (ok) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const url = req.nextUrl.clone();
  url.pathname = "/private-missing";
  url.search = "";
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    "/write",
    "/write/:path*",
    "/preview",
    "/preview/:path*",
    "/keystatic",
    "/keystatic/:path*",
    "/owner",
    "/owner/:path*",
    "/api/owner/:path*",
  ],
};
