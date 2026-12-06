import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

import JsonLd from "../../../components/JsonLd";
import SetBuyButtons from "../../../components/SetBuyButtons";
import { getVisibleBlogPosts } from "../../../lib/blog";
import { pageMetadata } from "../../../lib/page-metadata";
import { cardPosition, setGuideBuyLinks } from "../../../lib/set-guide-links.mjs";
import {
  CARD_IMAGE_CREDIT,
  SET_REVALIDATE_SECONDS,
  cardCountLabel,
  formatUsd,
  getSetBySlug,
  getSetGuides,
  priceAttribution,
  printedNumber,
  setBuyLinks,
  setGuideDescription,
  setGuideHeading,
  setGuideKicker,
  setGuideTitle,
} from "../../../lib/set-guides";
import { breadcrumbJsonLd, itemListJsonLd } from "../../../lib/structured-data";
import styles from "../sets.module.css";

export const revalidate = SET_REVALIDATE_SECONDS;

export function generateStaticParams() {
  return getSetGuides().map((set) => ({ slug: set.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const set = getSetBySlug(slug);
  if (!set) return pageMetadata({ title: "Set guide", path: `/sets/${slug}` });
  return pageMetadata({
    title: setGuideTitle(set),
    description: setGuideDescription(set),
    path: `/sets/${set.slug}`,
  });
}

function Editorial({ content }: { content: string }) {
  if (!content) return null;
  return (
    <div className={styles.editorial}>
      <Markdown remarkPlugins={[remarkGfm]}>{content}</Markdown>
    </div>
  );
}

export default async function SetGuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const set = getSetBySlug(slug);
  if (!set) notFound();

  const { chases, sealed } = setBuyLinks(set);
  const siblings = getSetGuides().filter((item) => item.slug !== set.slug);
  const related = getVisibleBlogPosts().filter((post) => {
    const haystack = `${post.slug} ${post.title}`.toLowerCase();
    return haystack.includes(set.slug.replace(/-/g, " ")) || haystack.includes(set.name.toLowerCase());
  }).slice(0, 3);

  return (
    <main id="content" className={`wrap page-intro ${styles.page}`}>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Satoshi Finds", url: "/" },
          { name: "Set guides", url: "/sets" },
          { name: set.name, url: `/sets/${set.slug}` },
        ])}
      />
      <JsonLd
        data={itemListJsonLd({
          name: `${set.name} card list`,
          description: setGuideDescription(set),
          url: `/sets/${set.slug}`,
          items: set.cards.map((card) => ({
            name: `${card.name} ${printedNumber(card.number, set.printedTotal)}`,
            url: `/sets/${set.slug}#card-${card.number}`,
          })),
        })}
      />
      <Link className="breadcrumb" href="/sets">← Pokémon set guides</Link>
      <p className={`kicker ${styles.kicker}`}>{set.series.toUpperCase()}</p>
      <h1 className={styles.heading}>{setGuideHeading(set)}</h1>
      <p className={styles.meta}>{setGuideKicker(set)}</p>
      <p className={`hero-deck ${styles.deck}`}>
        {cardCountLabel(set)} English cards, with dated market prices for sealed product and the chase cards below. Every price names its source. Links are paid links; we may earn a commission.
      </p>
      <Editorial content={set.editorial?.intro || ""} />

      {sealed.length > 0 ? (
        <section className={styles.section} id="etb" aria-labelledby="sealed-heading">
          <p className="kicker">SEALED PRICES</p>
          <h2 id="sealed-heading">Elite Trainer Box and booster box</h2>
          <Editorial content={set.editorial?.sealedVerdict || ""} />
          <ul className={styles.prices}>
            {sealed.map((item) => (
              <li key={item.key} className={styles.priceCard}>
                <h3>{item.heading}</h3>
                {item.price?.market != null ? <p className={styles.amount}>{formatUsd(item.price.market)}</p> : <p>No dated market price in the snapshot yet.</p>}
                {item.price ? <p className={styles.priceNote}>{priceAttribution(item.price)}</p> : null}
                <SetBuyButtons links={item.links} storefront />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className={styles.section} id="chase-cards" aria-labelledby="chase-heading">
        <p className="kicker">CHASE CARDS</p>
        <h2 id="chase-heading">The three highest market prices</h2>
        <Editorial content={set.editorial?.chase || ""} />
        <ul className={styles.chases}>
          {chases.map(({ card, links }) => {
            const printed = printedNumber(card.number, set.printedTotal);
            const src = card.image?.small || card.image?.large;
            return (
              <li key={card.id} className={styles.chaseCard} id={`chase-${card.number}`}>
                {src ? (
                  <figure className={styles.figure}>
                    <Image
                      src={src}
                      alt={`${card.name}, ${set.name} ${printed}, official card image`}
                      width={245}
                      height={342}
                      sizes="(max-width: 800px) 60vw, 220px"
                    />
                    <figcaption>{CARD_IMAGE_CREDIT}</figcaption>
                  </figure>
                ) : null}
                <h3>
                  {card.name}{" "}
                  <span>{printed}</span>
                </h3>
                {card.rarity ? <p className={styles.meta}>{card.rarity}{card.artist ? ` · ${card.artist}` : ""}</p> : null}
                {card.price?.market != null ? <p className={styles.amount}>{formatUsd(card.price.market)}</p> : null}
                {card.price ? <p className={styles.priceNote}>{priceAttribution(card.price)}</p> : null}
                <SetBuyButtons links={links} />
              </li>
            );
          })}
        </ul>
        <p className={styles.credit}>{CARD_IMAGE_CREDIT}</p>
      </section>

      <section className={styles.section} id="checklist" aria-labelledby="checklist-heading">
        <p className="kicker">FULL CHECKLIST</p>
        <h2 id="checklist-heading">{set.name} card list</h2>
        <p className={styles.footnote}>
          Paid link. We may earn a commission. Each row has one primary buy button and one secondary listing link. Prices are the listed TCGplayer market for the base printing in the snapshot.
        </p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">No.</th>
                <th scope="col">Card</th>
                <th scope="col">Rarity</th>
                <th scope="col">Price</th>
                <th scope="col">Buy</th>
              </tr>
            </thead>
            <tbody>
              {set.cards.map((card) => {
                const printed = printedNumber(card.number, set.printedTotal);
                const links = setGuideBuyLinks({
                  kind: "card",
                  item: card,
                  setName: set.name,
                  printedTotal: set.printedTotal,
                  slug: set.slug,
                  position: cardPosition(card.number),
                });
                return (
                  <tr key={card.id} id={`card-${card.number}`}>
                    <td>{printed}</td>
                    <td>{card.name}</td>
                    <td>{card.rarity || "—"}</td>
                    <td>
                      {card.price?.market != null ? formatUsd(card.price.market) : "—"}
                      {card.price ? <div className={styles.footnote}>{priceAttribution(card.price)}</div> : null}
                    </td>
                    <td>
                      <SetBuyButtons links={links} compact />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {set.editorial?.sources ? (
        <section className={styles.section} id="sources" aria-labelledby="sources-heading">
          <p className="kicker">SOURCES</p>
          <h2 id="sources-heading">Sources</h2>
          <Editorial content={set.editorial.sources} />
        </section>
      ) : (
        <section className={styles.section} id="sources" aria-labelledby="sources-heading">
          <p className="kicker">SOURCES</p>
          <h2 id="sources-heading">Sources</h2>
          <p className={styles.meta}>
            Card list and images: {set.sources.cards}. Market prices: {set.sources.prices || "not in this snapshot"}
            {set.sources.tcgcsvUpdated ? `, catalog updated ${set.sources.tcgcsvUpdated.slice(0, 10)}` : ""}. Snapshot generated {set.sources.generatedAt.slice(0, 10)}.
          </p>
        </section>
      )}

      {related.length > 0 ? (
        <section className={styles.section} aria-labelledby="related-heading">
          <p className="kicker">FROM THE BLOG</p>
          <h2 id="related-heading">Related price guides</h2>
          <ul className={styles.siblings}>
            {related.map((post) => (
              <li key={post.slug}>
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className={styles.section} aria-labelledby="more-sets-heading">
        <p className="kicker">MORE SETS</p>
        <h2 id="more-sets-heading">Other Scarlet & Violet guides</h2>
        <ul className={styles.siblings}>
          {siblings.map((item) => (
            <li key={item.slug}>
              <Link href={`/sets/${encodeURIComponent(item.slug)}`}>{item.name}</Link>
            </li>
          ))}
        </ul>
      </section>
      <p className={styles.back}>
        <Link href="/sets">All Pokémon set guides</Link>
      </p>
    </main>
  );
}
