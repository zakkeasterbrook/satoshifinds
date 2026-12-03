import fieldGuide from "../../../data/base-set/collector-field-guide.json";
import styles from "./CollectorFieldNotes.module.css";

type Source = { label: string; url: string };
type SourcePhotograph = { url: string; scope: string };
export type CollectorFieldNote = {
  id: string;
  chapterId: string;
  title: string;
  evidence: string;
  body: string[];
  questions: string[];
  sources: Source[];
  visualReferences?: SourcePhotograph[];
};

const calendarDate = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

function readableDate(date: string) {
  return calendarDate.format(new Date(`${date}T12:00:00Z`));
}

/** Source records stay beside their claims, without turning them into shopping links. */
function SourceLinks({ sources, photographs = [] }: { sources: readonly Source[]; photographs?: readonly SourcePhotograph[] }) {
  return <div className={styles.sources}>
    <p className={styles.sourceLabel}>{photographs.length ? "Original source photographs and references" : `Read the ${sources.length === 1 ? "source" : "sources"}`}</p>
    <ul>{sources.map((source) => {
      const photograph = photographs.find((entry) => entry.url === source.url);
      return <li key={source.url}>
      <a href={source.url} target="_blank" rel="noopener noreferrer" aria-label={`${source.label} (opens in a new tab)`}>
        {source.label}<span aria-hidden="true"> ↗</span>
      </a>
      {photograph ? <p className={styles.photoScope}><span>Source photographs</span>{photograph.scope}</p> : null}
    </li>;
    })}</ul>
  </div>;
}

function Questions({ questions, id }: { questions: readonly string[]; id: string }) {
  if (!questions.length) return null;
  return <div className={styles.questions} aria-labelledby={id}>
    <h4 id={id}>Questions to carry into a listing</h4>
    <ul>{questions.map((question) => <li key={question}>{question}</li>)}</ul>
  </div>;
}

/** The full 102/103 explanation and the exact historical sale, never a live valuation. */
export function CollectionScopeSidebar() {
  const { sidebar } = fieldGuide;
  const { sale } = sidebar;
  const titleId = `${sidebar.id}-title`;

  return <aside id={sidebar.id} className={styles.scope} aria-labelledby={titleId} data-collector-note={sidebar.id}>
    <header className={styles.scopeHeading}>
      <p className={styles.eyebrow}>Defining a complete collection</p>
      <h3 id={titleId}>{sidebar.title}</h3>
      <p className={styles.evidence}>{sidebar.evidence}</p>
    </header>

    <div className={styles.scopeCopy}>
      <p>{sidebar.body[0]}</p>
    </div>

    <dl className={styles.saleFacts}>
      <div><dt>Cards in this sale</dt><dd>{sale.cardCount}</dd></div>
      <div><dt>Published result · USD</dt><dd>{dollars.format(sale.amountUsd)}</dd></div>
      <div><dt>Individual lot date</dt><dd className={styles.saleDate}><time dateTime={sale.date}>{readableDate(sale.date)}</time></dd></div>
    </dl>
    <p className={styles.saleGrade}>{sale.grade}</p>

    <div className={styles.scopeCopy}>
      {sidebar.body.slice(1).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </div>

    <div className={styles.saleFootnote}>
      <p><strong>{sale.venue}, lot {sale.lot}.</strong>{" "}
        {sale.premiumIncluded
          ? `The reported result includes the published ${sale.premiumPercent}% buyer’s premium.`
          : `The reported result excludes the published ${sale.premiumPercent}% buyer’s premium.`}
        {" "}{sale.dateNote}
      </p>
      <p>{sale.sourceVisibility}</p>
      <SourceLinks sources={sidebar.sources} />
    </div>

    <Questions questions={sidebar.questions} id={`${sidebar.id}-questions`} />
  </aside>;
}

/** Keep chapter placement data-driven as new, sourced field notes are added. */
export function getCollectorNotes(chapterId: string): CollectorFieldNote[] {
  const notes: CollectorFieldNote[] = fieldGuide.sections;
  return notes.filter((note) => note.chapterId === chapterId);
}

/** Native disclosures preserve keyboard interaction and every paragraph without a client bundle. */
export function CollectorNotes({ chapterId }: { chapterId: string }) {
  const notes = getCollectorNotes(chapterId);
  if (!notes.length) return null;
  const titleId = `collector-notes-${chapterId}-title`;

  return <aside className={styles.notes} aria-labelledby={titleId} data-collector-notes={chapterId}>
    <header className={styles.notesHeading}>
      <div>
        <p className={styles.eyebrow}>Read the object. Follow the evidence.</p>
        <h3 id={titleId}>Collector field notes</h3>
      </div>
      <p className={styles.reviewed}>Reviewed <time dateTime={fieldGuide.reviewedAt}>{readableDate(fieldGuide.reviewedAt)}</time></p>
    </header>
    <div className={styles.noteList}>{notes.map((note) => <details className={styles.note} id={note.id} key={note.id} data-collector-note={note.id}>
      <summary>
        <span className={styles.summaryText}>
          <span className={styles.noteTitle}>{note.title}</span>
          <span className={styles.evidence}>{note.evidence}</span>
        </span>
        <span className={styles.toggle} aria-hidden="true"><span className={styles.whenClosed}>+</span><span className={styles.whenOpen}>−</span></span>
      </summary>
      <div className={styles.noteContent}>
        <div className={styles.noteCopy}>{note.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
        <SourceLinks sources={note.sources} photographs={note.visualReferences} />
        <Questions questions={note.questions} id={`${note.id}-questions`} />
      </div>
    </details>)}</div>
  </aside>;
}
