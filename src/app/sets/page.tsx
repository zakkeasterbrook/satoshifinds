import type { Metadata } from "next";
import Link from "next/link";

import JsonLd from "../../components/JsonLd";
import { pageMetadata } from "../../lib/page-metadata";
import {
  SET_REVALIDATE_SECONDS,
  cardCountLabel,
  formatPriceDate,
  formatUsd,
  getSetGuides,
  priceAttribution,
  sealedPrice,
} from "../../lib/set-guides";
import { breadcrumbJsonLd, itemListJsonLd } from "../../lib/structured-data";
import styles from "./sets.module.css";

export const revalidate = SET_REVALIDATE_SECONDS;

export const metadata: Metadata = pageMetadata({
  title: "Pokemon Set Guides & Card Lists",
  description:
    "Scarlet & Violet set guides with dated Elite Trainer Box and chase-card prices, a full checklist, and buy links. Every price shows its source and date.",
  path: "/sets",
});

export default function SetsIndexPage() {
  const sets = getSetGuides();

  return (
    <main id="content" className={`wrap page-intro ${styles.page}`}>
      <JsonLd
        data={itemListJsonLd({
          name: "Satoshi Finds Pokémon set guides",
          description: "Set checklists, chase cards, and dated sealed prices for Scarlet & Violet expansions.",
          url: "/sets",
          items: sets.map((set) => ({
            name: set.name,
            url: `/sets/${encodeURIComponent(set.slug)}`,
          })),
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Satoshi Finds", url: "/" },
          { name: "Set guides", url: "/sets" },
        ])}
      />
      <p className={`kicker ${styles.kicker}`}>POKÉMON SET GUIDES</p>
      <h1 className={styles.heading}>
        Set lists,<br />
        <em>with dated prices.</em>
      </h1>
      <p className={`hero-deck ${styles.deck}`}>
        English Scarlet & Violet set guides, newest first, with Elite Trainer Box and booster-box prices, three chase cards, a full checklist, and buy links. Every price names its source and the day it was read. More sets can be added from the same snapshot.
      </p>
      <ul className={styles.sets}>
        {sets.map((set) => {
          const etb = sealedPrice(set, set.sealed?.etb);
          const box = sealedPrice(set, set.sealed?.boosterBox);
          const sealed = etb || box;
          return (
            <li key={set.slug}>
              <Link href={`/sets/${encodeURIComponent(set.slug)}`}>
                <span>{set.releaseDate || set.series}</span>
                <strong>{set.name}</strong>
                <p>
                  {cardCountLabel(set)} cards
                  {etb?.market != null ? ` · ETB ${formatUsd(etb.market)}` : box?.market != null ? ` · box ${formatUsd(box.market)}` : ""}
                </p>
                {sealed ? <p>{priceAttribution(sealed)}</p> : null}
              </Link>
            </li>
          );
        })}
      </ul>
      {sets[0]?.sealed?.date || sets[0]?.sources.tcgcsvUpdated ? (
        <p className={styles.priceNote}>
          Market prices last read {formatPriceDate(sets[0].sealed?.date || sets[0].sources.tcgcsvUpdated)} from TCGplayer, via tcgcsv.com.
        </p>
      ) : null}
    </main>
  );
}
