import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PikachuArchive from "../../components/PikachuArchive";
import { cards, coverageLabel, marketing, years } from "../../lib/pikachu";
import { site } from "../../lib/site";
import { Arrow } from "../../components/Icons";
import JsonLd from "../../components/JsonLd";
import { breadcrumbJsonLd, collectionPageJsonLd } from "../../lib/structured-data";
import { pageMetadata } from "../../lib/page-metadata";
import { sortTimeline } from "../../lib/pikachu-timeline";
import "../pikachu.css";
import "../pikachu-timeline.css";

export const metadata: Metadata = pageMetadata({
  title: "Pikachu Card Timeline & Archive",
  description: `A timeline and grid of ${[marketing, ...cards].length} cataloged Pikachu cards, ${coverageLabel}: Japanese and English printings, variants, scans, and research notes.`,
  path: "/pikachu",
});

export default function PikachuPage() {
  const featured = ["P002", "P006", "P054"]
    .map(id => cards.find(card => card.id === id))
    .filter((card): card is (typeof cards)[number] => Boolean(card));

  return (
    <main id="content" className="pa-page">
      <JsonLd
        data={collectionPageJsonLd({
          name: "Pikachu Card Timeline & Archive",
          description: `${cards.length} cataloged Pikachu entries plus the P004 marketing specimen, ${coverageLabel}: Japanese and English cards, print variants, scans, and research notes.`,
          url: "/pikachu",
          items: [marketing, ...sortTimeline(cards)].map(card => ({ name: card.title, url: `/pikachu/${card.id}` })),
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Satoshi Finds", url: "/" },
          { name: "Pikachu archive", url: "/pikachu" },
        ])}
      />
      <section className="wrap pa-hero" aria-labelledby="pikachu-title">
        <div className="pa-hero-copy">
          <Link className="breadcrumb" href="/collections">← Research archives</Link>
          <p className="kicker"><span className="signal-dot" /> THE SATOSHI FINDS PIKACHU ARCHIVE</p>
          <h1 id="pikachu-title">One character.<br /><em>A history in cards.</em></h1>
          <p className="pa-deck">The releases. The variants. The details worth a closer look.</p>
          <p className="pa-intro">Explore every pictured entry in the current catalog, from early Japanese cards to English distributions. Follow the years, compare the scans, and read the evidence behind each record.</p>
          <div className="actions">
            <a className="button primary" href="#archive">Explore the timeline <Arrow /></a>
            <a className="text-link" href="#archive-scope">How to read this archive <Arrow diagonal /></a>
          </div>
        </div>
        <div className="pa-exhibit" aria-label="Three specimens from the archive">
          <div className="pa-exhibit-label"><span>FROM THE ARCHIVE</span><span>{coverageLabel}</span></div>
          <div className="pa-exhibit-cards">
            {featured.map((card, index) => (
              <Link className={`pa-hero-card pa-hero-card-${index}`} href={`/pikachu/${card.id}`} key={card.id} aria-label={`Open ${card.title}`}>
                <Image src={card.thumbnail} alt={card.title} width={card.width} height={card.height} sizes="(max-width: 800px) 30vw, 14vw" loading="eager" style={{rotate: card.imageRotation ? `${card.imageRotation}deg` : undefined}} />
                <span>{card.year} / {card.id}</span>
              </Link>
            ))}
          </div>
          <div className="pa-exhibit-foot"><span>LOOK CLOSER. THERE’S MORE TO THE STORY.</span><b aria-hidden="true">s.</b></div>
        </div>
      </section>

      <div className="pa-stats-band">
        <dl className="wrap pa-stats">
          <div><dt>Pictured entries</dt><dd>{cards.length}</dd></div>
          <div><dt>Cataloged years</dt><dd>{years.length}</dd></div>
          <div><dt>Current coverage</dt><dd>{coverageLabel}</dd></div>
          <div className="pa-stat-note"><dt>The archive keeps growing</dt><dd>New years. New evidence.<br />More details to document.</dd></div>
        </dl>
      </div>

      <PikachuArchive />
      <nav className="wrap catalog-index" aria-label="Complete Pikachu catalog">
        <details>
          <summary>Complete catalog index ({cards.length + 1} records)</summary>
          <ul className="catalog-index-list">
            <li><Link href="/pikachu/P004">{marketing.id} · {marketing.title}</Link></li>
            {sortTimeline(cards).map((card) => (
              <li key={card.id}><Link href={`/pikachu/${card.id}`}>{card.id} · {card.title}</Link></li>
            ))}
          </ul>
        </details>
      </nav>

      <section className="wrap pa-next">
        <div><p className="kicker">THE RECORD KEEPS GROWING</p><h2>The next chapter<br /><em>belongs here.</em></h2><p>Better scans, another year, a newly documented variant. This archive has room for the next discovery.</p></div>
        <div className="pa-next-actions">
          <Link className="button primary" href="/about#contribute">Contribute to the record <Arrow /></Link>
          {site.pikachuPdf ? <a className="text-link" href={site.pikachuPdf} target="_blank" rel="noopener noreferrer">Open timeline PDF <Arrow diagonal /></a> : <Link className="text-link" href="/stories/inside-the-pikachu-archive">Read the archive guide <Arrow /></Link>}
          <a className="text-link" href="/archive/pikachu/index.html" rel="nofollow">Open the legacy interactive archive <Arrow diagonal /></a>
        </div>
      </section>
    </main>
  );
}
