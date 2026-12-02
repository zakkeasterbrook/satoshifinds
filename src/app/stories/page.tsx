import type { Metadata } from "next";
import Journal from "../../components/Journal";
import { reportMetas } from "../../lib/reports";
import { pageMetadata } from "../../lib/page-metadata";
export const metadata: Metadata = pageMetadata({ title: "Stories & Reports", description: "Detailed reports, field notes, and independent research across collectibles and rare finds.", path: "/stories" });
export default function JournalPage() { return <main id="content"><section className="page-intro wrap"><p className="kicker">REPORTS / FIELD NOTES / DISCOVERIES</p><h1>Follow the<br /><em>curiosity.</em></h1><p className="hero-deck">Long reads, small details, and the research behind the finds. There’s room here for any collectible with a story worth investigating.</p></section><section className="wrap journal-section"><Journal reports={reportMetas()} /></section></main>; }
