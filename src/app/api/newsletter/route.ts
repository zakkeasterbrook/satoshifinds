import { after } from "next/server";
import { deliverWelcome } from "../../../lib/newsletter-welcome-delivery";
import { emailForm } from "../../../lib/monetization";
import { normalizeEmail, privatePage, readForm, subscribe, subscriptionMessage, temporaryError } from "../../../lib/newsletter";

export const runtime = "nodejs";
const topicNames = new Set(["home", "blog", "blog-base-set-museum", "buying-guides", "start", "stories", "research"]);
const attempts = new Map<string, number>();
let windowEndsAt = 0;

function tooManyRequests(request: Request) {
  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0];
  if (!ip) return false;
  if (Date.now() >= windowEndsAt) {
    attempts.clear();
    windowEndsAt = Date.now() + 60_000;
  }
  const count = attempts.get(ip) || 0;
  if (count >= 10 || (count === 0 && attempts.size >= 4096)) return true;
  attempts.set(ip, count + 1);
  return false;
}

export async function POST(request: Request) {
  const json = request.headers.get("accept")?.includes("application/json");
  const reply = (message: string, status: number, removal?: string) => {
    if (json) return Response.json({ message, removal }, { status, headers: { "Cache-Control": "no-store" } });
    const manage = removal ? `<p>For a new signup, save <a href="${removal}">your private removal link</a>. If you signed up before, your original link still works.</p>` : "";
    const reads = status === 200 ? '<p><a href="/newsletter/welcome">Open your two free reads</a></p>' : "";
    return privatePage(status === 200 ? "Email updates" : "Try your signup again", `<p>${message}</p>${reads}${manage}`, status);
  };
  if (!emailForm()?.native) return reply("Email signup is unavailable here.", 503);
  try {
    const data = await readForm(request);
    if (!data) return reply("Please use the email signup form on Satoshi Finds.", 400);
    if (data.get("website")) return reply(subscriptionMessage, 200);
    const email = normalizeEmail(data.get("email") || "");
    if (!email) return reply("Enter a valid email address and try again.", 400);
    if (tooManyRequests(request)) return reply("Please wait a minute and try again.", 429);
    const topic = data.get("tag") || "";
    const { removal, delivery } = await subscribe(email, topicNames.has(topic) ? topic : "site");
    if (delivery && process.env.VERCEL_ENV === "production" && process.env.RESEND_API_KEY) {
      try {
        after(async () => { await deliverWelcome(delivery.path, delivery.code); });
      } catch {
        // The signup is already saved. Cron will pick up its pending welcome.
      }
    }
    return reply(subscriptionMessage, 200, removal);
  } catch {
    return reply(temporaryError, 503);
  }
}
