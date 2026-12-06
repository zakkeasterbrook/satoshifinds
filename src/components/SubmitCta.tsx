import Link from "next/link";
import styles from "../app/submit/submit.module.css";

/** "Got a rare one? Submit it" block for article footers and /shop. */
export default function SubmitCta({ placement }: { placement: string }) {
  return (
    <aside className={styles.cta} aria-label="Submit a collectible">
      <div>
        <h2>Got a rare one? Submit it</h2>
        <p>Send photos of a rare card, sealed box, game, toy or comic. Satoshi reviews every submission privately.</p>
      </div>
      <Link className="button primary" href="/submit" data-growth="submit_cta" data-placement={placement}>Submit your find</Link>
    </aside>
  );
}
