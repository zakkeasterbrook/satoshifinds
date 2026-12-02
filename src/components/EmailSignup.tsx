import { emailForm } from "../lib/monetization";
import EmailSignupForm from "./EmailSignupForm";

// Email signup. Until NEXT_PUBLIC_EMAIL_PROVIDER=buttondown and
// NEXT_PUBLIC_BUTTONDOWN_USERNAME are set, this is a disabled placeholder
// that does not collect an address or post to a broken form.
export default function EmailSignup({
  heading = "Stay curious",
  tag,
}: {
  heading?: string;
  tag?: string;
}) {
  const form = emailForm();
  return (
    <section className="email-signup wrap" aria-labelledby="email-signup-title">
      <div>
        <p className="kicker">THE NEXT GOOD FIND</p>
        <h2 id="email-signup-title">{heading}</h2>
        <p>New research and overlooked details, sent when there is something worth reading. No spam.</p>
      </div>
      {form ? (
        <EmailSignupForm form={form} tag={tag} />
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
