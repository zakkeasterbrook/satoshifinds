import { buildWelcomeEmail } from "../../../lib/welcome-email.mjs";

export const dynamic = "force-static";

export function GET() {
  const { html } = buildWelcomeEmail({ preview: true });
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex, follow",
      "Referrer-Policy": "no-referrer",
    },
  });
}
