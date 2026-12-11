import { NextResponse, type NextRequest } from "next/server";
import { API_URL, TOKEN_COOKIE, apiDown } from "@/lib/session";

// Meneruskan /api/* ke Laravel sambil menempelkan token dari cookie.
async function forward(request: NextRequest, context: RouteContext<"/api/[...path]">) {
  const { path } = await context.params;

  // Endpoint yang mengembalikan token hanya boleh lewat /api/auth/*.
  if (["login", "register", "logout"].includes(path[0]) || path.includes("..")) {
    return NextResponse.json({ message: "Tidak ditemukan." }, { status: 404 });
  }

  const headers = new Headers({ Accept: "application/json" });
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("Content-Type", contentType);
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const hasBody = !["GET", "HEAD"].includes(request.method);
  const upstream = await fetch(`${API_URL}/api/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`, {
    method: request.method,
    headers,
    body: hasBody ? await request.arrayBuffer() : undefined,
    cache: "no-store",
  }).catch(() => null);

  if (!upstream) return apiDown();

  const responseHeaders = new Headers();
  for (const name of ["content-type", "content-disposition"]) {
    const value = upstream.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  const response = new NextResponse(upstream.status === 204 ? null : upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
  if (upstream.status === 401) response.cookies.delete(TOKEN_COOKIE);
  return response;
}

export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE };
