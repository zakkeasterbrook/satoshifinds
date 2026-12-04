"use client";
import Image from "next/image";
import { useState } from "react";
export type Scan = { title: string; front: string; back?: string; note?: string; frontRotation?: number; backRotation?: number };
export default function FlipCard({ title, front, back, note, frontRotation=0, backRotation=0, eager = false, priority = false }: Scan & { eager?: boolean; priority?: boolean }) {
 const [flipped,setFlipped]=useState(false);
 if (!front) {
  return <div className="scan-viewer"><p className="scan-note">Front scan unavailable. The object record lists the surviving evidence.</p></div>;
 }
 const frontLoading = priority ? undefined : eager ? "eager" as const : "lazy" as const;
 return <div className="scan-viewer"><button type="button" className={`flip-card${flipped?" is-flipped":""}`} disabled={!back} aria-label={back?`Flip ${title} to ${flipped?"front":"back"}`:`${title} front`} aria-pressed={back?flipped:undefined} onClick={()=>setFlipped(!flipped)}><span className="flip-inner"><span className="flip-face flip-front" aria-hidden={flipped}><Image style={{rotate: `${frontRotation}deg`}} src={front} alt={`${title} front`} fill sizes="(max-width: 600px) 85vw, 350px" priority={priority} loading={frontLoading}/></span>{back&&<span className="flip-face flip-back" aria-hidden={!flipped}><Image style={{rotate: `${backRotation}deg`}} src={back} alt={`${title} reverse`} fill sizes="(max-width: 600px) 85vw, 350px" /></span>}</span></button><div className="scan-actions"><span aria-live="polite">{flipped?"BACK":"FRONT"}{back?" · TAP TO FLIP":""}</span><a href={flipped&&back?back:front} target="_blank" rel="noopener noreferrer" aria-label={`Open ${title} ${flipped?"back":"front"} full-size scan`}>Full size ↗</a></div>{note&&<p className="scan-note">{note}</p>}</div>;
}
