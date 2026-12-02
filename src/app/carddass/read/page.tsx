import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import AdSlot from "../../../components/AdSlot";
import BookReader from "../../../components/BookReader";
import { pageMetadata } from "../../../lib/page-metadata";
export const metadata: Metadata = pageMetadata({ title: "Read Before the Booster", description: "Read and search all 237 pages of Before the Booster by Satoshi.", path: "/carddass/read", robots: { index: false, follow: true } });
export default function ReadPage() { return <main id="content" className="wrap reader-page"><Link className="breadcrumb" href="/carddass">← Pocket Monsters Carddass</Link><div className="section-head"><div><p className="kicker">THE COMPLETE ILLUSTRATED REFERENCE</p><h1>Before the Booster.</h1></div><a className="button outline" href="/before-the-booster/Before_the_Booster_satoshi.pdf" download>Download the book ↓</a></div><Suspense fallback={<p>Opening the book…</p>}><BookReader /></Suspense><AdSlot /></main>; }
