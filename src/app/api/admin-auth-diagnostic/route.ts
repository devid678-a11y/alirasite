import { getAdminAuthDiagnostics } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(await getAdminAuthDiagnostics(), {
    headers: { "Cache-Control": "no-store" },
  });
}
