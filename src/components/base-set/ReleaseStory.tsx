import Link from "next/link";
import type { ReactNode } from "react";
import story from "../../../data/base-set/release-story.json";
import { getProductPhoto } from "../../lib/product-photos";
import ProductPhoto from "../ProductPhoto";
import styles from "./ReleaseStory.module.css";

function Source({ id, children, className }: { id: string; children?: ReactNode; className?: string }) {
  const source = story.sources.find((item) => item.id === id);
  if (!source) return null;
  return <a href={source.url} className={className} target="_blank" rel="noopener noreferrer">{children || source.label}</a>;
}

/** The retail family, rendered as source-linked objects before the deeper exhibits. */
export default function ReleaseStory() {
  const openedStarter = getProductPhoto(story.starter.contentsPhotoId);

  return <section className={styles.release} id="release-story" aria-labelledby="release-story-title" data-release-story>
    <header className={styles.heading}>
      <div><p className={styles.eyebrow}>{story.eyebrow}</p><h2 id="release-story-title">{story.title}</h2></div>
      <p className={styles.introduction}>{story.introduction}</p>
    </header>

    <p className={styles.disclosure}>Photographs open their matching eBay sources. We may earn a commission from qualifying purchases. <Link href="/affiliate-disclosure">Affiliate disclosure</Link>.</p>

    <div className={styles.starterStage}>
      <div className={styles.starterVisual}>
        <p className={styles.objectLabel}>The original starter design</p>
        <p className={styles.photoContext}>{story.starter.photoContext}</p>
        <ProductPhoto id={story.starter.photoId} placement="base-set-release-starter-catalog" showDisclosure={false} captionMode="details" linkLabel="eBay catalog" className={styles.starterPhoto} />
      </div>
      <div className={styles.starterStory}>
        <p className={styles.chapter}>01 <span>The two-player starter</span></p>
        <h3>{story.starter.title}</h3>
        <p>{story.starter.description}</p>
        <dl className={styles.contents}>
          {story.starter.contents.map((item) => <div key={item.label}><dt>{item.quantity}</dt><dd>{item.label}</dd></div>)}
        </dl>
        <Source id={story.starter.sourceId} className={styles.readSource}>Read Wizards’ original product page <span aria-hidden="true">↗</span></Source>
        {openedStarter && <aside className={styles.openedStarter} aria-labelledby="opened-starter-title">
          <div><p className={styles.photoContext}>Opened specimen; completeness and printing unverified.</p><ProductPhoto id={openedStarter.id} placement="base-set-release-starter-contents" showDisclosure={false} captionMode="details" linkLabel="eBay source" className={styles.contentsPhoto} /></div>
          <div><h4 id="opened-starter-title">Under the lid</h4><p>{story.starter.contentsNote}</p></div>
        </aside>}
      </div>
    </div>

    <section className={styles.deckSection} aria-labelledby="release-decks-title">
      <header className={styles.sectionHeading}>
        <div><p className={styles.chapter}>02 <span>The theme decks</span></p><h3 id="release-decks-title">Four ways to play.</h3></div>
        <p>{story.themesNote} <Source id={story.themesSourceId}>Original specification ↗</Source></p>
      </header>
      <div className={styles.deckGrid}>
        {story.themes.map((deck) => <article className={styles.deck} key={deck.id} data-deck={deck.id} aria-labelledby={`release-deck-${deck.id}`}>
          <header><h4 id={`release-deck-${deck.id}`}>{deck.name}</h4><p className={styles.deckTypes}>{deck.types}</p></header>
          <p className={styles.photoContext}>{deck.photoContext}</p>
          <ProductPhoto id={deck.photoId} placement={`base-set-release-deck-${deck.id}`} showDisclosure={false} captionMode="details" linkLabel="eBay source" className={styles.deckPhoto} />
          <p className={styles.featuredHolo}><span>Featured holo</span><a href={`#card-${String(deck.featuredCardNumber).padStart(3, "0")}`}>{deck.featuredHolo}<span className={styles.cardNumber}>{deck.featuredCardNumber}/102</span></a></p>
          <Source id={deck.sourceId} className={styles.deckList}>Original {deck.cardCount}-card list <span aria-hidden="true">↗</span></Source>
        </article>)}
      </div>
      <p className={styles.specimenNote}>These photographs show the retail designs. A box’s appearance does not establish first-edition card contents, completeness or seal history in an individual offer. Expand each photograph’s details for its specimen record.</p>
    </section>

    <nav className={styles.boosterBridge} aria-label="Explore the original boosters">
      <div><p className={styles.chapter}>03 <span>The booster packs</span></p><p>{story.boosters.artworkNote}</p><p className={styles.bridgeSources}><Source id="wizards-faq">Wizards FAQ</Source> · <Source id="heritage-three-art">Documented artwork group</Source></p></div>
      <a href="#pack-art"><strong>{story.boosters.artworks.length}</strong><span>pack artworks<br /><b>See Charizard, Blastoise &amp; Venusaur →</b></span></a>
      <a href="#product-anatomy"><strong>{story.boosters.packsPerBox}</strong><span>packs per display<br /><b>Explore the {story.boosters.cardsPerPack}-card pack →</b></span></a>
    </nav>

    <section className={styles.launchSection} aria-labelledby="release-launch-title">
      <header className={styles.launchHeading}><p className={styles.eyebrow}>The contemporary record</p><h3 id="release-launch-title">The launch, as Wizards told it.</h3></header>
      <ol className={styles.timeline}>
        {story.timeline.map((event) => <li key={event.date}>
          <time dateTime={event.date}>{event.label}</time>
          <h4>{event.title}</h4>
          <p>{event.text}</p>
          <div className={styles.eventSources}>{event.sourceIds.map((id) => <Source id={id} key={id} />)}</div>
        </li>)}
      </ol>
      <p className={styles.retailNote}>{story.retailNote} <Source id="wizards-success">Retailer record ↗</Source></p>
      <div className={styles.recordNotes}>
        <details className={styles.archiveNote}>
          <summary>Read the date, not the archive filename</summary>
          <p>The saved filenames are archive identifiers, not publication dates:</p>
          <ul>{story.archiveFiles.map((file) => <li key={file.filename}><code>{file.filename}</code><span>Published {file.printedDate}. <Source id={file.sourceId}>Read the dated release ↗</Source></span></li>)}</ul>
        </details>
        <aside className={styles.unknownNote} aria-labelledby="release-unknown-title"><h4 id="release-unknown-title">Where the record stops</h4><p>{story.unknownRegionalShipping} <Source id={story.regionalSourceId}>Official history ↗</Source></p></aside>
      </div>
    </section>
  </section>;
}
