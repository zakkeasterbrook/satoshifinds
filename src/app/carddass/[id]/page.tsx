import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import cards from "../../../data/carddass/catalog.json";
import specials from "../../../data/carddass/specials.json";
import FlipCard from "../../../components/FlipCard";
import RecordBuyBox from "../../../components/RecordBuyBox";
import RelatedStories from "../../../components/RelatedStories";
import RelatedCards from "../../../components/RelatedCards";
import JsonLd from "../../../components/JsonLd";
import { site } from "../../../lib/site";
import { pageMetadata } from "../../../lib/page-metadata";
import { carddassRecordDescription, carddassRecordHeading } from "../../../lib/record-seo.mjs";
import { breadcrumbJsonLd, creativeWorkJsonLd } from "../../../lib/structured-data";

const catalog = [...cards, ...specials];
const find = (id: string) => catalog.find((card) => card.id === id);

function relatedFor(current: (typeof catalog)[number]) {
  const number = (id: string) => {
    const value = Number.parseInt(id, 10);
    return Number.isFinite(value) ? value : null;
  };
  const self = number(current.id);
  return catalog
    .filter((card) => card.id !== current.id && card.part === current.part)
    .sort((a, b) => {
      const da = self === null ? 0 : Math.abs((number(a.id) ?? 10_000) - self);
      const db = self === null ? 0 : Math.abs((number(b.id) ?? 10_000) - self);
      return da - db || a.title.localeCompare(b.title);
    })
    .slice(0, 6)
    .map((card) => ({
      href: `/carddass/${card.id}`,
      title: card.title,
      meta: number(card.id) !== null ? `No. ${card.id} · Part ${card.part}` : `Special · Part ${card.part}`,
    }));
}

export function generateStaticParams() {
  return catalog.map((card) => ({ id: card.id }));
}


export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const card = find((await params).id);
  if (!card) return pageMetadata({ title: "Card not found" });
  return pageMetadata({
    title: carddassRecordHeading(card),
    description: carddassRecordDescription(card),
    path: `/carddass/${card.id}`,
    image: "route",
    maxDocumentTitle: 60,
  });
}

export default async function CardPage({ params }: { params: Promise<{ id: string }> }) {
  const card = find((await params).id);
  if (!card) notFound();
  const regular = "prism" in card;
  const description = carddassRecordDescription(card);
  const bookPage = `${site.boosterPdf}#page=${card.page}`;
  const images = regular
    ? [`/archive/carddass/fronts/${card.id}-green.png`, `/archive/carddass/fronts/${card.id}-red.png`]
    : [card.front];

  return (
    <main id="content" className="wrap object-page">
      <JsonLd
        data={creativeWorkJsonLd({
          name: carddassRecordHeading(card),
          subjectName: card.title,
          sources: [bookPage],
          description,
          image: images,
          url: `/carddass/${card.id}`,
          brand: "Bandai",
          category: "1996 Pocket Monsters Carddass",
          sku: card.id,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Satoshi Finds", url: "/" },
          { name: "Carddass", url: "/carddass" },
          { name: "Catalog", url: "/carddass/catalog" },
          { name: card.title, url: `/carddass/${card.id}` },
        ])}
      />
      <Link className="breadcrumb" href="/carddass/catalog">← The Carddass catalog</Link>
      <header className="object-header">
        <p className="kicker">BANDAI / JAPAN / 1996 / PART {card.part}</p>
        <h1>{card.title}</h1>
        <p>{regular ? `No. ${card.id} · ${card.prism ? "Prism sticker" : "Regular card"}${card.itoh ? " · Itoh reverse" : ""}` : "Single-version special card"}</p>
      </header>
      <div className="object-scans">
        {regular ? (
          <>
            {(["green", "red"] as const).map((color, index) => (
              <div key={color}>
                <p className="kicker">{color.toUpperCase()} FRONT</p>
                <FlipCard
                  title={`${color} ${card.title}`}
                  front={`/archive/carddass/fronts/${card.id}-${color}.png`}
                  back={color === "green" ? (card.greenBack || card.back) : card.back}
                  eager
                  priority={index === 0}
                />
              </div>
            ))}
          </>
        ) : (
          <FlipCard title={card.title} front={card.front} back={card.back} eager priority />
        )}
      </div>
      <section className="object-notes">
        <h2>The other side of the story.</h2>
        <p>Turn the card over to inspect its reverse. The illustrated book places the original photograph beside an English interpretation and records the card’s place in the release.</p>
        <Link className="button primary" href={`/carddass/read?page=${card.page}`}>Read page {card.page} in the book ↗</Link>
        <p className="fine-print">Catalog record by <Link href="/about">Satoshi Finds</Link>. Reference: <a href={bookPage}><i>Before the Booster</i>, page {card.page} (PDF)</a>.</p>
        <p className="fine-print">Front images: PokeBoon JAPAN. Reverse photographs: JapanPokeDB; Card lists 1 and 2 use the original checklist listing credited on book page 236. These are reference photographs, not paired images of one physical specimen. Source resolution varies.</p>
      </section>
      <RecordBuyBox query={`${card.title} 1996 Bandai Carddass Pokemon`} slug={`carddass-${card.id}`} position="record" />
      <RelatedCards cards={relatedFor(card)} heading="Other cards in this part" kicker="1996 CARDDASS" />
      <RelatedStories object={`carddass:${card.id}`} />
    </main>
  );
}
