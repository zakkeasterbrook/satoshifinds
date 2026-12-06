import type { Metadata } from "next";
import ReviewQueue from "../../../components/ReviewQueue";
import styles from "../submit.module.css";

export const metadata: Metadata = {
  title: "Review submissions | Satoshi Finds",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function ReviewPage() {
  return (
    <main id="content" className={`wrap ${styles.page}`}>
      <header className={styles.intro}>
        <p className="kicker">PRIVATE</p>
        <h1>Submission review queue.</h1>
        <p className={styles.deck}>Approve or reject reader submissions. Approving only marks a submission as cleared to feature; nothing is published automatically.</p>
      </header>
      <ReviewQueue />
    </main>
  );
}
