"use client";
import { useId } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { EmailForm } from "../lib/monetization";

/** Provider-native submission lets CAPTCHA, validation and confirmation finish at the provider. */
export default function EmailSignupForm({form,tag}:{form:EmailForm;tag?:string}) {
 const pathname=usePathname()||"/";const id=useId();
 const sourceTag=tag||pathname.split("/").filter(Boolean)[0]||"home";
 return <form className="email-form" action={form.action} method={form.method} data-growth="newsletter_submit" aria-describedby={`${id}-hint`}>
   <label htmlFor={`${id}-email`}>Email address</label>
   <input id={`${id}-email`} type="email" name={form.field} placeholder="you@example.com" required autoComplete="email" inputMode="email" spellCheck={false}/>
   {Object.entries(form.hidden).map(([name,value])=><input key={name} type="hidden" name={name} value={value}/>)}
   <input type="hidden" name="tag" value={sourceTag}/><input type="hidden" name="metadata__referrer" value={pathname}/>
   <button className="button primary" type="submit">Subscribe</button>
   <small id={`${id}-hint`}>Continue to {form.providerName||"our email provider"} to complete your subscription. You can unsubscribe at any time. <Link href="/privacy">Privacy policy</Link>.</small>
 </form>
}
