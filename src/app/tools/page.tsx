import Link from "next/link";
import { pageMetadata } from "../../lib/page-metadata";
import JsonLd from "../../components/JsonLd";
import { Arrow } from "../../components/Icons";
import { breadcrumbJsonLd, collectionPageJsonLd } from "../../lib/structured-data";
import styles from "../../components/Collecting.module.css";
import visualStyles from "./tools.module.css";

export const metadata = pageMetadata({ title: "Free Pokémon Card Collecting Tools", description: "Read grading populations, calculate the full cost before bidding, and explore source-linked archive data. Free collector tools from Satoshi Finds.", path: "/tools" });

type PreviewKind = "population" | "cost" | "archive";

function ToolPreview({ kind }: { kind: PreviewKind }) {
  const titles = {
    population: "Compare two dated observations with the same card, variety and grade.",
    cost: "Add the item price, fees, shipping, tax and extras to find the total cost.",
    archive: "Connect a catalog record with front and reverse images and its sources.",
  };

  return (
    <svg className={visualStyles.diagram} viewBox="0 0 480 300" width="480" height="300" role="img" aria-labelledby={`tool-preview-${kind}`}>
      <title id={`tool-preview-${kind}`}>{titles[kind]}</title>
      {kind === "population" && (
        <g>
          <rect x="28" y="32" width="182" height="184" rx="10" fill="#fffaf0" stroke="#acbba4" />
          <rect x="270" y="32" width="182" height="184" rx="10" fill="#fffaf0" stroke="#acbba4" />
          <text x="119" y="69" textAnchor="middle">Date A</text>
          <text x="361" y="69" textAnchor="middle">Date B</text>
          <path d="M48 86h142M290 86h142" stroke="#c4cdb9" />
          <text x="119" y="125" textAnchor="middle">Total</text>
          <text x="361" y="125" textAnchor="middle">Total</text>
          <path d="M72 143h94M314 143h94" stroke="#c4cdb9" strokeWidth="5" strokeLinecap="round" />
          <text x="119" y="180" textAnchor="middle">Grade</text>
          <text x="361" y="180" textAnchor="middle">Grade</text>
          <path d="M72 198h94M314 198h94" stroke="#c4cdb9" strokeWidth="5" strokeLinecap="round" />
          <path d="M224 124h32m-10-10 10 10-10 10" fill="none" stroke="#254c3a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <text x="240" y="266" textAnchor="middle" className={visualStyles.diagramNote}>Match card · variety · grade</text>
        </g>
      )}
      {kind === "cost" && (
        <g>
          <rect x="28" y="28" width="424" height="48" rx="7" fill="#fffaf0" stroke="#acbba4" />
          <rect x="28" y="88" width="424" height="48" rx="7" fill="#fffaf0" stroke="#acbba4" />
          <rect x="28" y="148" width="424" height="48" rx="7" fill="#fffaf0" stroke="#acbba4" />
          <text x="240" y="60" textAnchor="middle">Item price</text>
          <text x="240" y="120" textAnchor="middle">+ Fees and shipping</text>
          <text x="240" y="180" textAnchor="middle">+ Tax and extras</text>
          <path d="M44 210h392" stroke="#859a77" strokeWidth="2" />
          <rect x="28" y="224" width="424" height="48" rx="7" fill="#254c3a" />
          <text x="240" y="256" textAnchor="middle" className={visualStyles.diagramLight}>Total purchase cost</text>
        </g>
      )}
      {kind === "archive" && (
        <g>
          <rect x="28" y="30" width="120" height="145" rx="9" fill="#fffaf0" stroke="#acbba4" />
          <rect x="180" y="30" width="120" height="145" rx="9" fill="#fffaf0" stroke="#acbba4" />
          <rect x="332" y="30" width="120" height="145" rx="9" fill="#fffaf0" stroke="#acbba4" />
          <rect x="52" y="51" width="72" height="103" rx="5" fill="#e2e8d6" stroke="#859a77" />
          <circle cx="76" cy="78" r="10" fill="#a8b88e" />
          <path d="m62 132 22-30 13 16 17-24v48H62Z" fill="#859a77" />
          <rect x="204" y="51" width="72" height="103" rx="5" fill="#e2e8d6" stroke="#859a77" />
          <path d="M217 76h46m-46 17h46m-46 17h46m-46 17h29" stroke="#859a77" strokeWidth="4" strokeLinecap="round" />
          <path d="M358 52h47l21 21v80h-68Z" fill="#e2e8d6" stroke="#859a77" />
          <path d="M405 52v21h21M370 94h43m-43 16h43m-43 16h27" fill="none" stroke="#859a77" strokeWidth="3" strokeLinejoin="round" />
          <text x="88" y="208" textAnchor="middle">Front</text>
          <text x="240" y="208" textAnchor="middle">Reverse</text>
          <text x="392" y="208" textAnchor="middle">Source</text>
          <path d="M88 224v15h304v-15m-152-2v29" fill="none" stroke="#859a77" strokeWidth="2" />
          <text x="240" y="281" textAnchor="middle" className={visualStyles.diagramNote}>One documented record</text>
        </g>
      )}
    </svg>
  );
}

