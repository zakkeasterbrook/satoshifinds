"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ACCEPTED_INPUT_TYPES, CATEGORIES, GRADERS, LIMITS, LOW_POP, MAX_FILES, PHOTO_KINDS, checkInputFile,
  photoPathname, validateFields, validatePhotos,
} from "../lib/submit-core.mjs";
import { CONSENT_TEXT, PLATFORMS } from "../lib/submit-consent.mjs";
import styles from "../app/submit/submit.module.css";

type Picked = { key: string; file: File; kind: string; preview: string };
type Start = { id: string; token: string; folder: string; mode: "blob" | "local" };
const accept = [...ACCEPTED_INPUT_TYPES, ".heic", ".heif"].join(",");
const NO_PROMISES = "No promises: Satoshi reviews every submission and writes up the ones that stand out.";

export default function SubmitForm() {
  const [photos, setPhotos] = useState<Picked[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [closed, setClosed] = useState(false);
  const [ready, setReady] = useState(false);
  const [hasCert, setHasCert] = useState(false);
  const start = useRef<Promise<Start | null> | null>(null);
  const summary = useRef<HTMLDivElement>(null);

  useEffect(() => () => photos.forEach((p) => URL.revokeObjectURL(p.preview)), [photos]);

  useEffect(() => {
    void begin()?.finally(() => setReady(true));
    // begin is stable for the life of the page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function begin() {
    if (!start.current && !closed) {
      start.current = fetch("/api/submit?op=start", { headers: { Accept: "application/json" } })
        .then(async (response) => {
          if (response.status === 503) { setClosed(true); return null; }
          return response.ok ? (await response.json()) as Start : null;
        })
        .catch(() => null);
    }
    return start.current;
  }

  function addFiles(kind: string, list: FileList | null, single: boolean) {
    if (!list?.length) return;
    const fileErrors: string[] = [];
    setPhotos((current) => {
      let next = single ? current.filter((p) => p.kind !== kind) : [...current];
      for (const file of Array.from(list)) {
        const problem = checkInputFile(file);
        if (problem) { fileErrors.push(problem); continue; }
        if (next.length >= MAX_FILES) { fileErrors.push(`You can add up to ${MAX_FILES} photos.`); break; }
        next = [...next, { key: `${kind}-${file.name}-${file.size}-${Math.random()}`, file, kind, preview: URL.createObjectURL(file) }];
        if (single) break;
      }
      return next;
    });
    setErrors((e) => ({ ...e, photos: fileErrors.join(" ") }));
  }

  function remove(key: string) {
    setPhotos((current) => current.filter((p) => p.key !== key));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const formData = new FormData(event.currentTarget);
    const fields = Object.fromEntries(Array.from(formData.entries()).filter(([, v]) => typeof v === "string")) as Record<string, string>;
    const checked = validateFields(fields);
    const nextErrors: Record<string, string> = { ...checked.errors };
    const photoError = validatePhotos(photos.map((p) => ({ kind: p.kind, type: "image/jpeg", size: Math.min(p.file.size, 1) })));
    if (photoError) nextErrors.photos = photoError;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setStatus("");
      requestAnimationFrame(() => summary.current?.focus());
      return;
    }

    setPending(true);
    try {
      const session = await begin();
      if (!session) throw new Error(closed ? "Submissions open soon." : "We couldn't start your submission. Reload the page and try again.");
      const { preparePhoto } = await import("../lib/submit-client");
      const uploaded: Array<Record<string, unknown>> = [];
      for (const [index, photo] of photos.entries()) {
        setStatus(`Removing location data from photo ${index + 1} of ${photos.length}…`);
        const ready = await preparePhoto(photo.file);
        const pathname = photoPathname(session.folder, session.id, index, photo.kind, ready.type);
        const clientPayload = JSON.stringify({ token: session.token, type: ready.type, size: ready.blob.size, website: fields.website || "" });
        setStatus(`Uploading photo ${index + 1} of ${photos.length}…`);
        if (session.mode === "local") {
          const response = await fetch(`/api/submit?op=upload&pathname=${encodeURIComponent(pathname)}`, { method: "PUT", body: ready.blob, headers: { "x-client-payload": clientPayload, "content-type": ready.type } });
          const reply = await response.json();
          if (!response.ok) throw new Error(reply.message || "Upload failed.");
          uploaded.push({ pathname: reply.pathname, kind: photo.kind, ...ready.record });
        } else {
          const { uploadPresigned } = await import("@vercel/blob/client");
          const result = await uploadPresigned(pathname, ready.blob, {
            access: "private", handleUploadUrl: "/api/submit?op=upload", clientPayload, contentType: ready.type,
            onUploadProgress: ({ percentage }) => setStatus(`Uploading photo ${index + 1} of ${photos.length}… ${Math.round(percentage)}%`),
          });
          uploaded.push({ pathname: result.pathname, kind: photo.kind, ...ready.record });
        }
      }
      setStatus("Sending your details…");
      const response = await fetch("/api/submit?op=finalize", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ token: session.token, website: fields.website || "", fields: checked.data, photos: uploaded }),
      });
      const reply = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (reply.errors) setErrors(reply.errors);
        throw new Error(reply.message || "We couldn't save your submission. Please try again.");
      }
      setDone(true);
      setStatus("");
    } catch (error) {
      const message = (error as Error).message || "Something went wrong.";
      setStatus("");
      setErrors((e) => ({ ...e, form: message.startsWith("Failed to") ? "An upload failed. Check your connection and try again." : message }));
      requestAnimationFrame(() => summary.current?.focus());
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className={styles.success} role="status" tabIndex={-1}>
        <h2>Thanks, we have it.</h2>
        <p>Your photos are in a private review queue. Nothing is published until Satoshi reviews it. If we want to feature it, we&apos;ll email you first.</p>
        <p>{NO_PROMISES}</p>
        <Link className="button primary" href="/blog">Read the latest finds</Link>
      </div>
    );
  }

  if (!ready && !closed) {
    return <p className={styles.status} role="status">Loading the form…</p>;
  }

  if (closed) {
    return (
      <div className={styles.closed} role="status">
        <h2>Submissions open soon.</h2>
        <p>The upload form isn&apos;t switched on yet. Check back shortly, or follow <a href="https://x.com/satoshifinds">@satoshifinds</a> for the announcement.</p>
      </div>
    );
  }

  const errorList = Object.entries(errors).filter(([, message]) => message);
  const describe = (name: string, hint?: string) => [hint, errors[name] ? `${name}-error` : ""].filter(Boolean).join(" ") || undefined;
  const fieldError = (name: string) => errors[name] ? <p className={styles.error} id={`${name}-error`}>{errors[name]}</p> : null;

  return (
    <form className={styles.form} onSubmit={submit} onFocusCapture={() => { void begin(); }} noValidate>
      <div ref={summary} tabIndex={-1} className={errorList.length ? styles.summary : undefined} role={errorList.length ? "alert" : undefined}>
        {errorList.length ? (
          <>
            <p><strong>Please check {errorList.length === 1 ? "one thing" : `${errorList.length} things`}:</strong></p>
            <ul>{errorList.map(([name, message]) => <li key={name}>{name === "form" ? message : <a href={`#${name === "photos" ? "photo-front" : name}`}>{message}</a>}</li>)}</ul>
          </>
        ) : null}
      </div>

      <fieldset className={styles.group}>
        <legend>Photos</legend>
        <p className={styles.hint} id="photos-hint">JPEG, PNG, WebP or HEIC, up to 25 MB each and {MAX_FILES} photos in total. Full resolution is best. We remove location and camera data in your browser before anything uploads.</p>
        <div className={styles.photoGrid}>
          {PHOTO_KINDS.map((kind) => {
            const single = kind.id !== "closeup";
            const mine = photos.filter((p) => p.kind === kind.id);
            return (
              <div className={styles.photoSlot} key={kind.id}>
                <label htmlFor={`photo-${kind.id}`}>{kind.label}{kind.id === "front" ? "" : <span className={styles.optional}> (optional)</span>}</label>
                <input id={`photo-${kind.id}`} type="file" accept={accept} multiple={!single} aria-describedby={describe("photos", "photos-hint")} aria-invalid={Boolean(errors.photos) || undefined}
                  onChange={(e) => { addFiles(kind.id, e.currentTarget.files, single); e.currentTarget.value = ""; }} disabled={pending} />
                {mine.length ? (
                  <ul className={styles.picked}>
                    {mine.map((p) => (
                      <li key={p.key}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.preview} alt="" width={56} height={56} />
                        <span>{p.file.name}<small>{(p.file.size / 1024 / 1024).toFixed(1)} MB</small></span>
                        <button type="button" onClick={() => remove(p.key)} disabled={pending} aria-label={`Remove ${p.file.name}`}>Remove</button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            );
          })}
        </div>
        {fieldError("photos")}
      </fieldset>

      <fieldset className={styles.group}>
        <legend>About the item</legend>
        <div className={styles.field}>
          <label htmlFor="category">Category <span className={styles.req}>(required)</span></label>
          <select id="category" name="category" required defaultValue="" aria-invalid={Boolean(errors.category) || undefined} aria-describedby={describe("category")}>
            <option value="" disabled>Choose one</option>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
          {fieldError("category")}
        </div>
        <div className={styles.field}>
          <label htmlFor="itemName">Item name <span className={styles.req}>(required)</span></label>
          <input id="itemName" name="itemName" required maxLength={LIMITS.itemName} placeholder="e.g. 1999 Base Set Charizard, sealed Pokémon Red" aria-invalid={Boolean(errors.itemName) || undefined} aria-describedby={describe("itemName")} />
          {fieldError("itemName")}
        </div>
        <div className={styles.field}>
          <label htmlFor="setOrYear">Set, series or year</label>
          <input id="setOrYear" name="setOrYear" maxLength={LIMITS.setOrYear} aria-describedby={describe("setOrYear")} />
          {fieldError("setOrYear")}
        </div>
        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="grader">Grader</label>
            <select id="grader" name="grader" defaultValue="raw" aria-describedby={describe("grader")}>
              {GRADERS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
            </select>
            {fieldError("grader")}
          </div>
          <div className={styles.field}>
            <label htmlFor="grade">Grade</label>
            <input id="grade" name="grade" maxLength={LIMITS.grade} placeholder="e.g. 9, 9.5, A+" aria-describedby={describe("grade")} />
            {fieldError("grade")}
          </div>
        </div>
        <div className={styles.field}>
          <label htmlFor="cert">Cert number <span className={styles.optional}>(optional, kept private)</span></label>
          <input id="cert" name="cert" maxLength={LIMITS.cert} inputMode="text" autoComplete="off" onChange={(e) => setHasCert(Boolean(e.currentTarget.value.trim()))} aria-describedby={describe("cert", "cert-hint")} aria-invalid={Boolean(errors.cert) || undefined} />
          <p className={styles.hint} id="cert-hint">Helps us verify the slab. We never publish it unless you tick the box below.</p>
          {fieldError("cert")}
          <label className={styles.check}><input type="checkbox" name="showCertNumber" disabled={!hasCert} /> {CONSENT_TEXT.showCertNumber}</label>
        </div>
        <fieldset className={styles.inline}>
          <legend>Is it low pop?</legend>
          {LOW_POP.map((option) => (
            <label key={option.id} className={styles.radio}><input type="radio" name="lowPop" value={option.id} defaultChecked={option.id === "unsure"} /> {option.label}</label>
          ))}
        </fieldset>
        <div className={styles.field}>
          <label htmlFor="story">The story</label>
          <textarea id="story" name="story" rows={6} maxLength={LIMITS.story} placeholder="Where did it come from? What makes it rare? Anything a collector should know." aria-describedby={describe("story")} />
          {fieldError("story")}
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend>About you</legend>
        <div className={styles.field}>
          <label htmlFor="publicDisplayName">Public display name <span className={styles.req}>(required)</span></label>
          <input id="publicDisplayName" name="publicDisplayName" required maxLength={LIMITS.publicDisplayName} placeholder="e.g. @yourhandle or a nickname" autoComplete="nickname" aria-describedby={describe("publicDisplayName", "publicDisplayName-hint")} aria-invalid={Boolean(errors.publicDisplayName) || undefined} />
          <p className={styles.hint} id="publicDisplayName-hint">The only name we use when crediting you. It doesn&apos;t need to be your real name.</p>
          {fieldError("publicDisplayName")}
        </div>
        <div className={styles.field}>
          <label htmlFor="email">Email <span className={styles.req}>(required)</span></label>
          <input id="email" name="email" type="email" required maxLength={LIMITS.email} autoComplete="email" inputMode="email" spellCheck={false} aria-describedby={describe("email", "email-hint")} aria-invalid={Boolean(errors.email) || undefined} />
          <p className={styles.hint} id="email-hint">Only for follow-up about this submission. Never shown or shared, and not added to any mailing list.</p>
          {fieldError("email")}
        </div>
        <div className={styles.hp} aria-hidden="true">
          <label htmlFor="website">Leave this field empty</label>
          <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        <div className={styles.field}>
          <label className={styles.check}>
            <input type="checkbox" name="license" required aria-invalid={Boolean(errors.license) || undefined} aria-describedby={describe("license")} />
            <span>{CONSENT_TEXT.site} <span className={styles.req}>(required)</span> <Link href="/submit/terms">Read the full terms</Link>.</span>
          </label>
          {fieldError("license")}
        </div>
        <fieldset className={styles.inline}>
          <legend>{CONSENT_TEXT.platformsIntro} <span className={styles.optional}>(optional, each one separate)</span></legend>
          {PLATFORMS.map((platform) => (
            <label key={platform} className={styles.radio}><input type="checkbox" name={`grant${platform === "x" ? "X" : platform[0].toUpperCase() + platform.slice(1)}`} /> {CONSENT_TEXT[platform]}</label>
          ))}
        </fieldset>
      </fieldset>

      <p className={styles.promise}>{NO_PROMISES} There are no paid promotions or guaranteed features.</p>
      <button className={`button primary ${styles.submit}`} type="submit" disabled={pending}>{pending ? "Sending…" : "Submit for review"}</button>
      <p className={styles.status} role="status" aria-live="polite">{status}</p>
    </form>
  );
}
