import type {Metadata} from "next";
import Link from "next/link";
import {Suspense} from "react";
import {notFound} from "next/navigation";
import {getProject,getProjects} from "../../../../lib/projects";
import AdSlot from "../../../../components/AdSlot";
import ProjectReader from "../../../../components/ProjectReader";
import { pageMetadata } from "../../../../lib/page-metadata";
export function generateStaticParams(){return getProjects().filter(p=>p.book).map(p=>({slug:p.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const p=getProject((await params).slug);return pageMetadata({title:p?.book?`Read ${p.book.title}`:"Book not found",description:p?.excerpt,path:p?`/research/${p.slug}/read`:undefined,robots:{index:false,follow:true}})}
export default async function ReadProject({params}:{params:Promise<{slug:string}>}){const p=getProject((await params).slug);if(!p?.book)notFound();return <main id="content" className="wrap reader-page"><Link className="breadcrumb" href={`/research/${p.slug}`}>← {p.title}</Link><header className="reader-heading"><p className="kicker">THE REFERENCE LIBRARY / SATOSHI FINDS</p><h1>{p.book.title}</h1></header><Suspense fallback={<p>Opening the book…</p>}><ProjectReader book={p.book} slug={p.slug}/></Suspense><AdSlot/></main>}
