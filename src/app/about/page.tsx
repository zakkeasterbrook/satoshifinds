import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { site } from "../../lib/site";
import { pageMetadata } from "../../lib/page-metadata";
import { Arrow } from "../../components/Icons";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "Meet satoshi, the collector behind Satoshi Finds. Independent research, original sources, and the stories behind cards, games, toys, and unexpected discoveries.",
  path: "/about",
});

const principles = [
  {
    title: "Look at the whole object.",
    text: "The front gets the attention. The back, packaging, tiny copyright line, and original instructions often answer the better questions. Document the details before drawing a conclusion.",
  },
  {
    title: "Follow the evidence.",
    text: "A period advertisement, manufacturer announcement, or surviving booklet can tell us how something actually reached people. Give readers the sources so they can follow the research themselves.",
  },
  {
    title: "Be clear about the gaps.",
    text: "A copyright year is not automatically a release date. A low grading population does not tell us how many were made. Keep documented facts, informed interpretations, and open questions distinct.",
  },
  {
    title: "Keep improving the record.",
    text: "A clearer scan or a newly found source can change the story. These reports are meant to grow. Corrections belong in the record, along with the evidence that explains them.",
  },
];

const projects = [
  {
    label: "THE PIKACHU ARCHIVE",
    title: "One character. So many beginnings.",
    text: "Follow early Pikachu cards through their releases, print variants, promotions, and the details that set them apart.",
    href: "/pikachu",
    action: "Explore the timeline",
  },
  {
    label: "BEFORE THE BOOSTER",
    title: "Turn the card over. There’s more.",
    text: "Explore the 1996 Pocket Monsters Carddass collection through its fronts, reverses, complete set views, and illustrated reference book.",
    href: "/carddass",
    action: "Open the collection",
  },
  {
    label: "STORIES & REPORTS",
    title: "Room for the next rabbit hole.",
    text: "Collection studies, individual finds, and the questions they raise. Every documented object gets a place for its story to grow.",
    href: "/stories",
    action: "Read the reports",
  },
];

const contributions = [
  { title: "A clearer picture", text: "Fronts, backs, packaging, booklets, or a detail the available images do not show." },
  { title: "An original source", text: "A dated advertisement, catalog, announcement, receipt, or other surviving record." },
  { title: "A correction or lead", text: "Something I missed, a different variant, or evidence that changes a conclusion." },
];

