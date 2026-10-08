"use client";
import Script from "next/script";
import { useCallback, useEffect, useRef, useState } from "react";
import { Arrow, XIcon } from "./Icons";
import { site } from "../lib/site";

type XWidgets = { widgets: { load: (element?: HTMLElement) => void } };
declare global { interface Window { twttr?: XWidgets } }

// Optional: paste REAL public post IDs into this array to feature selected posts
// in addition to the profile timeline. Never copy an example ID into production.
const FEATURED_POST_IDS: string[] = [];

export default function XFeed() {
  const container = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const load = useCallback(() => { if (container.current) window.twttr?.widgets.load(container.current); }, []);
  useEffect(() => {
    const node = container.current;
    if (!node) return;
    const observer = new MutationObserver(() => { if (node.querySelector("iframe")) setStatus("ready"); });
    observer.observe(node, { childList: true, subtree: true });
    load();
    const timer = window.setTimeout(() => setStatus((current) => current === "ready" ? current : "unavailable"), 12000);
    return () => { observer.disconnect(); window.clearTimeout(timer); };
  }, [load]);
  return <div className="x-feed-panel"><div className="x-feed-heading"><span className="x-avatar">s.</span><span><strong>Satoshi Finds</strong><small>@satoshifinds</small></span><XIcon /></div><div className="x-feed-body" ref={container}><a className="twitter-timeline" data-height="520" data-theme="light" data-dnt="true" data-chrome="noheader nofooter noborders" href={site.x}>Posts by @satoshifinds</a>{FEATURED_POST_IDS.map((id) => <blockquote className="twitter-tweet" data-dnt="true" key={id}><a href={`${site.x}/status/${id}`}>Read this post on X</a></blockquote>)}</div>{status !== "ready" && <div className="x-fallback" role="status"><span className="x-fallback-mark"><XIcon /></span><h3>{status === "loading" ? "The conversation continues here." : "Catch the latest on X."}</h3><p>{status === "loading" ? "Loading the public feed: new finds, research updates, and conversations with collectors." : "X’s embedded feed is unavailable in this browser. You can still read the latest posts directly on the profile."}</p><a className="button primary" href={site.x} target="_blank" rel="noopener noreferrer">Open @satoshifinds <Arrow diagonal /></a></div>}<div className="x-feed-foot"><span>Posts served by X</span><a href={site.x} target="_blank" rel="noopener noreferrer">View the full profile <Arrow diagonal /></a></div><Script id="x-widgets" src="https://platform.twitter.com/widgets.js" strategy="afterInteractive" onReady={load} onError={() => setStatus("unavailable")} /></div>;
}
