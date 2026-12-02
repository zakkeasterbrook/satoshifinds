"use client";

import { FormEvent, useId, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { EmailForm } from "../lib/monetization";

type Status = "idle" | "submitting" | "success" | "error";

function tagFromPath(pathname: string) {
  const first = pathname.split("/").filter(Boolean)[0];
  return first || "home";
}

function looksLikeChallenge(response: Response, body: string) {
  if (response.status === 401 || response.status === 403) return true;
  const text = body.toLowerCase();
  return text.includes("captcha") || text.includes("recaptcha") || text.includes("hcaptcha") || text.includes("cf-turnstile");
}

export default function EmailSignupForm({ form, tag }: { form: EmailForm; tag?: string }) {
  const pathname = usePathname() || "/";
  const id = useId();
  const emailId = `${id}-email`;
  const hpId = `${id}-website`;
  const statusId = `${id}-status`;
  const hintId = `${id}-hint`;
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  const sourceTag = tag || tagFromPath(pathname);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    const nativeForm = event.currentTarget;
    const honeypot = new FormData(nativeForm).get("website");
    if (typeof honeypot === "string" && honeypot.trim()) {
      event.preventDefault();
      setStatus("success");
      setMessage("Thanks — check your inbox to confirm your subscription.");
      nativeForm.reset();
      return;
    }

    if (typeof fetch !== "function") return;

    event.preventDefault();
    setStatus("submitting");
    setMessage("");

    const payload = new FormData(nativeForm);
    payload.delete("website");
    const body = new URLSearchParams();
    for (const [key, value] of payload.entries()) {
      if (typeof value === "string") body.append(key, value);
    }

    try {
      // Buttondown's docs say the embed-subscribe endpoint must be a real
      // HTML form POST (not fetch) when a CAPTCHA or validation page has to
      // be followed. We try a same-shaped urlencoded POST first for in-page
      // success and error states, and fall back to a native submit if the
      // response looks like a challenge or the request fails.
      const response = await fetch(nativeForm.action, {
        method: (nativeForm.method || form.method || "post").toUpperCase(),
        body,
        headers: { Accept: "application/json" },
        redirect: "follow",
      });
      const responseBody = await response.text();
      if (looksLikeChallenge(response, responseBody)) {
        nativeForm.submit();
        return;
      }
      if (response.ok) {
        setStatus("success");
        setMessage("Thanks — check your inbox to confirm your subscription.");
        nativeForm.reset();
        return;
      }
      setStatus("error");
      setMessage("Something went wrong. Check the address and try again.");
    } catch {
      nativeForm.submit();
    }
  }

  if (status === "success") {
    return (
      <div className="email-form">
        <p className="email-form-status is-success" role="status" aria-live="polite">{message}</p>
        <small>You can unsubscribe at any time. See the <Link href="/privacy">privacy policy</Link>.</small>
      </div>
    );
  }

  return (
    <form
      className="email-form"
      action={form.action}
      method={form.method}
      onSubmit={onSubmit}
      aria-busy={status === "submitting"}
      aria-describedby={`${hintId} ${status === "error" ? statusId : ""}`.trim()}
    >
      <label htmlFor={emailId}>Email address</label>
      <input
        id={emailId}
        type="email"
        name={form.field}
        placeholder="you@example.com"
        required
        autoComplete="email"
        inputMode="email"
        spellCheck={false}
        readOnly={status === "submitting"}
        aria-invalid={status === "error" || undefined}
      />
      <div className="email-honeypot" aria-hidden="true">
        <label htmlFor={hpId}>Website</label>
        <input
          id={hpId}
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      {Object.entries(form.hidden).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <input type="hidden" name="tag" value={sourceTag} />
      <input type="hidden" name="metadata__referrer" value={pathname} />
      <input type="hidden" name="utm_source" value="satoshifinds" />
      <input type="hidden" name="utm_medium" value="website" />
      <input type="hidden" name="utm_content" value={pathname} />
      <button className="button primary" type="submit" disabled={status === "submitting"}>
        {status === "submitting" ? "Subscribing…" : "Subscribe"}
      </button>
      {status === "error" && (
        <p id={statusId} className="email-form-status is-error" role="alert" aria-live="assertive">{message}</p>
      )}
      <small id={hintId}>Emails are handled by Buttondown. You can unsubscribe at any time. See the <Link href="/privacy">privacy policy</Link>.</small>
    </form>
  );
}
