import Link from "next/link";
import { emailForm } from "../lib/monetization";

// Email signup. Until NEXT_PUBLIC_EMAIL_PROVIDER (and its provider value) is
// set, this is a disabled placeholder that does not collect an address.
export default function EmailSignup({ heading = "Stay curious" }: { heading?: string }) {
  const form = emailForm();
  return (
    <section className="email-signup wrap" aria-labelledby="email-signup-title">
      <div>
        <p className="kicker">THE NEXT GOOD FIND</p>
        <h2 id="email-signup-title">{heading}</h2>
        <p>New research and overlooked details, sent when there is something worth reading. No spam.</p>
      </div>
      {form ? (
        <form action={form.action} method={form.method} target="_blank" className="email-form">
          <label htmlFor="email-signup-input" className="visually-hidden">Email address</label>
          <input id="email-signup-input" type="email" name={form.field} placeholder="you@example.com" required autoComplete="email" />
          {Object.entries(form.hidden).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
          <button className="button primary" type="submit">Subscribe</button>
          <small>One-click unsubscribe. See the <Link href="/privacy">privacy policy</Link>.</small>
        </form>
      ) : (
        <div className="email-form" aria-disabled="true">
          <input type="email" placeholder="Mailing list opening soon" disabled aria-label="Email address (mailing list not open yet)" />
          <button className="button primary" type="button" disabled>Subscribe</button>
          <small>The mailing list is not open yet.</small>
        </div>
      )}
    </section>
  );
}
