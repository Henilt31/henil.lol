import fs from "node:fs";
import path from "node:path";
import { isOwnerRequest } from "@/lib/journal-auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const pagePath = path.join(process.cwd(), "cool-shit", "src", "page.html");
    let html = fs.readFileSync(pagePath, "utf-8");

    if (isOwnerRequest(req)) {
      html = html.replace("window.OWNER=false", "window.OWNER=true");
    }

    return new Response(html, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        "x-content-type-options": "nosniff",
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return new Response(`Error loading journal: ${message}`, { status: 500 });
  }
}
