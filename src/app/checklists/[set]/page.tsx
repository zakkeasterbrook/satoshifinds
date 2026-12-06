import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import RecordBuyBox from "../../../components/RecordBuyBox";
import JsonLd from "../../../components/JsonLd";
import { getChecklist, getChecklistSets, groupLabel, type ChecklistCard } from "../../../lib/checklists";
import { pageMetadata } from "../../../lib/page-metadata";
import { checklistDescription, checklistHeading } from "../../../lib/record-seo.mjs";
import { breadcrumbJsonLd, itemListJsonLd } from "../../../lib/structured-data";
import PrintChecklistButton from "../PrintChecklistButton";
import styles from "../checklists.module.css";

export function generateStaticParams() {
  return getChecklistSets().map((set) => ({ set: set.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ set: string }> }): Promise<Metadata> {
  const checklist = getChecklist((await params).set);
  if (!checklist) return pageMetadata({ title: "Checklist not found" });
  return pageMetadata({
    title: checklistHeading(checklist),
    description: checklistDescription(checklist),
    path: `/checklists/${checklist.slug}`,
    maxDocumentTitle: 60,
  });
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

function CardName({ card }: { card: ChecklistCard }) {
  const name = card.secret ? `${card.name} (secret)` : card.name;
  if (card.href) return <Link href={card.href}>{name}</Link>;
  return name;
}

function CardTable({ cards, caption, showRarity, showType }: { cards: ChecklistCard[]; caption: string; showRarity: boolean; showType: boolean }) {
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
            {showRarity && <th scope="col">Rarity</th>}
            {showType && <th scope="col">Type</th>}
            <th scope="col">Variant</th>
          </tr>
        </thead>
        <tbody>
          {cards.map((card) => (
            <tr key={card.id}>
              <td><Marks card={card} /></td>
              <td className={styles.number}>{card.number}</td>
              <td><CardName card={card} /></td>
              {showRarity && <td className={styles.meta}>{card.rarity || "—"}</td>}
              {showType && <td className={styles.meta}>{card.type || "—"}</td>}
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

  const groups = [...new Set(checklist.cards.map((card) => card.group))];
  const showRarity = checklist.cards.some((card) => card.rarity);
  const showType = checklist.cards.some((card) => card.type);
  const siblings = getChecklistSets().filter((set) => set.sourceHref === checklist.sourceHref && set.slug !== checklist.slug && set.sourceHref !== "/checklists");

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
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Satoshi Finds", url: "/" },
          { name: "Checklists", url: "/checklists" },
          { name: checklist.title, url: `/checklists/${checklist.slug}` },
        ])}
      />
      <div className={styles.printHeader}>
        <p>Satoshi Finds · Set checklist</p>
        <p className={styles.printTitle}>{checklist.title}</p>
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
      <RecordBuyBox query={checklist.ebayQuery} slug={`checklists-${checklist.slug}`} position="set" />
      <p className={styles.note}>{checklist.note}</p>
      {groups.map((group) => {
        const cards = checklist.cards.filter((card) => card.group === group);
        return (
          <section key={group} className={styles.group}>
            {groups.length > 1 && <h2>{groupLabel(group)}</h2>}
            <CardTable
              cards={cards}
              caption={`${checklist.title} ${groupLabel(group).toLowerCase()}`}
              showRarity={showRarity}
              showType={showType}
            />
          </section>
        );
      })}
      <p className={styles.printFoot}>
        Satoshi Finds · www.satoshifinds.org/checklists/{checklist.slug} · {checklist.cards.length} listed cards. Printed from the documented catalog; this is not a sales list.
      </p>
    </main>
  );
}
