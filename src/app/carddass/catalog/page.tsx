import type { Metadata } from "next";
import Link from "next/link";
import CarddassCatalog from "../../../components/CarddassCatalog";
import JsonLd from "../../../components/JsonLd";
import { pageMetadata } from "../../../lib/page-metadata";
import { breadcrumbJsonLd, collectionPageJsonLd } from "../../../lib/structured-data";
import catalog from "../../../data/carddass/catalog.json";
import specials from "../../../data/carddass/specials.json";

export const metadata: Metadata = pageMetadata({
  title: "1996 Carddass Catalog",
  description: "Browse 151 Pocket Monsters subjects in red and green, with seven special cards and linked reverse documentation.",
  path: "/carddass/catalog",
});

const records = [
  ...catalog.map((card) => ({
    id: card.id,
    title: card.title,
    part: card.part,
    kind: "subject" as const,
  })),
  ...specials.map((card) => ({
    id: card.id,
    title: card.title,
    part: card.part,
    kind: "special" as const,
  })),
];

export default function CatalogPage() {
  const part1 = records.filter((card) => card.part === 1);
  const part2 = records.filter((card) => card.part === 2);

  return (
    <main id="content">
      <JsonLd
        data={collectionPageJsonLd({
          name: "1996 Carddass Catalog",
          description: "151 Pocket Monsters subjects in red and green, plus seven special cards from the 1996 Bandai Carddass release.",
          url: "/carddass/catalog",
          items: records.map((card) => ({
            name: card.title,
            url: `/carddass/${card.id}`,
          })),
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Satoshi Finds", url: "/" },
          { name: "Carddass", url: "/carddass" },
          { name: "Catalog", url: "/carddass/catalog" },
        ])}
      />
      <section className="page-intro wrap">
        <Link className="breadcrumb" href="/carddass">← Pocket Monsters Carddass</Link>
        <p className="kicker">PARTS 1 & 2 / JAPAN / 1996</p>
        <h1>Every front.<br/><em>The other side, too.</em></h1>
        <p className="hero-deck">151 Pokémon subjects in two front colors, plus seven single-version special cards. Choose Part 1 or Part 2, see the whole release together, and tap any card to turn it over. Each object has a record with scans and a link to its illustrated book page.</p>
        <div className="actions">
          <Link className="text-link" href="/checklists/carddass-part-1">Part 1 checklist ↗</Link>
          <Link className="text-link" href="/checklists/carddass-part-2">Part 2 checklist ↗</Link>
        </div>
        <p className="coverage-note">This catalog follows the latest book’s corrected roster: Paras is Part 1; Vileplume is Part 2. Front scan resolution is limited by the original source.</p>
      </section>
      <section className="wrap section">
        <CarddassCatalog />
      </section>
      <nav className="wrap catalog-index" aria-label="Complete Carddass catalog">
        <div className="section-head">
          <div>
            <p className="kicker">THE COMPLETE RECORD LIST</p>
            <h2>Every catalog page, linked.</h2>
          </div>
        </div>
        <p>All {records.length} Carddass records in this catalog, including Part 2 specials, so every page can be reached without the filters.</p>
        {[{ title: "Part 1", cards: part1 }, { title: "Part 2", cards: part2 }].map((group) => (
          <section key={group.title} className="catalog-index-part">
            <h3>{group.title}</h3>
            <ul className="catalog-index-list">
              {group.cards.map((card) => (
                <li key={card.id}>
                  <Link href={`/carddass/${card.id}`}>
                    {card.kind === "subject" ? `No. ${card.id} · ${card.title}` : `${card.title} · special`}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
    </main>
  );
}
