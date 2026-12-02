"use client";
import { useEffect, useState } from "react";
import styles from "./PostShare.module.css";

// Tiny client island: copy link + native share sheet (mobile). No third-party scripts.
export default function ShareActions({ url, title }: { url: string; title: string }) {
  const [status, setStatus] = useState("");
  const [canShare, setCanShare] = useState(false);
  useEffect(() => { setCanShare(typeof navigator.share === "function"); }, []);
  async function copy() {
    try { await navigator.clipboard.writeText(url); setStatus("Link copied."); }
    catch { window.prompt("Copy this link", url); }
  }
  async function share() {
    try { await navigator.share({ title, url }); }
    catch (error) { if (!(error instanceof DOMException && error.name === "AbortError")) await copy(); }
  }
  return (
    <>
      <button type="button" className={styles.btn} onClick={copy}>Copy link</button>
      {canShare && <button type="button" className={styles.btn} onClick={share}>Share…</button>}
      <span className={styles.status} role="status" aria-live="polite">{status}</span>
    </>
  );
}
