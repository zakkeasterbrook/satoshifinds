"use client";

import { useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { EmailForm } from "../lib/monetization";

export default function EmailSignupForm({ form, tag }: { form: EmailForm; tag?: string }) {
  const pathname = usePathname() || "/";
  const id = useId();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ message: string; removal?: string } | null>(null);
  const sourceTag = tag || pathname.split("/").filter(Boolean)[0] || "home";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const body = new URLSearchParams();
      data.forEach((value, name) => { if (typeof value === "string") body.set(name, value); });
      const response = await fetch(form.action, { method: "POST", body, headers: { Accept: "application/json" } });
      const reply = await response.json();
      if (response.ok) setResult(reply);
      else setError(reply.message || "Please try again in a moment.");
    } catch {
      setError("We couldn't reach the signup form. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  if (result) return (
    <div className="email-form" role="status">
      <strong>{result.message}</strong>
      <Link className="button primary" href="/newsletter/welcome">Open your two free reads</Link>
      {result.removal && <small>For a new signup, save <a href={result.removal} rel="noreferrer">your private removal link</a>. If you signed up before, your original link still works.</small>}
    </div>
  );

  return (
    <form className="email-form" action={form.action} method={form.method} onSubmit={form.native ? submit : undefined} data-growth="newsletter_submit" aria-describedby={id + "-hint"}>
      <label htmlFor={id + "-email"}>Email address</label>
      <input id={id + "-email"} type="email" name={form.field} placeholder="you@example.com" required maxLength={254} autoComplete="email" inputMode="email" spellCheck={false} />
      {Object.entries(form.hidden).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
      <input type="hidden" name="tag" value={sourceTag} />
      {form.native ? <label hidden>Leave this field empty<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
        : <input type="hidden" name="metadata__referrer" value={pathname} />}
      <button className="button primary" type="submit" disabled={pending}>{pending ? "Saving…" : form.native ? "Subscribe and get the books" : "Subscribe"}</button>
      {error && <span role="alert">{error}</span>}
      <small id={id + "-hint"}>{form.native ? "Both books are also available on the next screen. Unsubscribe anytime." : `Continue to ${form.providerName || "our email provider"} to complete your subscription. You can unsubscribe at any time.`} <Link href="/privacy">Privacy policy</Link>.</small>
    </form>
  );
}
