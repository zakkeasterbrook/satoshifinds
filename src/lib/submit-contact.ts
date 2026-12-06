import { site } from "./site";

/** Label for the contact link that matches where it points. Never a personal address. */
export function contactLink() {
  const href = site.contact;
  if (href.startsWith("mailto:")) return { href, label: "Email us", external: false };
  try {
    const host = new URL(href).hostname.replace(/^www\./, "");
    if (host === "x.com" || host === "twitter.com") return { href, label: "Message us on X", external: true };
    if (host.endsWith("instagram.com")) return { href, label: "Message us on Instagram", external: true };
  } catch { /* relative URL */ }
  return { href, label: "Contact us", external: /^https?:/.test(href) };
}
