import { NextResponse, type NextRequest } from "next/server";
import { TOKEN_COOKIE } from "@/lib/session";

// Pengalihan awal saja; otorisasi sebenarnya tetap diperiksa Laravel.
export function proxy(request: NextRequest) {
  const loggedIn = request.cookies.has(TOKEN_COOKIE);
  const { pathname } = request.nextUrl;
  const isAuthPage = pathname === "/login" || pathname === "/register";

  if (!loggedIn && !isAuthPage) return NextResponse.redirect(new URL("/login", request.url));
  if (loggedIn && isAuthPage) return NextResponse.redirect(new URL("/dashboard", request.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard", "/barang/:path*", "/klaim", "/laporan", "/admin/:path*", "/login", "/register"],
};
