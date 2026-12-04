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
  native?: boolean;
  providerName?: string;
  action: string;
  method: "get" | "post";
  field: string;
  hidden: Record<string, string>;
};

// Buttondown usernames are the last path segment of buttondown.com/<username>.
function isButtondownUsername(value: string) {
  return /^[A-Za-z0-9](?:[A-Za-z0-9._-]{0,62}[A-Za-z0-9])?$/.test(value);
}

// Returns null until a provider and its required value are configured.
// A missing or invalid value must never produce a broken form action.
export function emailForm(): EmailForm | null {
  const m = monetization;
  switch (m.emailProvider) {
    case "":
    case "vercel":
      return process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID
        ? { native: true, providerName: "Satoshi Finds", action: "/api/newsletter", method: "post", field: "email", hidden: {} }
        : null;
    case "buttondown":
      return isButtondownUsername(m.buttondownUsername)
        ? { providerName: "Buttondown", action: `https://buttondown.com/api/emails/embed-subscribe/${encodeURIComponent(m.buttondownUsername)}`, method: "post", field: "email", hidden: { embed: "1" } }
        : null;
    case "kit":
      return m.kitFormId
        ? { providerName: "Kit", action: `https://app.kit.com/forms/${encodeURIComponent(m.kitFormId)}/subscriptions`, method: "post", field: "email_address", hidden: {} }
        : null;
    case "mailchimp":
      return m.mailchimpAction ? { providerName: "Mailchimp", action: m.mailchimpAction, method: "post", field: "EMAIL", hidden: {} } : null;
    case "custom":
      return m.emailAction ? { action: m.emailAction, method: m.emailMethod as "get" | "post", field: m.emailField, hidden: {} } : null;
    default:
      return null;
  }
}

// ebayLink lives in the central affiliate config so blog placeholders and
// on-page "Find this on eBay" buttons share one implementation.
export { ebayLink } from "./affiliates";
