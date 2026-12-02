import Link from "next/link";

import { Arrow } from "./Icons";
import styles from "./GiftSeasonBanner.module.css";

export default function GiftSeasonBanner() {
  return (
    <aside className={styles.banner} aria-label="Seasonal gift guide">
      <div className={`wrap ${styles.inner}`}>
        <p className="kicker">GIFT GUIDE</p>
        <p className={styles.copy}>Pokémon gifts for parents, organized by age and budget.</p>
        <Link className="text-link" href="/gifts">
          Open the gift guide <Arrow />
        </Link>
      </div>
    </aside>
  );
}
