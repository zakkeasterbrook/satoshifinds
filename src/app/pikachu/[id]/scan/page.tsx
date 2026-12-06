import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {cards,marketing,findCard} from "../../../../lib/pikachu";
import RecordBuyBox from "../../../../components/RecordBuyBox";
import FullScan from "../../../../components/FullScan";
import { pageMetadata } from "../../../../lib/page-metadata";
export function generateStaticParams(){return [marketing,...cards].map(c=>({id:c.id}))}
export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata>{const c=findCard((await params).id);return pageMetadata({title:c?`${c.title} · Full scan`:"Scan not found",description:c?`${c.date}. ${c.note}`:undefined,path:c?`/pikachu/${c.id}/scan`:undefined,robots:{index:false,follow:true}})}
export default async function ScanPage({params}:{params:Promise<{id:string}>}){const c=findCard((await params).id);if(!c)notFound();return <main id="content" className="wrap full-scan-page"><Link className="breadcrumb" href={`/pikachu/${c.id}`}>← Back to the specimen record</Link><p className="kicker">FULL SCAN / {c.id}</p><h1>{c.title}</h1><FullScan card={c}/><RecordBuyBox query={`${c.title} Pokemon card`} slug={`pikachu-${c.id.toLowerCase()}`} position="record" tcgplayerProductId={c.tcgplayerProductId} /><p className="fine-print">The original image is shown at its available resolution. Reference-image and provenance notes are on the specimen record.</p></main>}
