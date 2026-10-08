"use client";
import { useRef, useState } from "react";
import styles from "./SharePage.module.css";

export default function SharePage({title, path, compact = false}: {title?: string; path?: string; compact?: boolean}) {
  const [status,setStatus] = useState("");
  const [fallback,setFallback] = useState("");
  const field = useRef<HTMLInputElement>(null);
  function details() {
    const url = new URL(path || `${window.location.pathname}${window.location.search}`, window.location.origin);
    return {title: title || document.title, url: url.href};
  }
  async function copy() {
    const {url}=details();
    try { await navigator.clipboard.writeText(url); setFallback(""); setStatus("Link copied."); }
    catch { setFallback(url); setStatus("Select and copy the link below."); }
  }
  async function share() {
    const item=details();
    if(!navigator.share) { await copy(); return; }
    try { await navigator.share(item); setStatus("Share menu opened."); }
    catch(error) { if(!(error instanceof DOMException && error.name === "AbortError")) await copy(); }
  }
  function shareX() {
    const item=details();const intent=new URL("https://x.com/intent/post");
    intent.searchParams.set("text",`${item.title.replace(/\s*\|\s*Satoshi Finds$/,"")}\n\nvia @satoshifinds`);
    intent.searchParams.set("url",item.url);
    window.open(intent.href,"_blank","noopener,noreferrer");
  }
  return <aside className={`${styles.share} ${compact ? styles.compact : ""}`} aria-label="Share this page">
    {!compact && <div className={styles.heading}><span>PASS THE STORY ON</span><p>A find worth sharing.</p></div>}
    <div className={styles.actions}>
      <button type="button" onClick={copy}>Copy link <span aria-hidden="true">↗</span></button>
      <button type="button" onClick={share}>Share…</button>
      <button type="button" onClick={shareX}>Share on X</button>
    </div>
    <p className={styles.status} role="status" aria-live="polite">{status}</p>
    {fallback && <label className={styles.fallback}>Page link<input ref={field} readOnly value={fallback} onFocus={event=>event.currentTarget.select()} onClick={()=>field.current?.select()}/></label>}
  </aside>;
}