export default function AboutPage() {
  return (
    <main id="content" className="sf-about">
      <style>{styles}</style>

      <section className="wrap about-hero" aria-labelledby="about-title">
        <div>
          <p className="kicker"><span className="signal-dot" /> ABOUT SATOSHI FINDS</p>
          <h1 id="about-title">The find is<br /><em>only the start.</em></h1>
          <p className="about-lead">I’m satoshi. I collect things that make me curious.</p>
          <p className="about-copy">
            A familiar character on an unfamiliar card. A detail on the back
            that nobody seems to mention. Something that makes you stop and
            ask where it came from, who made it, and how it ended up here.
          </p>
          <p className="about-copy">Satoshi Finds is where I follow those questions.</p>
          <div className="actions">
            <Link className="button primary" href="/collections">Explore the research <Arrow /></Link>
            <a className="text-link" href={site.x} target="_blank" rel="noopener noreferrer">Follow @satoshifinds <Arrow diagonal /></a>
          </div>
        </div>
        <aside className="about-note" aria-label="A note from satoshi">
          <div className="about-note-top"><span>A NOTE FROM THE COLLECTOR</span><span aria-hidden="true">↗</span></div>
          <p className="about-note-title">One find.<br />A hundred questions.</p>
          <p>
            One card leads to a booklet. The booklet leads to an old promotion.
            Before long, I’m trying to work out how it all fits together.
          </p>
          <p>That’s the part of collecting I want to share here.</p>
          <div className="about-signature"><span>satoshi</span><small>COLLECTOR &amp; RESEARCHER</small></div>
        </aside>
      </section>

      <nav className="wrap about-jump" aria-label="On this page">
        <span>TAKE A CLOSER LOOK</span>
        <a href="#the-story">The story</a>
        <a href="#editorial">The approach</a>
        <a href="#explore">The research</a>
        <a href="#contribute">Contribute <Arrow diagonal /></a>
      </nav>

      <section className="wrap about-story about-section" id="the-story" aria-labelledby="story-title">
        <div>
          <p className="kicker">WHY THIS EXISTS</p>
          <h2 id="story-title">The small details<br /><em>deserve a record.</em></h2>
          <p className="about-margin-note">Cards. Games. Toys. Packaging.<br />Whatever makes me look twice.</p>
        </div>
        <div className="about-prose">
          <p>
            Collecting gives you a reason to notice things. A different logo.
            An unexpected back. A card that came with a meal, a magazine, or
            a product you would never think to look inside.
          </p>
          <p>
            I want to understand those details and the people, releases, and
            decisions behind them. That means looking beyond the listing,
            finding the original material where possible, and keeping track
            of what the evidence actually establishes.
          </p>
          <p>
            This site gives that work a permanent home. A post can start a
            conversation. A dedicated report gives the photographs, sources,
            comparisons, and later discoveries somewhere to stay together.
          </p>
          <p>
            Pokémon is part of the story here. So are the games, toys, cards,
            and other collectibles that catch my attention. The subject can
            change. The curiosity stays the same.
          </p>
        </div>
      </section>

      <section className="about-method-band" id="editorial" aria-labelledby="method-title">
        <div className="wrap about-section">
          <div className="about-section-heading">
            <div>
              <p className="kicker">HOW I APPROACH THE WORK</p>
              <h2 id="method-title">Show the evidence.<br /><em>Keep the questions open.</em></h2>
            </div>
            <p>The goal is a record another collector can read, question, and build on.</p>
          </div>
          <div className="about-principles">
            {principles.map((principle, index) => (
              <article className="about-principle" key={principle.title}>
                <span className="about-number" aria-hidden="true">0{index + 1}</span>
                <h3>{principle.title}</h3>
                <p>{principle.text}</p>
              </article>
            ))}
          </div>
          <p className="about-source-note">
            Image credits and source notes belong with the work. When an image
            is a reference rather than the exact specimen being discussed,
            that distinction matters too.
          </p>
        </div>
      </section>

      <section className="wrap about-section" id="explore" aria-labelledby="explore-title">
        <div className="about-section-heading">
          <div><p className="kicker">FROM QUESTION TO COLLECTION</p><h2 id="explore-title">See where it leads.</h2></div>
          <Link className="text-link" href="/collections">All research <Arrow /></Link>
        </div>
        <div className="about-exhibit">
          <div className="about-exhibit-images">
            <Image className="about-book" src="/before-the-booster/cover.webp" alt="Before the Booster reference book by satoshi" width={1100} height={1556} sizes="(max-width: 700px) 45vw, 220px" unoptimized />
            <Image className="about-card" src="/archive/pikachu/thumbs/P006.webp" alt="Japanese No Rarity Pikachu reference scan from the archive" width={898} height={1253} sizes="(max-width: 700px) 32vw, 170px" unoptimized />
          </div>
          <div className="about-exhibit-copy">
            <p className="kicker">THE OBJECT AND ITS CONTEXT</p>
            <h3>A scan is a beginning.<br />The research connects the details.</h3>
            <p>See the object clearly. Read the source notes. Compare the variants. Follow the story as new evidence comes in.</p>
            <Link className="text-link" href="/carddass">Inside Before the Booster <Arrow /></Link>
          </div>
        </div>
        <div className="about-projects">
          {projects.map((project, index) => (
            <Link className="about-project" href={project.href} key={project.href}>
              <div className="about-project-top"><span className="kicker">{project.label}</span><span aria-hidden="true">0{index + 1}</span></div>
              <h3>{project.title}</h3>
              <p>{project.text}</p>
              <span className="text-link">{project.action} <Arrow /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap about-contribute about-section" id="contribute" aria-labelledby="contribute-title">
        <div>
          <p className="kicker">RESEARCH GETS BETTER TOGETHER</p>
          <h2 id="contribute-title">Have a piece<br /><em>of the story?</em></h2>
          <p className="about-copy">You might have the detail that makes the next report better. I’d like to see it.</p>
          <a className="button primary" href={site.contact} target="_blank" rel="noopener noreferrer">Get in touch <Arrow diagonal /></a>
        </div>
        <div>
          <div className="about-contribution-list">
            {contributions.map(({ title, text }) => (
              <article key={title}><h3>{title}</h3><p>{text}</p></article>
            ))}
          </div>
          <p className="about-send-note">
            Include the report or object you’re referring to, where your
            material came from, and what you noticed. If you’re sharing your
            own photos, let me know whether I may publish them and how you’d
            like to be credited.
          </p>
        </div>
      </section>

      <section className="about-support" id="work-together" aria-labelledby="support-title">
        <div className="wrap about-support-inner">
          <div>
            <p className="kicker">HELP BRING THE NEXT STORY TO LIGHT</p>
            <h2 id="support-title">More finds.<br /><em>More history to share.</em></h2>
            <p>Every donation goes toward buying and documenting collectibles. Your support helps me get the objects in hand, examine the details, and share what I find.</p>
            <div className="actions">
              <Link className="button cream" href="/support">Support the next discovery <Arrow /></Link>
              <span className="about-payment-note">BITCOIN &amp; SOLANA</span>
            </div>
          </div>
          <aside className="about-collaboration">
            <p className="kicker">WORK WITH SATOSHI FINDS</p>
            <h3>Have something<br />worth looking into?</h3>
            <p>I’m open to relevant research collaborations, access to collections, and opportunities to document unusual material.</p>
            <a className="text-link" href={site.contact} target="_blank" rel="noopener noreferrer">Start a conversation <Arrow diagonal /></a>
            <small>Sponsored work and affiliate links will be identified where they appear. A contribution does not determine a research conclusion.</small>
          </aside>
        </div>
      </section>

      <div className="wrap about-signoff">
        <span className="about-signoff-mark" aria-hidden="true">s.</span>
        <p>Thanks for looking closer.<span>There’s always another find.</span></p>
        <a className="text-link" href={site.x} target="_blank" rel="noopener noreferrer">@satoshifinds <Arrow diagonal /></a>
      </div>
    </main>
  );
}

const styles = `
  .sf-about { --about-line: #d4dacd; --about-muted: #5d6d61; }
  .sf-about section[id] { scroll-margin-top: 32px; }
  .sf-about .about-hero { display: grid; grid-template-columns: 1.18fr .82fr; align-items: center; gap: clamp(36px, 6vw, 96px); padding-block: 78px 72px; }
  .sf-about .about-hero h1 { margin: 23px 0 27px; font-size: clamp(54px, 6.3vw, 88px); letter-spacing: -.055em; line-height: 1.04; }
  .sf-about .about-lead { max-width: 500px; font: 25px/1.45 Georgia, serif; }
  .sf-about .about-copy { max-width: 530px; margin-top: 19px; color: var(--about-muted); font-size: 15px; line-height: 1.9; }
  .sf-about .about-note { padding: clamp(28px, 3.5vw, 48px); background: #fffcf5; border: 1px solid #dddccf; box-shadow: 9px 11px 0 #e8e7dc; transform: rotate(1deg); }
  .sf-about .about-note-top { display: flex; justify-content: space-between; gap: 12px; padding-bottom: 24px; border-bottom: 1px solid var(--about-line); font-size: 9px; font-weight: 700; letter-spacing: 1.5px; }
  .sf-about .about-note-top > span:last-child { font-size: 22px; line-height: 1; color: #a85c3c; }
  .sf-about .about-note-title { margin: 29px 0 23px; font: 39px/1.12 Georgia, serif; letter-spacing: -1.4px; }
  .sf-about .about-note > p:not(.about-note-title) { margin-top: 16px; font-size: 14px; line-height: 1.9; color: var(--about-muted); }
  .sf-about .about-signature { display: flex; flex-direction: column; gap: 8px; margin-top: 30px; }
  .sf-about .about-signature > span { font: italic 33px/1 Georgia, serif; }
  .sf-about .about-signature > small { font-size: 8px; letter-spacing: 1.8px; }
  .sf-about .about-jump { display: flex; align-items: center; flex-wrap: wrap; gap: 22px 34px; padding-block: 22px; border-block: 1px solid var(--about-line); }
  .sf-about .about-jump > span { margin-right: auto; font-size: 9px; font-weight: 700; letter-spacing: 1.4px; color: var(--about-muted); }
  .sf-about .about-jump a { display: inline-flex; align-items: center; gap: 8px; font-size: 12px; }
  .sf-about .about-jump a:hover { text-decoration: underline; text-underline-offset: 5px; }
  .sf-about .about-section { padding-block: 82px; }
  .sf-about h2 { margin-top: 17px; }
  .sf-about .about-story { display: grid; grid-template-columns: .9fr 1.1fr; gap: 80px; }
  .sf-about .about-margin-note { margin-top: 27px; color: var(--about-muted); font-size: 12px; line-height: 1.9; }
  .sf-about .about-prose { max-width: 640px; }
  .sf-about .about-prose p { color: var(--about-muted); font-size: 16px; line-height: 1.95; }
  .sf-about .about-prose p + p { margin-top: 22px; }
  .sf-about .about-prose p:first-child { font: 25px/1.55 Georgia, serif; color: var(--ink); }
  .sf-about .about-method-band { background: #e8ebdf; border-block: 1px solid #dce1d3; }
  .sf-about .about-section-heading { display: flex; justify-content: space-between; align-items: flex-end; gap: 35px; margin-bottom: 37px; }
  .sf-about .about-section-heading > p { max-width: 320px; color: var(--about-muted); font-size: 14px; line-height: 1.85; }
  .sf-about .about-principles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 55px; }
  .sf-about .about-principle { padding: 29px 0 33px; border-top: 1px solid #c7d0bd; }
  .sf-about .about-number { display: block; margin-bottom: 20px; font: italic 28px/1 Georgia, serif; color: #74856f; }
  .sf-about .about-principle h3 { font-size: 28px; }
  .sf-about .about-principle p { max-width: 510px; margin-top: 15px; color: #50604f; font-size: 14px; line-height: 1.85; }
  .sf-about .about-source-note { border-top: 1px solid #c7d0bd; padding-top: 22px; color: #596955; font-size: 12px; line-height: 1.85; }
  .sf-about .about-exhibit { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: 55px; padding: 38px 48px; background: #e9e4d2; border: 1px solid #dcd7c5; }
  .sf-about .about-exhibit-images { display: flex; align-items: center; justify-content: center; gap: 26px; min-width: 0; padding: 15px 0; }
  .sf-about .about-book { width: 49%; max-width: 220px; height: auto; transform: rotate(-7deg); box-shadow: 5px 9px 14px #1f352826; }
  .sf-about .about-card { width: 37%; max-width: 170px; height: auto; transform: rotate(8deg) translateY(12px); box-shadow: 4px 8px 12px #1f352826; }
  .sf-about .about-exhibit-copy h3 { margin-top: 17px; font-size: clamp(27px, 2.7vw, 37px); }
  .sf-about .about-exhibit-copy > p:not(.kicker) { margin: 18px 0 23px; font-size: 14px; line-height: 1.85; color: #58634e; }
  .sf-about .about-projects { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; margin-top: 28px; }
  .sf-about .about-project { display: flex; flex-direction: column; padding: 28px 25px; border: 1px solid var(--about-line); background: #faf8ef; transition: background .2s, border-color .2s; }
  .sf-about .about-project:hover { background: #eeefe2; border-color: #9baa92; }
  .sf-about .about-project-top { display: flex; align-items: center; justify-content: space-between; gap: 15px; }
  .sf-about .about-project-top .kicker { font-size: 8px; letter-spacing: 1.2px; }
  .sf-about .about-project-top > span:last-child { color: #7f8d74; font: italic 20px Georgia, serif; }
  .sf-about .about-project h3 { margin-top: 29px; font-size: 29px; }
  .sf-about .about-project > p { margin: 18px 0 25px; color: var(--about-muted); font-size: 13px; line-height: 1.85; }
  .sf-about .about-project > .text-link { margin-top: auto; }
  .sf-about .about-contribute { display: grid; grid-template-columns: .9fr 1.1fr; gap: 80px; border-top: 1px solid var(--about-line); }
  .sf-about .about-contribute > div:first-child > .button { margin-top: 28px; }
  .sf-about .about-contribution-list article { padding: 24px 0; border-bottom: 1px solid var(--about-line); }
  .sf-about .about-contribution-list article:first-child { padding-top: 0; }
  .sf-about .about-contribution-list h3 { font-size: 27px; }
  .sf-about .about-contribution-list p { margin-top: 11px; color: var(--about-muted); font-size: 14px; line-height: 1.85; }
  .sf-about .about-send-note { padding: 22px 24px; margin-top: 24px; background: #e9ecdf; color: #53624f; font-size: 12px; line-height: 1.9; }
  .sf-about .about-support { padding-block: 70px; background: #234b39; color: #f7f2e7; }
  .sf-about .about-support-inner { display: grid; grid-template-columns: 1.2fr .8fr; gap: 85px; align-items: center; }
  .sf-about .about-support h2 { font-size: clamp(39px, 4.4vw, 60px); }
  .sf-about .about-support h2 em { color: #dce3ca; }
  .sf-about .about-support-inner > div > p:not(.kicker) { max-width: 565px; margin-top: 24px; color: #d7dfd0; font-size: 15px; line-height: 1.9; }
  .sf-about .about-payment-note { font-size: 9px; letter-spacing: 1.4px; color: #d7dfd0; }
  .sf-about .about-collaboration { padding-left: 38px; border-left: 1px solid #60816a; }
  .sf-about .about-collaboration h3 { margin-top: 19px; font-size: 31px; }
  .sf-about .about-collaboration > p:not(.kicker) { margin-top: 18px; font-size: 13px; line-height: 1.85; color: #d7dfd0; }
  .sf-about .about-collaboration .text-link { margin-top: 23px; color: #fff8e9; }
  .sf-about .about-collaboration small { display: block; margin-top: 28px; font-size: 11px; line-height: 1.8; color: #c2cebc; }
  .sf-about .about-signoff { display: flex; align-items: center; gap: 24px; padding-block: 43px; }
  .sf-about .about-signoff-mark { font: bold italic 55px/1 Georgia, serif; }
  .sf-about .about-signoff > p { font: 22px/1.4 Georgia, serif; }
  .sf-about .about-signoff > p > span { display: block; margin-top: 5px; color: var(--about-muted); font: 12px/1.7 Arial, sans-serif; }
  .sf-about .about-signoff > a { margin-left: auto; }
  @media (max-width: 1000px) {
    .sf-about .about-hero { gap: 36px; }
    .sf-about .about-story, .sf-about .about-contribute { gap: 40px; }
    .sf-about .about-exhibit { gap: 30px; padding: 32px; }
    .sf-about .about-projects { gap: 15px; }
    .sf-about .about-project { padding: 24px 20px; }
    .sf-about .about-support-inner { gap: 40px; }
  }
  @media (max-width: 700px) {
    .sf-about .about-hero { grid-template-columns: 1fr; gap: 42px; padding-block: 42px 48px; }
    .sf-about .about-hero h1 { font-size: clamp(50px, 11vw, 74px); margin-block: 21px; }
    .sf-about .about-lead { font-size: 24px; }
    .sf-about .about-copy { font-size: 14px; }
    .sf-about .about-note { margin: 0 8px 0 3px; transform: none; padding: 29px; }
    .sf-about .about-note-title { font-size: 36px; }
    .sf-about .about-jump { gap: 17px 24px; }
    .sf-about .about-jump > span { width: 100%; }
    .sf-about .about-jump a { font-size: 11px; }
    .sf-about .about-section { padding-block: 52px; }
    .sf-about .about-story, .sf-about .about-contribute { grid-template-columns: 1fr; gap: 30px; }
    .sf-about .about-prose p { font-size: 15px; }
    .sf-about .about-prose p:first-child { font-size: 24px; }
    .sf-about .about-section-heading { flex-direction: column; align-items: flex-start; gap: 22px; }
    .sf-about .about-principles { grid-template-columns: 1fr; }
    .sf-about .about-principle h3 { font-size: 27px; }
    .sf-about .about-exhibit { grid-template-columns: 1fr; gap: 30px; padding: 30px 25px; }
    .sf-about .about-exhibit-images { max-width: 410px; margin-inline: auto; }
    .sf-about .about-exhibit-copy h3 { font-size: 30px; }
    .sf-about .about-projects { grid-template-columns: 1fr; gap: 18px; }
    .sf-about .about-project { padding: 27px; }
    .sf-about .about-project h3 { max-width: 310px; margin-top: 21px; font-size: 31px; }
    .sf-about .about-support { padding-block: 48px; }
    .sf-about .about-support-inner { grid-template-columns: 1fr; gap: 37px; }
    .sf-about .about-support h2 { font-size: clamp(37px, 8.5vw, 54px); }
    .sf-about .about-collaboration { padding: 29px 0 0; border-left: 0; border-top: 1px solid #60816a; }
    .sf-about .about-signoff { flex-wrap: wrap; gap: 16px; padding-block: 32px; }
    .sf-about .about-signoff > p { font-size: 20px; }
    .sf-about .about-signoff > a { width: 100%; margin: 8px 0 0; }
  }
  @media (prefers-reduced-motion: reduce) {
    .sf-about *, .sf-about *::before, .sf-about *::after { transition: none !important; }
    .sf-about .button:hover { transform: none; }
  }
`;
