import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cards, marketing, findCard } from "../../../lib/pikachu";
import { sortTimeline } from "../../../lib/pikachu-timeline";
import RelatedStories from "../../../components/RelatedStories";
import PikachuCardViewer from "../../../components/PikachuCardViewer";
import PikachuHistory from "../../../components/PikachuHistory";
import SharePage from "../../../components/SharePage";
import EbayLink from "../../../components/EbayLink";
import JsonLd from "../../../components/JsonLd";
import { productJsonLd } from "../../../lib/structured-data";
import "../../pikachu-timeline.css";

function languageLabel(language: string) {
  if (language === "JP") return "Japanese";
  if (language === "EN in JP") return "English · Japanese distribution";
  if (language === "EN") return "English";
  return language;
}

export function generateStaticParams() {
  return [marketing, ...cards].map((card) => ({ id: card.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const card = findCard((await params).id);
  if (!card) return { title: "Specimen not found" };
  const description = `${card.date}. ${card.note}`;
  const image = card.imageRotation ? "/opengraph-image" : card.image;
  return {
    title: card.title,
    description,
    alternates: { canonical: `/pikachu/${card.id}` },
    openGraph: {
      title: card.title,
      description,
      url: `/pikachu/${card.id}`,
      type: "article",
      siteName: "Satoshi Finds",
      images: [{ url: image, alt: card.imageRotation ? "Satoshi Finds research archive" : card.title }],
    },
    twitter: {
      card: "summary_large_image",
      creator: "@satoshifinds",
      title: card.title,
      description,
      images: [image],
    },
  };
}

export default async function SpecimenPage({ params }: { params: Promise<{ id: string }> }) {
  const card = findCard((await params).id);
  if (!card) notFound();
  const ordered = sortTimeline(cards);
  const index = ordered.findIndex((item) => item.id === card.id);
  const previous = index > 0 ? ordered[index - 1] : null;
  const next = index >= 0 ? ordered[index + 1] : null;
  const family = cards.filter((item) => item.id !== card.id && item.family && item.family === card.family);
  const related = (family.length > 0 ? family : cards.filter((item) => item.id !== card.id && item.year === card.year)).slice(0, 6);
  const reverse = card.back
    ? card.back.kind === "paired"
      ? "Paired photograph"
      : card.back.kind === "variant-reference"
        ? "Variant reference"
        : "Shared design reference"
    : "Not yet documented";

  return (
    <main id="content" className="pc-page wrap">
      <JsonLd
        data={productJsonLd({
          name: card.title,
          description: `${card.date}. ${card.note}`,
          image: card.image,
          url: `/pikachu/${card.id}`,
          category: card.kind,
          sku: card.id,
        })}
      />
      <Link className="breadcrumb" href={`/pikachu#timeline-${card.year}`}>← Back to the Pikachu timeline</Link>
      <div className="pc-record">
        <div className="pc-record-viewer">
          <PikachuCardViewer key={card.id} card={card} />
          <p className="pc-viewer-note">Click the image to flip. Original scans and reference qualifications are included with the record.</p>
        </div>
        <div className="pc-record-copy">
          <p className="kicker">THE PIKACHU ARCHIVE / SPECIMEN {card.id}</p>
          <h1>{card.title}</h1>
          <dl className="pc-facts">
            <div><dt>Recorded date / context</dt><dd>{card.date}</dd></div>
            <div><dt>Language</dt><dd>{languageLabel(card.language)}</dd></div>
            <div><dt>Card type</dt><dd>{card.kind}</dd></div>
            <div><dt>Reverse image</dt><dd>{reverse}</dd></div>
          </dl>
          <p className="pc-record-note">{card.note}</p>
          <EbayLink query={`${card.title} ${card.year} Pokemon card`} />
          <SharePage key={card.id} title={card.title} path={`/pikachu/${card.id}`} compact />
          <PikachuHistory card={card} />
          <div className="pc-contribute">
            <p className="kicker">HELP IMPROVE THIS RECORD</p>
            <h2>Have another piece of the story?</h2>
            <p>A clearer scan, original packaging, or a source that changes the date belongs with the research.</p>
            <Link className="text-link" href="/about#contribute">Contribute evidence or a correction ↗</Link>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="pc-related">
          <p className="kicker">{family.length > 0 ? "COMPARE THE FAMILY" : `OTHER ${card.year} RECORDS`}</p>
          <h2>{family.length > 0 ? "Related records." : "Related cards from the same year."}</h2>
          <div>
            {related.map((item) => (
              <Link key={item.id} href={`/pikachu/${item.id}`}>
                <span>{item.id} · {item.year}</span>
                <h3>{item.title}</h3>
                <p>{item.date}</p>
                <span>Open record ↗</span>
              </Link>
            ))}
          </div>
        </section>
      )}
      <RelatedStories object={`pikachu:${card.id}`} />
      <nav className="pc-record-navigation" aria-label="Previous and next specimens">
        {previous ? <Link href={`/pikachu/${previous.id}`}><span>← PREVIOUS RECORD</span><strong>{previous.title}</strong></Link> : <span />}
        {next ? <Link href={`/pikachu/${next.id}`}><span>NEXT RECORD →</span><strong>{next.title}</strong></Link> : <span />}
      </nav>
    </main>
  );
}
