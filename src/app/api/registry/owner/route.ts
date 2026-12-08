import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id") || "";
  if (!/^[\w.-]{1,100}$/.test(id)) return NextResponse.json({ error: "Invalid record ID" }, { status: 400 });
  try {
    const response = await fetch(`https://fgis.gost.ru/fundmetrology/eapi/vri/${encodeURIComponent(id)}`, { signal: AbortSignal.timeout(12000), next: { revalidate: 900 } });
    if (!response.ok) throw new Error("Arshin error");
    const data = await response.json();
    const owner = data.result?.vriInfo?.miOwner;
    return NextResponse.json({ owner: typeof owner === "string" ? owner.trim() : "" });
  } catch {
    return NextResponse.json({ error: "Owner unavailable" }, { status: 502 });
  }
}
