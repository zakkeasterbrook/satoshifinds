import { privatePage, readForm, unsubscribe, validRemovalCode } from "../../../../lib/newsletter";

export const runtime = "nodejs";

export function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code") || "";
  if (!validRemovalCode(code)) return privatePage("Check your removal link", "<p>Open the private link from your signup or a Satoshi Finds email.</p>", 400);
  return privatePage("Leave the email list?", `<form method="post"><input type="hidden" name="code" value="${code}"><button type="submit">Remove my email address</button></form>`);
}

export async function POST(request: Request) {
  try {
    const data = await readForm(request);
    const code = data?.get("code") || "";
    if (!validRemovalCode(code)) return privatePage("Check your removal link", "<p>Open the full link and try again.</p>", 400);
    await unsubscribe(code);
    return privatePage("Removal request complete", "<p>Any subscription matching this private link has been removed.</p>");
  } catch {
    return privatePage("Please try again", "<p>We couldn't complete your request. Open the same removal link to try again.</p>", 503);
  }
}
