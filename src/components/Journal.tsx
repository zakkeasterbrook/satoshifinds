"use client";
import { useMemo, useState } from "react";
import type { ReportMeta } from "../lib/reports";
import ReportCards from "./ReportCards";
export default function Journal({ reports }: { reports: ReportMeta[] }) {
  const [topic, setTopic] = useState("All topics");
  const [query, setQuery] = useState("");
  const topics = ["All topics", ...new Set(reports.flatMap((report) => report.topics))];
  const filtered = useMemo(() => reports.filter((report) => (topic === "All topics" || report.topics.includes(topic)) && [report.title, report.excerpt, report.category, report.searchText || "", ...report.topics].join(" ").toLowerCase().includes(query.trim().toLowerCase())), [reports, topic, query]);
  return <><div className="journal-filters"><div className="topic-tabs" role="group" aria-label="Filter stories by topic">{topics.map((value) => <button key={value} aria-pressed={topic === value} className={topic === value ? "chosen" : ""} onClick={() => setTopic(value)}>{value}</button>)}</div><label><span className="sr-only">Search reports</span><input type="search" placeholder="Search the stories…" value={query} onChange={(event) => setQuery(event.target.value)} /></label></div><p className="result-count" role="status">{filtered.length} {filtered.length === 1 ? "story" : "stories"}</p>{filtered.length ? <ReportCards reports={filtered} /> : <div className="empty-panel"><h2>No stories match that search.</h2><p>Try another phrase or explore all topics.</p><button className="button primary" onClick={() => { setTopic("All topics"); setQuery(""); }}>Show all stories</button></div>}</>;
}
