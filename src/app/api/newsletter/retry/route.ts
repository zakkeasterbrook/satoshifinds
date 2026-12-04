import { createHash, timingSafeEqual } from "node:crypto";
import { retryWelcomeBatch } from "../../../../lib/newsletter-welcome-delivery";

export const runtime = "nodejs";
export const maxDuration = 300;
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const digest = (text: string) => createHash("sha256").update(text).digest();
  const authorization = request.headers.get("authorization") || "";
  const headers = { "Cache-Control": "private, no-store" };
  if (!secret || !timingSafeEqual(digest(authorization), digest("Bearer " + secret))) {
    return Response.json({ error: "Unauthorized" }, { status: 401, headers });
  }
  if (process.env.VERCEL_ENV !== "production") {
    return Response.json({ senderConfigured: false, scanned: 0, counts: {} }, { headers });
  }
  try {
    return Response.json(await retryWelcomeBatch(), { headers });
  } catch {
    return Response.json({ error: "The welcome email queue could not be checked." }, { status: 503, headers });
  }
}
