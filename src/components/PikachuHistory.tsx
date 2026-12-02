import type { ArchiveCard } from "../lib/pikachu-archive";
import { timelineDate } from "../lib/pikachu-timeline";

function sourceName(url:string,index:number) {
  try {const host=new URL(url).hostname.replace(/^www\./,"");return `${index+1}. ${host}`;} catch {return `${index+1}. Research source`;}
}
export default function PikachuHistory({card}:{card:ArchiveCard & {history?: string[]; sources?: string[]; back?: {sources?: string[]} | null}}) {
  const timing=timelineDate(card);
  const sources=[...new Set([...(card.sources || []),...((card.back && "sources" in card.back && card.back.sources) || [])])];
  return <div className="pc-history">
    <section><h3>History &amp; distribution</h3>{(card.history?.length ? card.history : [card.note]).map((text,index)=><p key={index}>{text}</p>)}</section>
    <section><h3>Identification &amp; variants</h3>{card.variants.length ? <ul>{card.variants.map((variant,index)=><li key={index}>{variant}</li>)}</ul> : <p>{card.note}</p>}</section>
    <section><h3>Understanding the date</h3><p><strong>{card.date}</strong></p><p>{timing.label}. {card.timelineRole ? `${card.timelineRole}. ` : ""}{timing.month===null ? "This entry is filed under its catalog year; its position does not establish an exact printing or public-release date." : timing.day===null || timing.hasWindow ? "The recorded month or window is retained as written. It should not be narrowed to a single day without further evidence." : "The date applies to the event described in this record. An announcement, product launch, or award event does not date every individual printing."}</p></section>
    <section><h3>Reverse &amp; image provenance</h3>{card.back ? <><p><strong>{card.back.kind==='paired'?'Paired source photograph':card.back.kind==='variant-reference'?'Variant reference':'Shared design reference'}.</strong> {card.back.note}</p><p>The viewer displays the original photograph through a card-area viewport where available. Open the original reverse photograph to inspect the full source image.</p></> : <p>A verified reverse scan has not yet been added for this entry. The back view identifies this gap and provides a way to contribute a scan.</p>}<p>Front images can include shared references or comparison photographs, as described in the specimen notes. Image resolution and visible markings remain limited by the original source.</p></section>
    {sources.length > 0 && <section><h3>Sources &amp; further reading</h3><ol className="pc-sources">{sources.map((source,index)=><li key={source}><a href={source} target="_blank" rel="noopener noreferrer">{sourceName(source,index)} <span aria-hidden="true">↗</span></a></li>)}</ol></section>}
  </div>;
}
