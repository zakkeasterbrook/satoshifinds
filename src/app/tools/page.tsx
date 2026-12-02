import Link from "next/link";
import { pageMetadata } from "../../lib/page-metadata";
import JsonLd from "../../components/JsonLd";
import { breadcrumbJsonLd, collectionPageJsonLd } from "../../lib/structured-data";
import styles from "../../components/Collecting.module.css";

export const metadata = pageMetadata({ title: "Free Pokémon Card Collecting Tools", description: "Read grading populations, calculate the full cost before bidding, and explore source-linked archive data. Free collector tools from Satoshi Finds.", path: "/tools" });
const tools = [
  {name:"Population report worksheet",url:"/tools/population",label:"READ THE CENSUS",description:"Compare two dated observations of the same card. Calculate grade shares and net changes, and export the evidence behind the numbers.",detail:"Your figures. Clear scope. No invented rarity score."},
  {name:"Total purchase cost",url:"/tools/buying-cost",label:"BEFORE YOU BID",description:"Account for buyer’s premium, shipping, tax and extra costs. Work backward from a budget to find the most you can pay for the item.",detail:"Explicit assumptions. A complete cost breakdown."},
  {name:"Archive data explorer",url:"/data",label:"FOLLOW THE RECORD",description:"See what the Pikachu archive documents, how its coverage is distributed, and which reverse images are paired or reference material.",detail:"Source-linked records and a complete CSV download."},
];
export default function ToolsPage(){return <main id="content" className={`wrap ${styles.page}`}>
  <JsonLd data={breadcrumbJsonLd([{name:"Satoshi Finds",url:"/"},{name:"Collector tools",url:"/tools"}])}/>
  <JsonLd data={collectionPageJsonLd({name:"Satoshi Finds collector tools",url:"/tools",items:tools})}/>
  <nav className={styles.crumbs} aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span>Collector tools</span></nav>
  <header className={styles.intro}><p className={styles.eyebrow}>THE COLLECTOR’S WORKBENCH</p><h1>Better questions.<br/>Better decisions.</h1><p>Useful calculations, visible assumptions, and records you can check. Bring your curiosity—and the actual figures.</p></header>
  <div className={styles.grid}>{tools.map(tool=><article className={styles.card} key={tool.url}><p className={styles.eyebrow}>{tool.label}</p><h2>{tool.name}</h2><p>{tool.description}</p><small>{tool.detail}</small><Link className={styles.cardLink} href={tool.url}>Open {tool.name.toLowerCase()}</Link></article>)}</div>
  <section className={styles.section}><h2>Start with the object.</h2><p>A calculation only becomes useful when the card, variety, grade, date, and price basis match. Use the archive to identify what you are comparing, then keep a source for each figure.</p><div className={styles.actions}><Link className="button primary" href="/pikachu">Explore the Pikachu archive</Link><Link className="button outline" href="/buying-guides">Find a buying guide</Link><Link className="button outline" href="/checklists">Browse set checklists</Link></div></section>
  <aside className={styles.note}><h2>Free to use, with the method in view.</h2><p>The worksheets run in your browser. Calculations do not require an account or an email address. They do not fetch live market prices or authenticate a card.</p></aside>
</main>}
