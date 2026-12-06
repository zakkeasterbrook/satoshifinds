"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CATEGORIES, GRADERS, LOW_POP, PHOTO_KINDS, labelFor } from "../lib/submit-core.mjs";
import styles from "../app/submit/submit.module.css";

type Photo = { pathname: string; kind: string; contentType: string; size: number };
type Submission = {
  id: string; status: "pending" | "approved" | "rejected"; createdAt: string; updatedAt: string;
  category: string; itemName: string; setOrYear: string; grader: string; grade: string; cert: string;
  showCertPublicly: boolean; lowPop: string; story: string; credit: string; email: string; photos: Photo[];
};
type Filter = "pending" | "approved" | "rejected" | "all";

const fileUrl = (pathname: string) => `/api/submit?op=file&path=${encodeURIComponent(pathname)}`;
const when = (iso: string) => new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/New_York" }) + " ET";

export default function ReviewQueue() {
  const [state, setState] = useState<"loading" | "locked" | "login" | "ready" | "error">("loading");
  const [items, setItems] = useState<Submission[]>([]);
  const [filter, setFilter] = useState<Filter>("pending");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    const response = await fetch("/api/submit?op=list", { cache: "no-store" }).catch(() => null);
    if (!response) { setState("error"); return; }
    if (response.status === 503) { setState("locked"); return; }
    if (response.status === 401) { setState("login"); return; }
    if (!response.ok) { setState("error"); return; }
    setItems((await response.json()).submissions || []);
    setState("ready");
  }, []);

  const login = useCallback(async (token: string) => {
    const response = await fetch("/api/submit?op=login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) });
    if (!response.ok) { setMessage(response.status === 503 ? "Review is locked." : "That token didn't match."); setState(response.status === 503 ? "locked" : "login"); return; }
    setMessage("");
    await load();
  }, [load]);

  useEffect(() => {
    const url = new URL(window.location.href);
    const token = url.searchParams.get("token");
    if (token) {
      // Exchange the token for an HttpOnly cookie and drop it from the address bar and history.
      url.searchParams.delete("token");
      window.history.replaceState(null, "", url.pathname + url.search);
      void login(token);
    } else void load();
  }, [load, login]);

  async function setStatus(id: string, status: Submission["status"]) {
    setMessage("");
    const response = await fetch("/api/submit?op=status", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status }) });
    if (!response.ok) { setMessage("Couldn't update that submission. Try again."); return; }
    const { submission } = await response.json();
    setItems((current) => current.map((item) => item.id === id ? submission : item));
    setMessage(`Marked “${submission.itemName}” as ${status}.`);
  }

  async function submitToken(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const token = String(new FormData(event.currentTarget).get("token") || "");
    if (token) await login(token);
  }

  if (state === "loading") return <p role="status">Loading…</p>;
  if (state === "locked") return <div className={styles.closed} role="status"><h2>Review is locked.</h2><p>The review queue turns on once submissions storage and a review token are configured for this deployment.</p></div>;
  if (state === "error") return <p role="alert">Couldn&apos;t load the queue. Reload to try again.</p>;
  if (state === "login") {
    return (
      <form className={styles.tokenForm} onSubmit={submitToken}>
        <label htmlFor="review-token">Review token</label>
        <input id="review-token" name="token" type="password" autoComplete="current-password" required />
        <button className="button primary" type="submit">Open the queue</button>
        {message ? <p className={styles.error} role="alert">{message}</p> : null}
      </form>
    );
  }

  const counts = { pending: 0, approved: 0, rejected: 0, all: items.length } as Record<Filter, number>;
  for (const item of items) counts[item.status]++;
  const shown = items.filter((item) => filter === "all" || item.status === filter);

  return (
    <div className={styles.queue}>
      <div className={styles.filters} role="group" aria-label="Show submissions">
        {(["pending", "approved", "rejected", "all"] as Filter[]).map((name) => (
          <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(name)}>{name[0].toUpperCase() + name.slice(1)} ({counts[name]})</button>
        ))}
        <button type="button" onClick={() => { void fetch("/api/submit?op=logout", { method: "POST" }).then(() => setState("login")); }}>Sign out</button>
      </div>
      <p className={styles.status} role="status" aria-live="polite">{message}</p>
      {shown.length === 0 ? <p>No {filter === "all" ? "" : filter} submissions.</p> : null}
      {shown.map((item) => (
        <article key={item.id} className={styles.card} aria-labelledby={`sub-${item.id}`}>
          <header>
            <p className={styles[`badge_${item.status}`]}>{item.status}</p>
            <h2 id={`sub-${item.id}`}>{item.itemName}</h2>
            <p className={styles.hint}>{labelFor(CATEGORIES, item.category)} · received {when(item.createdAt)}</p>
          </header>
          <ul className={styles.thumbs}>
            {item.photos.map((photo) => (
              <li key={photo.pathname}>
                <a href={fileUrl(photo.pathname)} target="_blank" rel="noopener noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={fileUrl(photo.pathname)} alt={`${labelFor(PHOTO_KINDS, photo.kind)} photo of ${item.itemName}`} loading="lazy" width={160} height={160} />
                </a>
                <small>{labelFor(PHOTO_KINDS, photo.kind)} · {(photo.size / 1024 / 1024).toFixed(1)} MB</small>
              </li>
            ))}
          </ul>
          <dl className={styles.details}>
            <dt>Category</dt><dd>{labelFor(CATEGORIES, item.category)}</dd>
            {item.setOrYear ? <><dt>Set or year</dt><dd>{item.setOrYear}</dd></> : null}
            <dt>Grade</dt><dd>{labelFor(GRADERS, item.grader)}{item.grade ? ` ${item.grade}` : ""}</dd>
            {item.cert ? <><dt>Cert #</dt><dd>{item.cert} <em>({item.showCertPublicly ? "OK to show publicly" : "private, do not publish"})</em></dd></> : null}
            <dt>Low pop</dt><dd>{labelFor(LOW_POP, item.lowPop)}</dd>
            <dt>Credit</dt><dd>{item.credit || "a Satoshi Finds reader"}</dd>
            <dt>Email</dt><dd>{item.email} <em>(follow-up only, never publish)</em></dd>
            {item.story ? <><dt>Story</dt><dd className={styles.story}>{item.story}</dd></> : null}
          </dl>
          <div className={styles.actions}>
            {item.status !== "approved" ? <button className="button primary" type="button" onClick={() => setStatus(item.id, "approved")}>Approve</button> : null}
            {item.status !== "rejected" ? <button className="button outline" type="button" onClick={() => setStatus(item.id, "rejected")}>Reject</button> : null}
            {item.status !== "pending" ? <button className="button outline" type="button" onClick={() => setStatus(item.id, "pending")}>Back to pending</button> : null}
          </div>
        </article>
      ))}
    </div>
  );
}
