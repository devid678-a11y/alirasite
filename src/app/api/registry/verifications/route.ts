import { NextRequest, NextResponse } from "next/server";
import { searchArshinBySerial } from "@/app/actions/grsi";

export async function GET(request: NextRequest) {
  const p = request.nextUrl.searchParams;
  const result = await searchArshinBySerial(p.get("serial") || "", p.get("registry") || "", {
    title: p.get("title") || "",
    organization: p.get("organization") || "",
    designation: p.get("designation") || "",
    page: Math.max(1, Math.floor(Number(p.get("page")) || 1)),
    pageSize: Number(p.get("pageSize")) || 20,
    year: p.get("year") || "",
  });
  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
}
