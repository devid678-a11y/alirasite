import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_CRM_API = "https://46.254.20.209/cabinet_api.php";

async function proxy(request: Request) {
  const incoming = new URL(request.url);
  const upstreamBase = process.env.CRM_CABINET_API_URL || DEFAULT_CRM_API;
  let upstream: URL;

  try {
    upstream = new URL(upstreamBase);
    if (upstream.protocol !== "https:" || upstream.username || upstream.password) {
      return NextResponse.json({ success: false, error: "Unavailable" }, { status: 503 });
    }
  } catch {
    return NextResponse.json({ success: false, error: "Unavailable" }, { status: 503 });
  }

  for (const [key, value] of incoming.searchParams) upstream.searchParams.append(key, value);

  const headers = new Headers({ accept: "application/json" });
  for (const name of ["cookie", "content-type", "x-cabinet-request", "authorization"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  try {
    const response = await fetch(upstream, {
      method: request.method,
      headers,
      body: request.method === "POST" ? await request.arrayBuffer() : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
      redirect: "manual",
    });

    const forwarded = new Headers({
      "content-type": response.headers.get("content-type") || "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
    });
    const cookie = response.headers.get("set-cookie");
    if (cookie) forwarded.append("set-cookie", cookie);
    const retryAfter = response.headers.get("retry-after");
    if (retryAfter) forwarded.set("retry-after", retryAfter);

    return new Response(response.body, { status: response.status, headers: forwarded });
  } catch {
    return NextResponse.json({ success: false, error: "Unavailable" }, { status: 502 });
  }
}

export async function GET(request: Request) {
  return proxy(request);
}

export async function POST(request: Request) {
  return proxy(request);
}

