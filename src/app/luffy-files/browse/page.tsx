import Link from "next/link";
import Image from "next/image";
import { dateLabel, distinct, matchingRecords, records, recordUrl } from "../../../lib/luffy";
import { pageMetadata } from "../../../lib/page-metadata";
import styles from "../../../components/luffy/Luffy.module.css";

type Params = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || "";
const perPage = 30;
export async function generateMetadata({searchParams}:{searchParams:Promise<Params>}) {
  const params = await searchParams;
  return pageMetadata({title:"Luffy Card Catalog",description:"Search the source-linked Luffy checklist by printed card number, game, language, promo or illustration. Compare the records and inspect the images.",path:"/luffy-files/browse",...(Object.keys(params).length ? {robots:{index:false,follow:true}} : {})});
}

export default async function BrowseLuffy({searchParams}:{searchParams:Promise<Params>}) {
  const params = await searchParams, archive = records();
  const q = first(params.q).trim().slice(0,160), era = first(params.era), lang = first(params.lang), series = first(params.series), promo = first(params.promo) === "1";
  const found = matchingRecords(q,era,lang,promo,series);
  const totalPages = Math.max(1,Math.ceil(found.length/perPage));
  const page = Math.min(totalPages, Math.max(1, Math.floor(Number(first(params.page))) || 1));
  const start = (page-1)*perPage, visible = found.slice(start,start+perPage);
  function nextPage(number: number) {
    const p = new URLSearchParams();
    if(series) p.set("series",series); if(q) p.set("q",q); if(era) p.set("era",era); if(lang) p.set("lang",lang); if(promo)p.set("promo","1");
    if(number>1)p.set("page",String(number));
    return "/luffy-files/browse"+(p.size ? "?"+p.toString() : "");
  }
  return <main id="content" className={styles.page}><div className={styles.inner}>
    <header className={styles.catalogHeader}><Link href="/luffy-files" className={styles.back}>← The Luffy Files</Link><h1>Search the card catalog</h1><p>Look up a number such as C01, P-001 or OP05-119. You can also search the printed name, product, event, or an archive ID.</p></header>
    <form className={styles.form} action="/luffy-files/browse" method="get" role="search" aria-label="Luffy card catalog">
      <label>Card or keyword<input type="search" name="q" maxLength={160} defaultValue={q} placeholder="Card number, set, or event"/></label>
      <label>Collection<select name="era" defaultValue={era}><option value="">All collections</option>{distinct(archive.map(r=>r.era)).map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Series<select name="series" defaultValue={series}><option value="">All series</option>{distinct(archive.map(r=>r.series)).map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Language<select name="lang" defaultValue={lang}><option value="">All languages</option>{distinct(archive.map(r=>r.language)).map(x=><option key={x}>{x}</option>)}</select></label>
      <button type="submit">Find cards</button>
      <label className={styles.check}><input type="checkbox" name="promo" value="1" defaultChecked={promo}/> Promo and event records only</label>
    </form>
    <div className={styles.resultHead}><p><strong>{found.length.toLocaleString("en-US")} {found.length === 1 ? "record" : "records"}</strong>{found.length>0 && <> · Showing {start+1}–{start+visible.length}</>}</p>{(q||era||lang||promo||series) && <Link href="/luffy-files/browse">Clear filters</Link>}</div>
    {visible.length ? <ol className={styles.results} start={start+1}>{visible.map(item=><li key={item.id}>
      <div className={styles.resultMeta}>{item.localScan && <Link href={recordUrl(item)} aria-label={"Inspect " + item.number}><Image src={item.localScan} width={70} height={84} sizes="70px" alt={item.name + " · archived front"}/></Link>}<strong>{item.number}</strong><span>{item.language} · {dateLabel(item)}</span></div><div><h2><Link href={recordUrl(item)}>{item.name}</Link></h2><p>{item.series} · {item.set}</p><p>{[item.kind,item.variant].filter(Boolean).join(" · ")}</p></div>
      <div className={styles.resultActions}><Link href={recordUrl(item)}>Open card file</Link>{(item.localScan || item.scan) && <a href={item.localScan||item.scan} target="_blank" rel="noopener noreferrer">View image ↗</a>}</div>
    </li>)}</ol> : <p className={styles.empty}>No documented record matches this search. Try the printed number alone, or clear a filter to search more collections.</p>}
    {totalPages>1 && <nav className={styles.pager} aria-label="Catalog pages">{page>1 && <Link href={nextPage(page-1)}>← Previous</Link>}<span>Page {page} of {totalPages}</span>{page<totalPages && <Link href={nextPage(page+1)}>Next →</Link>}</nav>}
  </div></main>;
}
