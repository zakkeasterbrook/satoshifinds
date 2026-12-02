import Link from "next/link";
import Image from "next/image";
import { Arrow } from "./Icons";
import ReportCards from "./ReportCards";
import { site } from "../lib/site";
import { reportsForCategory, type CollectionCategory } from "../lib/categories";
import styles from "./CollectionHub.module.css";
export type ArchiveFeature = { href: string; title: string; label: string; description: string; meta: string; image: string; alt: string; width: number; height: number };
export default function CollectionHub({ category, name, subtitle, description, upcoming, features = [] }: { category: CollectionCategory; name: string; subtitle: string; description: string; upcoming: string; features?: ArchiveFeature[] }) {
  const reports = reportsForCategory(category);
  return <main id="content" className={styles.hub}>
    <section className="page-intro wrap"><Link className="breadcrumb" href="/">← Satoshi Finds</Link><p className="kicker">{name.toUpperCase()} / THE RESEARCH COLLECTIONS</p><h1>{name}.<br /><em>{subtitle}</em></h1><p className="hero-deck">{description}</p><div className="actions">{features.length > 0 ? <a className="button primary" href="#archives">Explore the archives <Arrow /></a> : reports.length > 0 ? <a className="button primary" href="#reports">Explore the reports <Arrow /></a> : <a className="button primary" href={site.x} target="_blank" rel="noopener noreferrer">Follow the next find <Arrow diagonal /></a>}<Link className="text-link" href="/collections">All research <Arrow /></Link></div></section>
    {features.length > 0 && <section id="archives" className={`section wrap ${styles.archives}`}><div className="section-head"><div><p className="kicker">CHOOSE A COLLECTION</p><h2>A different way into the story.</h2></div></div><div className={styles.grid}>{features.map(feature => <Link href={feature.href} key={feature.href} className={styles.card}><div className={styles.image}><Image src={feature.image} width={feature.width} height={feature.height} alt={feature.alt} sizes="(max-width: 580px) 100vw, (max-width: 950px) 45vw, 30vw" /></div><div className={styles.copy}><span className="kicker">{feature.label}</span><h3>{feature.title}</h3><p>{feature.description}</p><span className={styles.meta}>{feature.meta}</span><span className="text-link">Open the collection <Arrow /></span></div></Link>)}</div></section>}
    {reports.length > 0 ? <section id="reports" className="section wrap"><div className="section-head"><div><p className="kicker">FROM THE RESEARCH DESK</p><h2>Stories &amp; documented finds.</h2></div></div><ReportCards reports={reports} /></section> : <section className={`wrap ${styles.coming}`}><div><span className={styles.badge}>COMING SOON</span><h2>The next chapter<br /><em>has a place.</em></h2><p>{upcoming}</p><a className="text-link" href={site.x} target="_blank" rel="noopener noreferrer">Follow @satoshifinds for updates <Arrow diagonal /></a></div><span className={styles.seal} aria-hidden="true">s.</span></section>}
    <section className={`wrap ${styles.contribute}`}><div><p className="kicker">HAVE A PIECE OF THE STORY?</p><h2>A source worth sharing.</h2><p>Original packaging, an unusual specimen, a clearer scan, or a detail that deserves another look. Help the record grow.</p></div><Link className="button outline" href="/about#contribute">Contribute to the research <Arrow /></Link></section>
  </main>;
}
