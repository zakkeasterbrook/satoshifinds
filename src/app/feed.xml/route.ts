import {reportMetas} from "../../lib/reports";
import {site,siteOrigin} from "../../lib/site";
export const dynamic="force-static";
function escape(value:string){return value.replace(/[<>&"']/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;","'":"&apos;"})[c]!)}
export function GET(){const origin=siteOrigin();const items=reportMetas().map(r=>{const url=origin+(r.href||`/stories/${r.slug}`);return `<item><title>${escape(r.title)}</title><link>${escape(url)}</link><guid>${escape(url)}</guid><pubDate>${new Date(`${r.date}T12:00:00Z`).toUTCString()}</pubDate><description>${escape(r.excerpt)}</description></item>`}).join("");return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${site.name}</title><link>${origin}</link><description>${escape(site.description)}</description>${items}</channel></rss>`,{headers:{"Content-Type":"application/rss+xml; charset=utf-8"}})}
