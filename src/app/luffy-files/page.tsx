import Image from "next/image";
import Link from "next/link";
import JsonLd from "../../components/JsonLd";
import ModernComparisons from "../../components/luffy/ModernComparisons";
import SpecimenDesk from "../../components/luffy/SpecimenDesk";
import { archiveBase, distinct, files, oldReport, records, recordUrl, researchDate } from "../../lib/luffy";
import { pageMetadata } from "../../lib/page-metadata";
import { siteOrigin } from "../../lib/site";
import { breadcrumbJsonLd, organizationId } from "../../lib/structured-data";
import styles from "../../components/luffy/Luffy.module.css";

const title = "The Luffy Files | Monkey D. Luffy Card Archive";
const description = "Identify Monkey D. Luffy cards from Japanese magazine inserts and Bandai Carddass to modern promos. Compare scans, printed numbers and release sources.";
export const metadata = {
  ...pageMetadata({title,description,path:"/luffy-files",maxDocumentTitle:60}),
  openGraph: { title, description, type:"website", url:"/luffy-files", images:[{url:archiveBase+"c01_0.webp",alt:"Bandai First Stage Luffy C01 prism reference scan"}] },
  twitter: {card:"summary_large_image" as const,title,description,images:[archiveBase+"c01_0.webp"]},
};

