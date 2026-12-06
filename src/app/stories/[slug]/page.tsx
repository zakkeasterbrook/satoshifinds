import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {getProject} from "../../../lib/projects";
import { permanentRedirect, notFound } from "next/navigation";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getReports, getReport, displayDate } from "../../../lib/reports";
import AdSlot from "../../../components/AdSlot";
import EmailSignup from "../../../components/EmailSignup";
import JsonLd from "../../../components/JsonLd";
import { articleJsonLd, breadcrumbJsonLd } from "../../../lib/structured-data";
import { pageMetadata } from "../../../lib/page-metadata";
import StoryMedia from "../../../components/StoryMedia";
import ReportImageCredit from "../../../components/ReportImageCredit";
import { Arrow } from "../../../components/Icons";
import { StorefrontBanner } from "../../../components/StorefrontLink";
export function generateStaticParams() { return getReports().map((report) => ({ slug: report.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> { const report = getReport((await params).slug); return report ? pageMetadata({ title: report.title, description: report.excerpt, path: `/stories/${report.slug}`, type: "article", publishedTime: report.date, image: "route", maxDocumentTitle: 60 }) : pageMetadata({ title: "Report not found" }); }
export default async function ReportPage({ params }: { params: Promise<{ slug: string }> }) {
  const {slug}=await params; if(getProject(slug)) permanentRedirect(`/research/${slug}`); const report = getReport(slug); if (!report) notFound();
  return <main id="content"><JsonLd data={articleJsonLd({headline:report.title,description:report.excerpt,datePublished:report.date,image:report.image,url:`/stories/${report.slug}`})}/><JsonLd data={breadcrumbJsonLd([{name:"Satoshi Finds",url:"/"},{name:"Stories",url:"/stories"},{name:report.title,url:`/stories/${report.slug}`}])}/><article className="article-shell"><Link className="breadcrumb" href="/stories">← All stories</Link><header className="article-header"><p className="kicker">{report.category.toUpperCase()} / {report.kind.toUpperCase()}</p><h1>{report.title}</h1><p className="article-deck">{report.excerpt}</p><div className="article-byline"><span className="x-avatar" aria-hidden="true">S</span><span>By <b>Satoshi</b><small>{displayDate(report.date)} · {report.minutes} min read</small></span></div>{report.image && <Image className="article-cover" src={report.image} alt={report.imageAlt || report.title} width={1200} height={800} priority sizes="(max-width: 800px) 100vw, 760px" />}<ReportImageCredit credit={report.imageCredit} /></header>{report.affiliate && <p className="affiliate-note">This report contains affiliate links. Satoshi Finds may earn a commission when you buy through them. <Link href="/affiliate-disclosure">Affiliate disclosure</Link>.</p>}<div className="article-body"><Markdown remarkPlugins={[remarkGfm]} components={{ a: ({ href, children }) => <a href={href} {...(href?.startsWith("http") ? { target: "_blank", rel: report.affiliate ? "noopener noreferrer sponsored" : "noopener noreferrer" } : {})}>{children}</a>, table: ({ children }) => <div className="table-scroll"><table>{children}</table></div> }}>{report.content}</Markdown></div><StorefrontBanner slug={`stories-${report.slug}`} /><AdSlot /><StoryMedia report={report} />{report.pdf && <a className="button primary" href={report.pdf} target="_blank" rel="noopener noreferrer">Download the report <Arrow diagonal /></a>}<footer className="article-end"><p>Have a source, a correction, or another piece of the story?</p><Link className="text-link" href="/about#contribute">Add to the research <Arrow /></Link></footer></article><section className="article-support wrap"><div><p className="kicker">RESEARCH WORTH PRESERVING</p><h2>Help keep it going.</h2><p>Your support helps make room for the next detailed report.</p></div><Link className="button primary" href="/support">Support with BTC or SOL <Arrow /></Link></section><EmailSignup heading="Get the next report" /></main>;
}
