import { checkAuth } from "@/app/actions/auth";
import { isSpam, loadSubmissions } from "../submissions";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!(await checkAuth())) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  const spamFolder = new URL(request.url).searchParams.get("folder") === "spam";
  const submissions = (await loadSubmissions()).filter(row => isSpam(row) === spamFolder);
  return new NextResponse(JSON.stringify(submissions, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${spamFolder ? "alira-spam" : "alira-submissions"}.json"`,
      "Cache-Control": "no-store, max-age=0",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