const tools = [
  {name:"Population report worksheet",url:"/tools/population",label:"READ THE CENSUS",description:"Compare two dated observations of the same card. Calculate grade shares and net changes, and export the evidence behind the numbers.",detail:"Your figures. Clear scope. No invented rarity score.",preview:"population",caption:"Original illustration: two observations with matching scope. No census figures are shown."},
  {name:"Total purchase cost",url:"/tools/buying-cost",label:"BEFORE YOU BID",description:"Account for buyer’s premium, shipping, tax and extra costs. Work backward from a budget to find the most you can pay for the item.",detail:"Explicit assumptions. A complete cost breakdown.",preview:"cost",caption:"Original illustration: the parts of a purchase budget. Enter your own amounts in the tool."},
  {name:"Archive data explorer",url:"/data",label:"FOLLOW THE RECORD",description:"See what the Pikachu archive documents, how its coverage is distributed, and which reverse images are paired or reference material.",detail:"Source-linked records and a complete CSV download.",preview:"archive",caption:"Original illustration: how a record connects to its images and sources. Image coverage varies by record."},
] satisfies {name:string;url:string;label:string;description:string;detail:string;preview:PreviewKind;caption:string}[];
export default function ToolsPage(){return <main id="content" className={`wrap ${styles.page}`}>
  <JsonLd data={breadcrumbJsonLd([{name:"Satoshi Finds",url:"/"},{name:"Collector tools",url:"/tools"}])}/>
  <JsonLd data={collectionPageJsonLd({name:"Satoshi Finds collector tools",url:"/tools",items:tools})}/>
  <nav className={styles.crumbs} aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span>Collector tools</span></nav>
  <header className={styles.intro}><p className={styles.eyebrow}>THE COLLECTOR’S WORKBENCH</p><h1>Better questions.<br/>Better decisions.</h1><p>Useful calculations, visible assumptions, and records you can check. Bring your curiosity—and the actual figures.</p>
    <p><Link href="/blog/psa-vs-cgc-vs-tag-grading-pokemon-cards#estimate-your-grading-fees">Estimate card grading fees</Link> for PSA, TAG, CGC and Beckett using your card value, quantity and timing.</p>
    <p>Comparing Pokémon 30th Celebration boxes? <Link href="/gifts#price-per-pack">Calculate the price per booster pack</Link> for two offers using their checkout totals.</p>
  </header>
  <div className={visualStyles.grid}>
    {tools.map((tool) => (
      <article className={visualStyles.card} key={tool.url}>
        <figure className={visualStyles.preview}>
          <Link className={visualStyles.previewLink} href={tool.url} aria-label={`Open ${tool.name.toLowerCase()}`}>
            <ToolPreview kind={tool.preview} />
          </Link>
          <figcaption>{tool.caption}</figcaption>
        </figure>
        <div className={visualStyles.copy}>
          <p className={styles.eyebrow}>{tool.label}</p>
          <h2><Link href={tool.url}>{tool.name}</Link></h2>
          <p>{tool.description}</p>
          <small>{tool.detail}</small>
          <Link className={visualStyles.cardLink} href={tool.url}>Open {tool.name.toLowerCase()} <Arrow /></Link>
        </div>
      </article>
    ))}
  </div>
  <section className={styles.section}><h2>Start with the object.</h2><p>A calculation only becomes useful when the card, variety, grade, date, and price basis match. Use the archive to identify what you are comparing, then keep a source for each figure.</p><div className={styles.actions}><Link className="button primary" href="/pikachu">Explore the Pikachu archive</Link><Link className="button outline" href="/buying-guides">Find a buying guide</Link><Link className="button outline" href="/checklists">Browse set checklists</Link></div></section>
  <aside className={styles.note}><h2>Free to use, with the method in view.</h2><p>The worksheets run in your browser. Calculations do not require an account or an email address. They do not fetch live market prices or authenticate a card.</p></aside>
</main>}
