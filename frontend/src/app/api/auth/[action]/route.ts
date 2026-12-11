import { NextResponse, type NextRequest } from "next/server";
import { API_URL, TOKEN_COOKIE, apiDown, cookieOptions } from "@/lib/session";

// Login dan register lewat sini supaya token hanya tersimpan di cookie httpOnly.
export async function POST(request: NextRequest, context: RouteContext<"/api/auth/[action]">) {
  const { action } = await context.params;

  if (action === "logout") {
    const token = request.cookies.get(TOKEN_COOKIE)?.value;
    if (token) {
      await fetch(`${API_URL}/api/logout`, {
        method: "POST",
        headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
      }).catch(() => null);
    }
    const response = NextResponse.json({ ok: true });
    response.cookies.delete(TOKEN_COOKIE);
    return response;
  }

  if (action !== "login" && action !== "register") {
    return NextResponse.json({ message: "Tidak ditemukan." }, { status: 404 });
  }

  const upstream = await fetch(`${API_URL}/api/${action}`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: await request.text(),
  }).catch(() => null);

  if (!upstream) return apiDown();

  const body = await upstream.json().catch(() => ({ message: "Respons API tidak valid." }));
  if (!upstream.ok) return NextResponse.json(body, { status: upstream.status });

  const response = NextResponse.json({ user: body.user });
  response.cookies.set(TOKEN_COOKIE, body.token, cookieOptions(request));
  return response;
}
