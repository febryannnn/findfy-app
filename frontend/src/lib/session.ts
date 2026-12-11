import type { NextRequest } from "next/server";

export const TOKEN_COOKIE = "findfy_token";
export const API_URL = process.env.API_URL ?? "http://127.0.0.1:8010";

export function cookieOptions(request: NextRequest) {
  const protocol = request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol;
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: protocol.startsWith("https"),
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // sama dengan masa berlaku token Sanctum
  };
}

export const apiDown = () =>
  Response.json({ message: "Server API tidak bisa dihubungi. Pastikan Laravel sudah berjalan." }, { status: 502 });
