import { emailForm } from "../lib/monetization";
import EmailSignupForm from "./EmailSignupForm";
import { site } from "../lib/site";

export default function EmailSignup({
  heading = "Stay curious",
  tag,
}: {
  heading?: string;
  tag?: string;
}) {
  const form = emailForm();
  return (
    <section id="newsletter" className="email-signup wrap" aria-label="Follow Satoshi Finds">
      <div>
        <p className="kicker">THE NEXT GOOD FIND</p>
        <h2>{form ? heading : "Keep finding more."}</h2>
        {form?.native ? (
          <p>Subscribe for occasional collector updates and request two free illustrated books by email. Start with <em>Before the Booster</em>, about the 1996 Pokémon Carddass cards, and explore <em>1999 One Piece: The First Bandai Cards</em>.</p>
        ) : (
          <p>{form ? "Original research, practical collecting guides, and new tools. Subscribe for updates when there is something worth reading." : "Follow new investigations on Instagram or X, or add the free research feed to your RSS reader."}</p>
        )}
      </div>
      {form ? (
        <EmailSignupForm form={form} tag={tag} />
      ) : (
        <div className="email-form">
          <a className="button primary" href={site.instagram} target="_blank" rel="noopener noreferrer" data-growth="follow">Follow on Instagram</a>
          <a className="button outline" href={site.x} target="_blank" rel="noopener noreferrer" data-growth="follow">Follow on X</a>
          <a className="button outline" href="/feed.xml" data-growth="rss">Get the RSS feed</a>
        </div>
      )}
    </section>
  );
}
