import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "../../components/JsonLd";
import { getChecklistGaps, getChecklistSets } from "../../lib/checklists";
import { itemListJsonLd } from "../../lib/structured-data";
import styles from "./checklists.module.css";

export const metadata: Metadata = {
  title: "Set checklists",
  description: "Printable checklists for Satoshi Finds sets whose complete card lists are documented in the catalog: 1996 Carddass Parts 1 and 2, and the 1998 KFC promotion.",
  alternates: { canonical: "/checklists" },
};

export default function ChecklistsPage() {
  const sets = getChecklistSets();
  const gaps = getChecklistGaps();

  return (
    <main id="content" className={`wrap page-intro ${styles.page}`}>
      <JsonLd
        data={itemListJsonLd({
          name: "Satoshi Finds set checklists",
          description: "Printable checklists built only from card lists documented in the Satoshi Finds catalog.",
          url: "/checklists",
          items: sets.map((set) => ({
            name: set.title,
            url: `/checklists/${encodeURIComponent(set.slug)}`,
          })),
        })}
      />
      <Link className="breadcrumb" href="/collections">← Research archives</Link>
      <p className="kicker">COLLECTOR CHECKLISTS</p>
      <h1>Set lists,<br /><em>ready to print.</em></h1>
      <p className="hero-deck">
        Each checklist is built only from a card list that already exists in the catalog. Print the page, or save it as a PDF from your browser. Sets without a documented roster are listed below rather than invented.
      </p>
      <ul className={styles.sets}>
        {sets.map((set) => {
          const subjects = set.cards.filter((card) => card.group === "subjects").length;
          const extra = set.cards.length - subjects;
          return (
            <li key={set.slug}>
              <Link href={`/checklists/${encodeURIComponent(set.slug)}`}>
                <span>{set.kicker}</span>
                <strong>{set.title}</strong>
                <p>
                  {subjects} {subjects === 1 ? "card" : "cards"}
                  {extra > 0 ? ` · ${extra} specials` : ""}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
      {gaps.map((gap) => (
        <section key={gap.title} className={styles.gaps}>
          <p className="kicker">NOT YET A SET LIST</p>
          <h2>{gap.title}</h2>
          <p>{gap.detail}</p>
          {gap.examples.length > 0 && (
            <ul className={styles.examples}>
              {gap.examples.map((example) => (
                <li key={example}>{example}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </main>
  );
}