export default function LuffyFiles() {
  const archive = records(), fileCount = files().size;
  const languages = distinct(archive.map(r => r.language)).filter(language => language !== "International checklist");
  const firstYear = Math.min(...archive.flatMap(r => r.year ? [r.year] : []));
  const gameSeries = distinct(archive.map(r => r.series));
  const specimens = [...new Map(archive.filter(r=>r.localScan).map(r=>[r.localScan!,r])).values()];
  const origin = siteOrigin();
  return <main id="content" className={styles.page}>
    <JsonLd data={breadcrumbJsonLd([{name:"Satoshi Finds",url:"/"},{name:"One Piece",url:"/one-piece"},{name:"The Luffy Files",url:"/luffy-files"}])}/>
    <JsonLd data={{"@context":"https://schema.org","@type":"Dataset",name:"The Luffy Files",description,url:origin+"/luffy-files",dateModified:researchDate,creator:{"@id":organizationId()},about:"Monkey D. Luffy trading and collectible cards",measurementTechnique:"Publisher catalogs, numbered checklists and credited specimen images",distribution:{"@type":"DataDownload",encodingFormat:"application/json",contentUrl:origin+"/luffy-files/catalog.json"}}}/>
    <header className={styles.hero}>
      <div className={styles.heroInner}>
        <div className={styles.heroCopy}><Link href="/one-piece" className={styles.trail}>← One Piece archive</Link>
          <h1>The Luffy<br/><em>Files.</em></h1>
          <p>Monkey D. Luffy on cardboard, from a Japanese manga foldout and Bandai’s vending machines to tournament prizes and parallel art.</p>
          <div className={styles.heroActions}><Link href="/luffy-files/browse">Explore the catalog <span aria-hidden="true">→</span></Link><a href="#scan-desk">Inspect the scans</a></div>
        </div>
        <figure className={styles.heroPlate}><div className={styles.cardsOnTable}>
          <Image className={styles.heroRear} loading="eager" src={archiveBase+"c02_0.webp"} width={330} height={465} sizes="(max-width:650px) 35vw, 235px" alt="Bandai First Stage C02, Luffy's Gomu Gomu no Pistol card"/>
          <Image className={styles.heroFront} src={archiveBase+"c01_0.webp"} width={390} height={545} sizes="(max-width:650px) 44vw, 280px" fetchPriority="high" loading="eager" alt="Bandai First Stage C01, Future Pirate King Luffy, with 500 power"/>
        </div><figcaption>First Stage · C01 &amp; C02 · Japan, 1999<br/>Reference scans via Grand Line Wiki</figcaption></figure>
      </div>
    </header>
    <div className={styles.inner}>
      <div className={styles.metrics} aria-label="Documented archive coverage">
        <div><strong>{archive.length.toLocaleString("en-US")}</strong><span>catalog records</span></div><div><strong>{fileCount.toLocaleString("en-US")}</strong><span>card files</span></div><div><strong>{languages.length}</strong><span>recorded languages</span></div><div><strong>{firstYear}</strong><span>earliest documented release</span></div>
      </div>
      <nav className={styles.navigation} aria-label="Archive sections"><a href="#scan-desk">Scan desk</a><a href="#series">Series index</a><a href="#chronology">Release history</a><a href="#modern-files">Modern comparisons</a><a href="#identification">Identification guide</a><a href="#coverage">Coverage &amp; sources</a></nav>
      <SpecimenDesk/>
      <details className={styles.imageDrawer} id="archive-contact-sheet"><summary>Browse all {specimens.length} archived front photographs</summary><div className={styles.imageGrid}>{specimens.map(r=><Link href={recordUrl(r)} key={r.id}><Image src={r.localScan!} width={160} height={210} sizes="(max-width:620px) 105px, 145px" alt={r.name+" · "+r.number} loading="lazy"/><span>{r.number}</span><strong>{r.name}</strong></Link>)}</div></details>
      <section id="series" className={styles.block}><header className={styles.sectionHeader}><div><p className={styles.label}>Game and product checklists</p><h2>Explore by series</h2></div><p>Choose the game or collectible line printed on your card to see its documented releases.</p></header>
        <div className={styles.shelves}>{distinct(archive.map(r=>r.era)).sort((a,b)=>Number(b==="Vintage Bandai")-Number(a==="Vintage Bandai")).map(era=><div key={era}><h3>{era}</h3><ul>{gameSeries.filter(s=>archive.some(r=>r.era===era&&r.series===s)).map(s=>{
          const count=archive.filter(r=>r.era===era&&r.series===s).length;
          return <li key={s}><Link href={"/luffy-files/browse?"+new URLSearchParams({series:s,era}).toString()}>{s}</Link><span>{count}</span></li>;
        })}</ul></div>)}</div>
      </section>
      <section id="chronology" className={styles.block}>
        <header className={styles.sectionHeader}><div><p className={styles.label}>Release history</p><h2>From the machine to the tournament table</h2></div></header>
        <ol className={styles.timeline}>
          <li><span>1998</span><div><h3>Luffy before the Bandai game</h3><p>In Japan, issue 6 of <i>Weekly Shonen Jump</i> carried a foldout of character cards. One named Luffy an aspiring pirate, 〝海賊志願〟ルフィ. A copy still attached to the foldout preserves evidence that a loose card loses, including its neighbors and the magazine it came in.</p><Link href="/luffy-files/cards/shueisha-jump-1998-06-luffy">Find the Shueisha magazine card ↗</Link></div></li>
          <li><span>Nov 1999</span><div><h3>Luffy in the first Bandai vending checklist</h3><p>Bandai’s First Stage display offered four cards for ¥100. The checklist had 34 character designs and eight reversal designs. Six of the 42 were prisms, including C01. Buying four cards drew from that checklist. The sign gives no odds for a particular card.</p><Link href={oldReport+"/pages/12"}>Inspect Bandai’s original vending display ↗</Link></div></li>
          <li><span>Dec 1999</span><div><h3>The event named for the following year</h3><p>Jump Festa 2000 took place on December 18–19, 1999. The C-J1 front identifies the Bandai booth and pictures five crew members. Collectors who file it under the year in the event name miss a documented release in Luffy’s first Carddass year.</p><Link href={oldReport+"/cards/c-j1"}>See the giveaway and its presentation ↗</Link></div></li>
          <li><span>Early 2000s</span><div><h3>A card number needs a game name</h3><p>Hyper Battle continued beyond First Stage. A later Japanese game carried the <i>From TV Animation ONE PIECE</i> branding, with its own numbering and releases. Keep the game, product and printed card number together when comparing a listing with a checklist. For a Japanese example, G2-01 was bundled with the 2002 PlayStation game <i>One Piece Grand Battle! 2</i>. The software title helps identify a card separated from its original packaging.</p><Link href="/luffy-files/cards/btv-ja-g2-01-op02set21">Inspect the G2-01 promo and its release sources ↗</Link></div></li>
          <li><span>2000–2005</span><div><h3>Illustration cards and regional games branch off</h3><p>Bandai’s Visual Adventure line used numbered scenes, including Luffy with other characters. The German-language card game catalog identifies Ruffy, and the 2005 English game lists cards such as CH001 in <i>The Quest Begins</i>. Their numbers belong to their own products. A number from the modern game will lead you to a different object.</p><div className={styles.actions}><Link href="/luffy-files/cards/visual-adventure-1-114923">Look at a Visual Adventure specimen ↗</Link><Link href="/luffy-files/cards/en-ccg-ch001">Open the English CH001 record ↗</Link></div></div></li>
          <li><span>2008–2010s</span><div><h3>Where the arcade machine meets the promotional card</h3><p>Onepy Berry Match and its successors brought Luffy into Bandai’s Data Carddass arcade lines. The distribution trail includes binder inserts, Kura Sushi bonuses and a Saikyo Jump promotion. Prefixes like PB-C010, C001-W and K-J2 identify different catalogs and routes to a collector’s hands.</p><div className={styles.actions}><Link href="/luffy-files/cards/dcd-original-pb-c010">Examine the binder bonus ↗</Link><Link href="/luffy-files/cards/dcd-w-kura-001-w">See the Kura Sushi issue ↗</Link></div></div></li>
          <li><span>Oct 2015</span><div><h3>A magazine promo beat the Kizuna starter to shelves</h3><p>Saikyō Jump carried PJ-01 in its November issue. The magazine went on sale on October 2, one day before the Japanese starter and first booster for <i>Kizuna Boost Card Battle</i>. The cover month and the day a collector could get the card tell different stories.</p><Link href="/luffy-files/cards/kizuna-ja-pj-01">Read the magazine and product evidence for PJ-01 ↗</Link></div></li>
          <li><span>Jul 2022</span><div><h3>Starter decks came before Romance Dawn</h3><p>Japan’s four launch starter decks went on sale July 8, including Straw Hat Crew. The first booster, Romance Dawn, followed on July 22. Modern Luffy cards can share a character name across starter, booster and promotional products. A modern “first” needs its own product and region.</p><a href="https://one-piece.com/news/o20220610_14063/index.html">Read the Japanese launch announcement ↗</a></div></li>
          <li><span>Modern promos</span><div><h3>Identify the award as well as the card</h3><p>Look up the complete card number first, then match the artwork, language, stamp and product or event. Bandai lists multiple releases under individual numbers. A promotional number narrows the search, while a distinctive tournament treatment can also appear on an existing starter or booster number.</p><Link href="/luffy-files/browse?promo=1">Browse promotional records ↗</Link></div></li>
        </ol>
      </section>
      <ModernComparisons/>
      <section className={styles.lens} id="identification"><div><p className={styles.label}>Identification guide</p><h2>Which Luffy do you have?</h2><p>Start with the smallest printing you can read. A card number usually narrows the search more quickly than the pose or the artwork.</p></div>
        <div className={styles.guide}>
          <h3>Read the printed identifier</h3><p>Keep the prefix and leading zeroes. C01 and C02 are different Hyper Battle cards. In the modern game, ST01-001 and OP01-003 identify separate designs. Search the complete code, then compare the marks printed on your copy.</p>
          <h3>Match the face and its issue</h3><p>Compare the frame, illustration, stamp and language to the listed image. Under a modern card number, open the individual releases in the card file. A reprint can keep the same number. An image suffix in a publisher catalog belongs to its digital image record.</p>
          <h3>Check what the photograph establishes</h3><p>A publisher image identifies the intended design. A photograph of a particular card can also show its wear, foil, or certification label. A paired front and reverse are especially valuable. Confirm that both photographs belong to the same copy before using them to judge condition.</p>
          <h3>Keep the date with its evidence</h3><p>Card imprint, product release, event date and first ticket availability answer different questions. The S-T1 cinema card is a worked example. Its printed date is visible, while its earliest distribution remains unresolved.</p><Link href={oldReport+"/cards/s-t1"}>Read the S-T1 evidence ↗</Link>
        </div>
      </section>
      <section className={styles.block} id="coverage"><header className={styles.sectionHeader}><div><p className={styles.label}>Satoshi Finds · Research notes</p><h2>What the catalog counts</h2></div></header>
        <div className={styles.method}><div><h3>Documented through December 4, 2026</h3><p>Each record identifies a cataloged release, artwork or language entry. Modern records with the same Bandai number share a card file so you can compare their images and distributions. Shueisha’s removable Vivre Card character profiles have their own series and are identified as databook sheets. The count can increase when another printing or a dated source surfaces.</p>
          <p>Coverage centers on Luffy as a named subject, named aliases and identified crew or team subjects. Selected DON!! designs are filed by their illustrated subject even when the card face is titled DON!!. Background appearances across every Event and scene card have yet to be inventoried. The Japanese “Lucy” cards issued with a Revolutionary Army affiliation depict Sabo. The catalog only counts a disguised Luffy when the identity can be established. Uncataloged regional issues, undocumented variants and cards with unresolved identities remain open research.</p>
          <p><strong>Languages in the records</strong><br/>{languages.join(" · ")}. Panini records documented only by an international checklist are labeled separately until a physical copy establishes the language.</p>
          <p><strong>Image coverage</strong><br/>{archive.filter(r=>r.localScan||r.scan).length.toLocaleString("en-US")} of {archive.length.toLocaleString("en-US")} records have a direct image. Reference photographs and publisher artwork are identified separately. Entries still awaiting an image retain their checklist source.</p>
        </div><div><h3>Inspect or cite the evidence</h3><p>Every record links to its source. Open the credited specimen scan or publisher image when available. Keep the file URL, record ID, language, product and access date together when citing a printing.</p>
          <div className={styles.sourceLinks}><Link href="/luffy-files/browse">Search all catalog records →</Link><a href="/luffy-files/catalog.json" download>Download the source-linked catalog · JSON</a><Link href="/about#contribute">Contribute a missing scan or correction ↗</Link><Link href={oldReport}>Read the original Bandai research book ↗</Link></div>
        </div></div>
      </section>
    </div>
  </main>;
}
