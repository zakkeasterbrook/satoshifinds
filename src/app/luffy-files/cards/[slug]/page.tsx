import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PrintingPreview from "../../../../components/luffy/PrintingPreview";
import CopyCitation from "../../../../components/CopyCitation";
import RecordBuyBox from "../../../../components/RecordBuyBox";
import JsonLd from "../../../../components/JsonLd";
import { dateLabel, distinct, fileName, files, recordUrl, type LuffyFile, type LuffyRecord, researchDate } from "../../../../lib/luffy";
import { isThinLuffyFile } from "../../../../lib/luffy-thin.mjs";
import { pageMetadata } from "../../../../lib/page-metadata";
import { organizationId, breadcrumbJsonLd } from "../../../../lib/structured-data";
import { siteOrigin } from "../../../../lib/site";
import { xShareIntent } from "../../../../lib/x-share";
import styles from "../../../../components/luffy/Luffy.module.css";

type Props = {params:Promise<{slug:string}>};
export const dynamic = "force-static";
export const dynamicParams = true;
export const revalidate = 86400;
// Longer-tail card files are rendered and cached on their first request.
export function generateStaticParams() {
  const all = files();
  const featured = new Set([...all.keys()].slice(0,4));
  for (const slug of ["bandai-p-001","bandai-op05-119","bandai-st01-001"]) if(all.has(slug)) featured.add(slug);
  return [...featured].map(slug=>({slug}));
}
function description(file:LuffyFile) {
  const r = file.records[0], languages = distinct(file.records.map(x=>x.language));
  return file.records.length>1
    ? `Compare ${file.records.length} catalog records for ${fileName(file)} ${r.number}, including ${languages.join(", ")}. Inspect product names, image variations and sources.`
    : `${fileName(file)} · ${r.number}. ${r.series}, ${r.set}. ${r.language} identification, images and source evidence in The Luffy Files.`;
}
export async function generateMetadata({params}:Props) {
  const {slug}=await params, file=files().get(slug); if(!file)return {};
  const r=file.records[0], raw=description(file);
  const desc=raw.length<=155?raw:raw.slice(0,152).replace(/\s+\S*$/,"")+"…";
  const title = fileName(file).includes(r.number) ? fileName(file) : `${r.number} · ${fileName(file)}`;
  return pageMetadata({title,description:desc,path:"/luffy-files/cards/"+slug,type:"article",maxDocumentTitle:60,...(isThinLuffyFile(file)?{robots:{index:false,follow:true}}:{})});
}
function Source({url,label}:{url:string;label:string}) {
  return <a href={url} target={url.startsWith("https://")?"_blank":undefined} rel={url.startsWith("https://")?"noopener noreferrer":undefined}>{label} ↗</a>;
}
function Record({r}:{r:LuffyRecord}) {
  const shareTitle = [r.number !== "Number unlisted" ? r.number : null, r.language, r.set, r.variant, r.name].filter(Boolean).join(" · ");
  const shareUrl = xShareIntent(shareTitle, new URL(recordUrl(r), siteOrigin()).href);
  const imageLabel = r.scan?.includes("tcgplayer") ? "Open TCGplayer catalog image" : r.era === "Modern Card Game" ? "Open publisher card image" : "Open source image";
  return <section className={styles.record} id={r.id}><p className={styles.label}>{r.language} · {r.kind}</p><h3>{r.set}</h3>
    <dl><div><dt>Printed number</dt><dd>{r.number}</dd></div><div><dt>Card name</dt><dd>{r.name}</dd></div><div><dt>Release or date evidence</dt><dd>{dateLabel(r)}</dd></div>
    {r.variant && <div><dt>Catalog version</dt><dd>{r.variant}</dd></div>}{r.artist && <div><dt>Illustrator</dt><dd>{r.artist}</dd></div>}{r.stats && <div><dt>Printed game details</dt><dd>{r.stats}</dd></div>}</dl>
    {[...new Set([r.note,r.detail,r.evidence].filter(Boolean))].map(p=><p key={p}>{p}</p>)}
    {r.localScan && <figure><a href={r.localScan} target="_blank" rel="noopener noreferrer"><Image src={r.localScan} width={300} height={400} sizes="200px" alt={r.number+" · "+r.name+" · front image"}/></a><figcaption>Archived front image · specimen and credit in the source record.</figcaption></figure>}
    {!r.scan && !r.localScan && <p>Image still sought for this entry. The linked checklist documents the card.</p>}
    <div className={styles.actions}>{(r.scan||r.localScan) && <Source url={(r.localScan||r.scan)!} label={r.localScan?"Full-size front":imageLabel}/>}
      {r.localScan && r.scan && r.localScan !== r.scan && <Source url={r.scan} label="Additional source image"/>}
      {(r.localBack||r.back) && <Source url={(r.localBack||r.back)!} label="Open reverse"/>}<Source url={r.source} label="Source record"/>
      {distinct(r.sources||[]).filter(x=>x!==r.source&&x!==r.scan).map(url=><Source key={url} url={url} label={url.startsWith("/")?"Archive evidence":new URL(url).hostname.replace(/^www\./,"")}/>)}
      <a href={"#"+r.id} aria-label={"Permalink for "+r.id}>Link to this record</a>
      <a href={shareUrl} target="_blank" rel="noopener noreferrer nofollow">Share this printing on X</a></div>
  </section>;
}
export default async function CardFile({params}:Props) {
  const {slug}=await params,file=files().get(slug); if(!file)notFound();
  const items=file.records,r=items[0],title=fileName(file),url="/luffy-files/cards/"+slug,origin=siteOrigin();
  const sorted=[...items].sort((a,b)=>Number(b.language==="Japanese")-Number(a.language==="Japanese")||a.language.localeCompare(b.language)||(a.year??9999)-(b.year??9999)||a.id.localeCompare(b.id,"en",{numeric:true}));
  const languages=distinct(items.map(x=>x.language));
  const citation = `Satoshi Finds. “${title},” ${r.series}, ${r.number}. The Luffy Files, reviewed December 4, 2026. ${origin}${url}`;
  const compare = /[0-9]/.test(r.number) && r.number.length >= 3 && /^[A-Za-z0-9-]+$/.test(r.number);
  const query = `"One Piece" Luffy "${r.number}"${r.era==="Modern Card Game"?"":" "+r.language} -proxy -custom`;
  return <main id="content" className={styles.page}><div className={styles.inner}>
    <JsonLd data={breadcrumbJsonLd([{name:"The Luffy Files",url:"/luffy-files"},{name:r.number+" · "+title,url}])}/>
    <JsonLd data={{"@context":"https://schema.org","@type":"CollectionPage",name:title+" · "+r.number,url:origin+url,description:description(file),publisher:{"@id":organizationId()},dateModified:researchDate,citation:distinct(items.map(x=>new URL(x.source,origin).href)),isPartOf:{"@type":"CollectionPage",url:origin+"/luffy-files",name:"The Luffy Files"}}}/>
    <header className={styles.catalogHeader}><Link className={styles.back} href="/luffy-files">← The Luffy Files</Link><p className={styles.label} style={{marginTop:18}}>{r.series} · {r.number}</p><h1>{title}</h1><p>{items.length} documented {items.length===1?"record":"records"} · {languages.join(" · ")}</p></header>
    {r.era==="Modern Card Game" && <PrintingPreview number={r.number}/>}
    {items.length>1 && <nav className={styles.fileNav} aria-label="Jump to a printing"><details><summary>Choose a language or printing ({items.length})</summary><ul>{sorted.map(x=><li key={x.id}><a href={"#"+x.id}>{[x.language,x.set,x.variant].filter(Boolean).join(" · ")}</a></li>)}</ul></details></nav>}
    {sorted.map(x=><Record key={x.id} r={x}/>)}
    <div className={styles.record}><h2>Cite this file</h2><p>{citation}</p><CopyCitation text={citation}/></div>
    {compare && <div className={styles.record}><h3>Compare other copies of {r.number}</h3><p>Check the language, artwork, event markings and condition on each listing.</p><RecordBuyBox query={query} slug={`luffy-${slug}`} position="record" /></div>}
    <footer className={styles.seeAlso}><Link href={"/luffy-files/browse?q="+encodeURIComponent(r.number)}>Search this number across the catalog →</Link><p>To cite a printing, use its record link with the product and language. <Link href="/about#contribute">Submit a correction or another issue.</Link></p></footer>
  </div></main>;
}
