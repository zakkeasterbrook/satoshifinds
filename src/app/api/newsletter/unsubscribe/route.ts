import { privatePage, readForm, unsubscribe, validRemovalCode } from "../../../../lib/newsletter";

export const runtime = "nodejs";

export function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code") || "";
  if (!validRemovalCode(code)) return privatePage("Check your removal link", "<p>Open the private link from your signup or a Satoshi Finds email.</p>", 400);
  return privatePage("Leave the email list?", `<form method="post" action="/api/newsletter/unsubscribe"><input type="hidden" name="code" value="${code}"><button type="submit">Remove my email address</button></form>`);
}

export async function POST(request: Request) {
  try {
    const queryCode = new URL(request.url).searchParams.get("code") || "";
    const oneClick = validRemovalCode(queryCode);
    const data = await readForm(request, oneClick);
    const code = oneClick
      ? (data?.get("List-Unsubscribe") === "One-Click" ? queryCode : "")
      : data?.get("code") || "";
    if (!validRemovalCode(code)) return privatePage("Check your removal link", "<p>Open the full link and try again.</p>", 400);
    const removed = await unsubscribe(code);
    return removed
      ? privatePage("You're off the list", "<p>Your email address has been removed.</p>")
      : privatePage("This removal link is inactive", "<p>If you signed up more than once, use your original removal link. A link also becomes inactive once the address has been removed.</p>");
  } catch {
    return privatePage("Please try again", "<p>We couldn't complete your request. Open the same removal link to try again.</p>", 503);
  }
}
