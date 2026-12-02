import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";

import { Arrow } from "../components/Icons";
import XFeed from "../components/XFeed";
import ReportCards from "../components/ReportCards";
import ProjectCards from "../components/ProjectCards";
import StayConnected from "../components/StayConnected";
import EmailSignup from "../components/EmailSignup";
import GiftSeasonBanner from "../components/GiftSeasonBanner";

import { isDecemberInNewYork } from "../lib/gifts.mjs";
import { reportMetas } from "../lib/reports";
import { cards, coverageLabel } from "../lib/pikachu";
import { defaultTitle, pageMetadata } from "../lib/page-metadata";
import { site } from "../lib/site";

export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: defaultTitle,
  description:
    "Follow the curiosity with Satoshi Finds. Independent research into trading cards, games, toys, rare collectibles, and the history behind them. Explore illustrated archives, original sources, and detailed reports.",
  path: "/",
});

export default function Home() {
  const latestReports = reportMetas().slice(0, 3);

  const timelineYears = [...new Set(cards.map((card) => card.year))]
    .sort((a, b) => a - b)
    .map((year) => ({
      year,
      count: cards.filter((card) => card.year === year).length,
    }));

  return (
    <main id="content" className="satoshi-home">
      <style>{HOME_STYLES}</style>
      {isDecemberInNewYork() && <GiftSeasonBanner />}

      <section className="home-hero wrap sf-home-hero">
        <div className="home-hero-copy">
          <p className="kicker">
            <span className="signal-dot" aria-hidden="true" />
            SATOSHI FINDS / FOLLOW THE CURIOSITY
          </p>

          <h1>
            Rare finds.
            <br />
            <em>Real history.</em>
          </h1>

          <p className="hero-deck">
            I’m Satoshi. I collect the things that make me stop and ask:
            what’s the story behind that?
          </p>

          <p className="home-intro-note">
            Sometimes it starts with a card. Sometimes a forgotten toy, an
            old advertisement, or something nobody thought to save. This is
            where I follow those questions and document what I find.
          </p>

          <div className="actions">
            <a className="button primary" href="#research">
              Explore the research <Arrow />
            </a>

            <a
              className="text-link"
              href={site.x}
              target="_blank"
              rel="noopener noreferrer"
            >
              Follow @satoshifinds <Arrow diagonal />
            </a>
          </div>

          <div className="home-principles" aria-label="Research approach">
            <span>Look closely.</span>
            <span>Follow the evidence.</span>
            <span>Keep the story.</span>
          </div>
        </div>

        <div className="finds-desk">
          <div className="desk-label">
            <span>FROM THE RESEARCH DESK</span>
            <span>LOOK CLOSER ↗</span>
          </div>

          <div className="desk-images">
            <Image
              className="desk-book"
              src="/before-the-booster/cover.webp"
              width={1100}
              height={1556}
              alt="Before the Booster, the Satoshi Finds research book about 1996 Pocket Monsters Carddass"
              priority
              sizes="(max-width: 800px) 70vw, 380px"
            />

            <Image
              className="desk-card"
              src="/archive/pikachu/thumbs/P006.webp"
              width={898}
              height={1253}
              alt="Japanese No Rarity Pikachu specimen from the archive"
              sizes="(max-width: 800px) 50vw, 270px"
              loading="eager"
            />
          </div>

          <div className="desk-caption">
            <span>THE FIND IS ONLY THE START.</span>
            <b aria-hidden="true">s.</b>
          </div>
        </div>
      </section>

      <div className="interest-strip">
        <div className="wrap">
          <span>NO SINGLE CATEGORY</span>
          <b>Trading cards</b>
          <i aria-hidden="true">✳</i>
          <b>Video games</b>
          <i aria-hidden="true">✳</i>
          <b>Toys &amp; figures</b>
          <i aria-hidden="true">✳</i>
          <b>Pop culture</b>
          <i aria-hidden="true">✳</i>
          <b>The unexpected</b>
        </div>
      </div>

      <section className="section wrap" id="research">
        <div className="section-head">
          <div>
            <p className="kicker">PICK A RABBIT HOLE</p>
            <h2>The research starts here.</h2>
          </div>

          <Link className="text-link" href="/collections">
            All archives <Arrow />
          </Link>
        </div>

        <div className="archive-feature-grid">
          <Link
            className="archive-feature pikachu-feature"
            href="/pikachu"
          >
            <div className="archive-feature-copy">
              <span className="kicker">THE PIKACHU ARCHIVE</span>

              <h3>
                One character.
                <br />
                A history in cards.
              </h3>

              <p>
                Follow the timeline through Japanese and English cards,
                promotions, and print variants. Flip the scans, open an
                individual record, and explore the evidence behind each
                entry.
              </p>

              <span className="feature-meta">
                {coverageLabel} · {cards.length} cataloged entries
              </span>

              <div className="home-feature-tags">
                <span>Visual timeline</span>
                <span>Fronts &amp; backs</span>
                <span>Individual records</span>
              </div>

              <span className="text-link">
                Explore the Pikachu timeline <Arrow />
              </span>
            </div>

            <div className="feature-scan">
              <Image
                src="/archive/pikachu/thumbs/P006.webp"
                alt="Japanese No Rarity Pikachu"
                width={898}
                height={1253}
                sizes="(max-width: 800px) 40vw, 220px"
              />
            </div>
          </Link>

          <Link
            className="archive-feature carddass-feature"
            href="/carddass"
          >
            <div className="archive-feature-copy">
              <span className="kicker">
                1996 POCKET MONSTERS CARDDASS
              </span>

              <h3>
                Before
                <br />
                the Booster.
              </h3>

              <p>
                Explore Part 1 and Part 2 through the illustrated book,
                individual card records, photographed reverses, English
                interpretations, and complete set views.
              </p>

              <span className="feature-meta">
                Parts 1 &amp; 2 · 237 illustrated pages
              </span>

              <div className="home-feature-tags">
                <span>Complete set views</span>
                <span>Reverse photographs</span>
                <span>Read the book</span>
              </div>

              <span className="text-link">
                Enter the Carddass archive <Arrow />
              </span>
            </div>

            <div className="feature-book">
              <Image
                src="/before-the-booster/cover.webp"
                alt="Before the Booster book cover"
                width={1100}
                height={1556}
                sizes="(max-width: 800px) 40vw, 220px"
              />
            </div>
          </Link>
        </div>

        {timelineYears.length > 0 && (
          <aside
            className="home-year-index"
            aria-labelledby="home-timeline-title"
          >
            <div className="home-year-intro">
              <p className="kicker">A QUICK WAY INTO THE ARCHIVE</p>

              <h3 id="home-timeline-title">
                Pick a year.
                <br />
                Follow the details.
              </h3>

              <p>
                Browse the Pikachu timeline by catalog year. Each record
                keeps its date notes, sources, and image qualifications.
              </p>
            </div>

            <nav
              className="home-year-links"
              aria-label="Browse the Pikachu timeline by year"
            >
              {timelineYears.map(({ year, count }) => (
                <Link
                  href={`/pikachu#timeline-${year}`}
                  key={year}
                  aria-label={`Browse ${year}: ${count} Pikachu archive entries`}
                >
                  <span className="home-year-number">{year}</span>

                  <span className="home-year-count">
                    {count} {count === 1 ? "entry" : "entries"}
                  </span>

                  <Arrow diagonal />
                </Link>
              ))}
            </nav>
          </aside>
        )}

        <div className="section-head project-home-heading">
          <div>
            <p className="kicker">COLLECTIBLES, IN CONTEXT</p>
            <h2>Every find has a home.</h2>
          </div>

          <Link className="text-link" href="/collections#projects">
            All projects <Arrow />
          </Link>
        </div>

        <p className="home-section-intro">
          A single object can lead to an entire report. A promotion can
          become an archive of its own. Explore the collections and
          investigations taking shape.
        </p>

        <ProjectCards limit={6} />

        <Link className="home-kfc-link" href="/kfc">
          <div>
            <span className="kicker">FROM THE ARCHIVE / 1998 KFC</span>
            <h3>A different kind of Pokémon meal.</h3>
            <p>
              Explore the promotion, its seven card designs, and the
              collectibles that brought Pokémon to the dinner table.
            </p>
          </div>

          <span className="text-link">
            Open the KFC report <Arrow />
          </span>
        </Link>

        <Link className="journal-door" href="/stories">
          <span className="kicker">THE STORIES &amp; REPORTS</span>

          <h3>There’s always another rabbit hole.</h3>

          <p>
            Research reports, collection notes, and the next discovery.
            Pokémon, One Piece, SpongeBob, or something completely
            unexpected. If there’s a story worth documenting, it belongs
            here.
          </p>

          <span className="text-link">
            Explore the stories <Arrow />
          </span>
        </Link>
      </section>

      <section className="archive-feature-band">
        <div className="section wrap">
          <div className="section-head">
            <div>
              <p className="kicker">LATEST FROM THE RESEARCH DESK</p>
              <h2>Stories worth keeping.</h2>
            </div>

            <Link className="text-link" href="/stories">
              All reports <Arrow />
            </Link>
          </div>

          {latestReports.length > 0 ? (
            <ReportCards reports={latestReports} />
          ) : (
            <div className="home-report-empty">
              <h3>The next story is taking shape.</h3>
              <p>
                Explore the current archives or follow @satoshifinds for
                research updates.
              </p>
              <Link className="text-link" href="/collections">
                Browse the archives <Arrow />
              </Link>
            </div>
          )}
        </div>
      </section>

      <section
        className="section wrap home-approach"
        aria-labelledby="home-approach-title"
      >
        <div className="section-head">
          <div>
            <p className="kicker">WHAT GOES INTO THE WORK</p>
            <h2 id="home-approach-title">
              The small details matter.
            </h2>
          </div>

          <Link className="text-link" href="/about">
            About Satoshi Finds <Arrow />
          </Link>
        </div>

        <div className="home-approach-grid">
          <article>
            <span className="home-approach-number" aria-hidden="true">
              01
            </span>

            <h3>Look at the whole object.</h3>

            <p>
              The front gets the attention. The back, packaging, fine
              print, and distribution can tell a different part of the
              story.
            </p>
          </article>

          <article>
            <span className="home-approach-number" aria-hidden="true">
              02
            </span>

            <h3>Make the evidence visible.</h3>

            <p>
              Scans, original materials, and linked sources let you
              follow the research. Uncertain dates and shared image
              references should be easy to recognize.
            </p>
          </article>

          <article>
            <span className="home-approach-number" aria-hidden="true">
              03
            </span>

            <h3>Leave room to learn more.</h3>

            <p>
              A clearer photograph or a newly found source can change
              the record. These archives are built to grow as the
              evidence improves.
            </p>
          </article>
        </div>
      </section>

      <section
        className="section wrap social-section"
        id="from-x"
        aria-labelledby="home-social-title"
      >
        <div className="social-copy">
          <p className="kicker">THE CONVERSATION CONTINUES ON X</p>

          <h2 id="home-social-title">
            Follow
            <br />
            <em>the next find.</em>
          </h2>

          <p>
            New discoveries, close looks at unusual collectibles,
            conversations with other collectors, and updates as the
            research develops.
          </p>

          <a
            className="text-link"
            href={site.x}
            target="_blank"
            rel="noopener noreferrer"
          >
            Follow @satoshifinds <Arrow diagonal />
          </a>

          <div className="desk-note">
            <span className="kicker">HAVE SOMETHING TO ADD?</span>

            <h3>
              A clearer scan.
              <br />
              A forgotten source.
              <br />
              A detail I missed.
            </h3>

            <p>
              A piece of original packaging or a photograph sitting in
              someone’s collection might answer a question the archive
              couldn’t.
            </p>

            <Link className="text-link" href="/about#contribute">
              Contribute to the record <Arrow />
            </Link>
          </div>
        </div>

        <XFeed />
      </section>

      <section className="support-banner">
        <div className="wrap">
          <div>
            <p className="kicker">
              HELP BUY IT. DOCUMENT IT. SHARE ITS HISTORY.
            </p>

            <h2>
              Help make the
              <br />
              next find possible.
            </h2>

            <p>
              Every donation goes toward buying and documenting
              collectibles for Satoshi Finds. Your support helps bring
              more objects into the research, capture the details, and
              share their stories.
            </p>
          </div>

          <div className="support-banner-actions">
            <Link className="button cream" href="/support">
              Support the research <Arrow />
            </Link>

            <span>Bitcoin · Solana · Any amount helps</span>

            <Link className="text-link" href="/about#contribute">
              Share a source or contribute a scan <Arrow />
            </Link>
          </div>
        </div>
      </section>

      <EmailSignup />
      <StayConnected />
    </main>
  );
}

