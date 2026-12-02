import Link from "next/link";

import styles from "./GiftSeasonBanner.module.css";

export default function GiftSeasonBanner() {
  return (
    <aside className={styles.banner} aria-label="Seasonal gift guide">
      <div className={`wrap ${styles.inner}`}>
        <p className="kicker">CHRISTMAS GIFT GUIDE</p>
        <p className={styles.copy}>Compare Pokémon gifts, 30th Celebration products and last-minute options.</p>
        <Link className="text-link" href="/gifts">
          Find their gift
        </Link>
      </div>
    </aside>
  );
}
