// Monetization settings. Every value is optional: leave it blank and that
// feature stays off. NEXT_PUBLIC_* values are read at build time, so set them
// in Vercel and redeploy.
const clean = (value: string | undefined) => (value || "").trim();

export const monetization = {
  ebayCampaignId: clean(process.env.NEXT_PUBLIC_EBAY_CAMPAIGN_ID),
  adsenseClient: clean(process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID),
  adsenseSlot: clean(process.env.NEXT_PUBLIC_ADSENSE_SLOT),
  emailProvider: clean(process.env.NEXT_PUBLIC_EMAIL_PROVIDER).toLowerCase(),
  buttondownUsername: clean(process.env.NEXT_PUBLIC_BUTTONDOWN_USERNAME),
  kitFormId: clean(process.env.NEXT_PUBLIC_KIT_FORM_ID),
  mailchimpAction: clean(process.env.NEXT_PUBLIC_MAILCHIMP_ACTION),
  emailAction: clean(process.env.NEXT_PUBLIC_EMAIL_ACTION),
  emailField: clean(process.env.NEXT_PUBLIC_EMAIL_FIELD) || "email",
  emailMethod: clean(process.env.NEXT_PUBLIC_EMAIL_METHOD).toLowerCase() === "get" ? "get" : "post",
};

export type EmailForm = {
  action: string;
  method: "get" | "post";
  field: string;
  hidden: Record<string, string>;
};

// Returns null until a provider and its required value are configured.
export function emailForm(): EmailForm | null {
  const m = monetization;
  switch (m.emailProvider) {
    case "buttondown":
      return m.buttondownUsername
        ? { action: `https://buttondown.com/api/emails/embed-subscribe/${encodeURIComponent(m.buttondownUsername)}`, method: "post", field: "email", hidden: { embed: "1" } }
        : null;
    case "kit":
      return m.kitFormId
        ? { action: `https://app.kit.com/forms/${encodeURIComponent(m.kitFormId)}/subscriptions`, method: "post", field: "email_address", hidden: {} }
        : null;
    case "mailchimp":
      return m.mailchimpAction ? { action: m.mailchimpAction, method: "post", field: "EMAIL", hidden: {} } : null;
    case "custom":
      return m.emailAction ? { action: m.emailAction, method: m.emailMethod as "get" | "post", field: m.emailField, hidden: {} } : null;
    default:
      return null;
  }
}

export function ebayLink(query: string) {
  const params = new URLSearchParams({ _nkw: query.replace(/\s+/g, " ").trim() });
  const id = monetization.ebayCampaignId;
  if (id) {
    // eBay Partner Network rover-style parameters for a plain search link.
    params.set("mkcid", "1");
    params.set("mkrid", "711-53200-19255-0");
    params.set("siteid", "0");
    params.set("campid", id);
    params.set("toolid", "10001");
    params.set("mkevt", "1");
  }
  return { href: `https://www.ebay.com/sch/i.html?${params.toString()}`, affiliate: Boolean(id) };
}
