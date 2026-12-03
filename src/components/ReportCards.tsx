import Link from "next/link";
import Image from "next/image";
import type { ReportMeta } from "../lib/reports";
import { Arrow } from "./Icons";
import ReportImageCredit from "./ReportImageCredit";
export default function ReportCards({ reports }: { reports: ReportMeta[] }) {
  return <div className="report-grid">{reports.map((report, index) => <article className="report-card" key={report.slug}><Link href={report.href || `/stories/${report.slug}`} className={`report-art report-art-${index % 3}`} aria-label={`Read ${report.title}`}>{report.image ? <Image src={report.image} alt={report.imageAlt || report.title} width={900} height={600} sizes="(max-width: 800px) 100vw, 400px" /> : <><span className="report-art-label">SATOSHI FINDS / FIELD NOTES</span><strong>{report.kind === "Research guide" ? "LOOK\nCLOSER." : "FOLLOW\nTHE TRAIL."}</strong><span className="report-art-corner"><Arrow diagonal /></span></>}</Link><ReportImageCredit credit={report.imageCredit} /><div className="report-meta"><span>{report.category}</span><span>{report.minutes} min read</span></div><h3><Link href={report.href || `/stories/${report.slug}`}>{report.title}</Link></h3><p>{report.excerpt}</p><Link className="text-link" href={report.href || `/stories/${report.slug}`}>Read the story <Arrow /></Link></article>)}</div>;
}
