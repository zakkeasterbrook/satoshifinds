import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import EbayLink from "../../../components/EbayLink";
import JsonLd from "../../../components/JsonLd";
import { getChecklist, getChecklistSets, type ChecklistCard } from "../../../lib/checklists";
import { itemListJsonLd } from "../../../lib/structured-data";
import PrintChecklistButton from "../PrintChecklistButton";
import styles from "../checklists.module.css";

export function generateStaticParams() {
  return getChecklistSets().map((set) => ({ set: set.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ set: string }> }): Promise<Metadata> {
  const checklist = getChecklist((await params).set);
  if (!checklist) return { title: "Checklist not found" };
  return {
    title: `${checklist.title} checklist`,
    description: checklist.description,
    alternates: { canonical: `/checklists/${checklist.slug}` },
  };
}

function Marks({ card }: { card: ChecklistCard }) {
  return (
    <div className={styles.marks}>
      {card.marks.map((mark) => (
        <label key={mark.key} className={styles.mark}>
          <input type="checkbox" />
          <span className="sr-only">
            {mark.label} · {card.number !== "—" ? `No. ${card.number} ` : ""}
            {card.name}
          </span>
          <span aria-hidden="true">{mark.label}</span>
        </label>
      ))}
    </div>
  );
}

function CardTable({ cards, caption }: { cards: ChecklistCard[]; caption: string }) {
  if (cards.length === 0) return null;
  return (
    <div className={styles.tableWrap}>
    <table className={styles.list}>
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Check</th>
          <th scope="col">No.</th>
          <th scope="col">Name</th>
          <th scope="col">Variant</th>
        </tr>
      </thead>
      <tbody>
        {cards.map((card) => (
          <tr key={card.id}>
            <td><Marks card={card} /></td>
            <td className={styles.number}>{card.number}</td>
            <td><Link href={card.href}>{card.name}</Link></td>
            <td className={styles.variant}>{card.variant}</td>
          </tr>
        ))}
      </tbody>
    </table>
    </div>
  );
}

export default async function ChecklistPage({ params }: { params: Promise<{ set: string }> }) {
  const checklist = getChecklist((await params).set);
  if (!checklist) notFound();

  const subjects = checklist.cards.filter((card) => card.group === "subjects");
  const specials = checklist.cards.filter((card) => card.group === "specials");
  const siblings = getChecklistSets().filter((set) => set.sourceHref === checklist.sourceHref && set.slug !== checklist.slug);

  return (
    <main id="content" className={`wrap page-intro ${styles.page}`}>
      <JsonLd
        data={itemListJsonLd({
          name: `${checklist.title} checklist`,
          description: checklist.description,
          url: `/checklists/${checklist.slug}`,
          items: checklist.cards.map((card) => ({
            name: card.number !== "—" ? `No. ${card.number} ${card.name}` : card.name,
            url: card.href,
          })),
        })}
      />
      <div className={styles.printHeader}>
        <p>Satoshi Finds · Set checklist</p>
        <h1>{checklist.title}</h1>
      </div>
      <Link className={`breadcrumb ${styles.screenOnly}`} href="/checklists">← All set checklists</Link>
      <p className={`kicker ${styles.screenOnly}`}>{checklist.kicker}</p>
      <h1 className={styles.screenOnly}>{checklist.title}<br /><em>checklist.</em></h1>
      <p className={`hero-deck ${styles.screenOnly}`}>{checklist.description}</p>
      <div className={styles.toolbar}>
        <PrintChecklistButton className="button outline" />
        <Link className="text-link" href={checklist.sourceHref}>{checklist.sourceLabel} ↗</Link>
        {siblings.map((set) => (
          <Link key={set.slug} className="text-link" href={`/checklists/${encodeURIComponent(set.slug)}`}>
            {set.title} checklist ↗
          </Link>
        ))}
      </div>
      <EbayLink query={checklist.ebayQuery} />
      <p className={styles.note}>{checklist.note}</p>
      <CardTable cards={subjects} caption={`${checklist.title} cards`} />
      {specials.length > 0 && (
        <section className={styles.group}>
          <h2>Specials</h2>
          <CardTable cards={specials} caption={`${checklist.title} specials`} />
        </section>
      )}
      <p className={styles.printFoot}>
        Satoshi Finds · www.satoshifinds.org/checklists/{checklist.slug} · {checklist.cards.length} listed cards. Printed from the documented catalog; this is not a sales list.
      </p>
    </main>
  );
}