const HOME_STYLES = `
  .satoshi-home {
    --home-ink: #254536;
    --home-muted: var(--muted);
    --home-line: #d1d9c8;
    --home-paper: #f8f6ed;
    --home-wash: #e8ecdf;
    --home-accent: #9e552e;
  }

  .satoshi-home #research,
  .satoshi-home #from-x {
    scroll-margin-top: 32px;
  }

  .satoshi-home .home-principles {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 22px;
    margin-top: 32px;
    padding-top: 20px;
    border-top: 1px solid var(--home-line);
    color: var(--home-muted);
    font-size: 10px;
    line-height: 1.6;
    letter-spacing: 0.35px;
  }

  .satoshi-home .home-principles span {
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  .satoshi-home .home-principles span::before {
    content: "";
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: var(--home-accent);
    flex: 0 0 auto;
  }

  .satoshi-home .home-feature-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 7px;
    margin: 17px 0 21px;
  }

  .satoshi-home .home-feature-tags span {
    display: inline-flex;
    align-items: center;
    padding: 5px 8px;
    border: 1px solid currentColor;
    border-radius: 3px;
    font-size: 9px;
    line-height: 1.45;
    opacity: 0.8;
  }

  .satoshi-home .archive-feature {
    min-width: 0;
  }

  .satoshi-home .archive-feature-copy {
    min-width: 0;
  }

  .satoshi-home .archive-feature-copy > p {
    line-height: 1.85;
  }

  .satoshi-home .home-year-index {
    display: grid;
    grid-template-columns: minmax(220px, 0.9fr) minmax(0, 1.8fr);
    align-items: center;
    gap: 34px;
    margin-top: 26px;
    padding: 30px;
    border: 1px solid var(--home-line);
    background: var(--home-wash);
  }

  .satoshi-home .home-year-intro h3 {
    margin: 13px 0 0;
    color: var(--home-ink);
    font: 31px / 1.12 Georgia, "Times New Roman", serif;
    letter-spacing: -0.6px;
  }

  .satoshi-home .home-year-intro > p:last-child {
    max-width: 350px;
    margin-top: 15px;
    color: var(--home-muted);
    font-size: 12px;
    line-height: 1.8;
  }

  .satoshi-home .home-year-links {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(90px, 1fr));
    gap: 10px;
    min-width: 0;
  }

  .satoshi-home .home-year-links > a {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 9px;
    min-height: 134px;
    padding: 19px 13px 15px;
    border: 1px solid #cad4bf;
    background: var(--home-paper);
    color: var(--home-ink);
    text-decoration: none;
    transition:
      background-color 160ms ease,
      border-color 160ms ease,
      transform 160ms ease;
  }

  .satoshi-home .home-year-links > a:hover {
    transform: translateY(-3px);
    border-color: #809775;
    background: #ffffff;
  }

  .satoshi-home .home-year-links > a:focus-visible,
  .satoshi-home .home-kfc-link:focus-visible {
    outline: 3px solid var(--home-accent);
    outline-offset: 4px;
  }

  .satoshi-home .home-year-number {
    font: 30px / 1 Georgia, "Times New Roman", serif;
    letter-spacing: -1px;
  }

  .satoshi-home .home-year-count {
    color: var(--home-muted);
    font-size: 10px;
    line-height: 1.5;
  }

  .satoshi-home .home-year-links svg {
    width: 15px;
    height: 15px;
    margin-top: auto;
    margin-left: auto;
  }

  .satoshi-home .project-home-heading {
    margin-top: 66px;
  }

  .satoshi-home .home-section-intro {
    max-width: 690px;
    margin: -7px 0 28px;
    color: var(--home-muted);
    font-size: 14px;
    line-height: 1.9;
  }

  .satoshi-home .home-kfc-link {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 30px;
    margin-top: 25px;
    padding: 27px 30px;
    border: 1px solid var(--home-line);
    background: #f2eee1;
    color: var(--home-ink);
    text-decoration: none;
    transition: background-color 160ms ease;
  }

  .satoshi-home .home-kfc-link:hover {
    background: #ece6d6;
  }

  .satoshi-home .home-kfc-link h3 {
    margin: 12px 0 0;
    font: 29px / 1.2 Georgia, "Times New Roman", serif;
    letter-spacing: -0.5px;
  }

  .satoshi-home .home-kfc-link p {
    max-width: 620px;
    margin-top: 12px;
    color: var(--home-muted);
    font-size: 12px;
    line-height: 1.85;
  }

  .satoshi-home .home-kfc-link > .text-link {
    flex-shrink: 0;
  }

  .satoshi-home .journal-door {
    margin-top: 27px;
  }

  .satoshi-home .home-report-empty {
    padding: 35px;
    border: 1px solid var(--home-line);
    background: var(--home-paper);
  }

  .satoshi-home .home-report-empty h3 {
    font: 31px / 1.2 Georgia, "Times New Roman", serif;
  }

  .satoshi-home .home-report-empty p {
    max-width: 600px;
    margin-top: 15px;
    color: var(--home-muted);
    font-size: 14px;
    line-height: 1.8;
  }

  .satoshi-home .home-report-empty .text-link {
    margin-top: 22px;
  }

  .satoshi-home .home-approach {
    padding-bottom: 20px;
  }

  .satoshi-home .home-approach-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 30px;
  }

  .satoshi-home .home-approach-grid article {
    min-width: 0;
    padding-top: 22px;
    border-top: 1px solid var(--home-line);
  }

  .satoshi-home .home-approach-number {
    display: block;
    margin-bottom: 22px;
    color: var(--home-accent);
    font: 12px / 1.5 Arial, sans-serif;
    letter-spacing: 1px;
  }

  .satoshi-home .home-approach-grid h3 {
    max-width: 300px;
    color: var(--home-ink);
    font: 29px / 1.15 Georgia, "Times New Roman", serif;
    letter-spacing: -0.4px;
  }

  .satoshi-home .home-approach-grid p {
    max-width: 370px;
    margin-top: 17px;
    color: var(--home-muted);
    font-size: 13px;
    line-height: 1.9;
  }

  .satoshi-home .support-banner-actions > .text-link {
    margin-top: 12px;
    color: inherit;
    font-size: 12px;
  }

  @media (max-width: 1000px) {
    .satoshi-home .home-year-index {
      grid-template-columns: 1fr;
      gap: 24px;
    }

    .satoshi-home .home-year-intro h3 br {
      display: none;
    }

    .satoshi-home .home-year-intro > p:last-child {
      max-width: 680px;
    }

    .satoshi-home .home-year-links {
      grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
    }
  }

  @media (max-width: 760px) {
    .satoshi-home .home-kfc-link {
      align-items: flex-start;
      flex-direction: column;
      gap: 21px;
    }

    .satoshi-home .home-approach-grid {
      grid-template-columns: 1fr;
      gap: 30px;
    }

    .satoshi-home .home-approach-grid article {
      display: grid;
      grid-template-columns: 30px minmax(0, 1fr);
      gap: 0 15px;
    }

    .satoshi-home .home-approach-number {
      grid-column: 1;
      grid-row: 1 / span 2;
      margin: 3px 0 0;
    }

    .satoshi-home .home-approach-grid h3,
    .satoshi-home .home-approach-grid p {
      grid-column: 2;
      max-width: none;
    }
  }

  @media (max-width: 480px) {
    .satoshi-home .home-principles {
      gap: 9px 15px;
      margin-top: 26px;
      font-size: 9px;
    }

    .satoshi-home .home-year-index {
      gap: 22px;
      padding: 23px 19px;
    }

    .satoshi-home .home-year-intro h3 {
      font-size: 28px;
    }

    .satoshi-home .home-year-links {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 9px;
    }

    .satoshi-home .home-year-links > a {
      min-height: 117px;
      padding: 17px 14px 13px;
    }

    .satoshi-home .home-year-number {
      font-size: 31px;
    }

    .satoshi-home .home-year-count {
      font-size: 11px;
    }

    .satoshi-home .project-home-heading {
      margin-top: 48px;
    }

    .satoshi-home .home-section-intro {
      font-size: 13px;
    }

    .satoshi-home .home-kfc-link {
      padding: 24px 21px;
    }

    .satoshi-home .home-kfc-link h3 {
      font-size: 27px;
    }

    .satoshi-home .home-approach-grid h3 {
      font-size: 27px;
    }
  }

  @media (max-width: 800px) {
    .satoshi-home .home-principles {
      font-size: 12px;
    }

    .satoshi-home .home-feature-tags span,
    .satoshi-home .home-year-count,
    .satoshi-home .home-approach-number {
      font-size: 12px;
    }

    .satoshi-home .home-year-intro > p:last-child,
    .satoshi-home .home-kfc-link p,
    .satoshi-home .home-approach-grid p,
    .satoshi-home .home-section-intro,
    .satoshi-home .support-banner-actions > .text-link {
      font-size: 14px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .satoshi-home .home-year-links > a,
    .satoshi-home .home-kfc-link {
      transition: none;
    }

    .satoshi-home .home-year-links > a:hover {
      transform: none;
    }
  }
`;