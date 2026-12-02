"use client";
import Image from "next/image";
import { useState } from "react";
import type { ArchiveCard } from "../lib/pikachu-archive";
import ScanImage from "./ScanImage";
import styles from "./PikachuCardViewer.module.css";

export default function PikachuCardViewer({card, small=false}: {card:ArchiveCard;small?:boolean}) {
  const [back,setBack]=useState(false);
  const [enlarged,setEnlarged]=useState(false);
  const label=card.back?.kind === "paired" ? "Paired reverse photograph" : card.back?.kind === "variant-reference" ? "Variant reverse reference" : "Shared back design reference";
  return <div className={`${styles.viewer} ${small?styles.small:""}`}>
    <div className={`${styles.canvas} ${enlarged?styles.enlarged:""}`}>
      <button className={`${styles.flip} ${back?styles.isBack:""}`} type="button" aria-label={`Flip ${card.title} to ${back?"front":"back"}`} aria-pressed={back} onClick={()=>setBack(value=>!value)}>
        <span className={styles.inner}>
          <span className={`${styles.face} ${styles.front}`} aria-hidden={back}><Image src={small?card.thumbnail:card.image} alt={`${card.title} front or recorded specimen detail`} width={card.width} height={card.height} style={{rotate:card.imageRotation?`${card.imageRotation}deg`:undefined}} priority={!small} sizes={small ? "(max-width: 800px) 45vw, 220px" : enlarged ? "(max-width: 800px) 100vw, 900px" : "(max-width: 800px) 90vw, 560px"} loading={small?"lazy":undefined}/></span>
          <span className={`${styles.face} ${styles.back}`} aria-hidden={!back}>{back && (card.back ? <ScanImage scan={card.back} alt={`${card.title}: ${label}`}/> : <span className={styles.missing}><span aria-hidden="true">↶</span><strong>Reverse not yet documented.</strong><span>A verified back scan has not been added to this record. Have one? Help complete the archive.</span></span>)}</span>
        </span>
      </button>
    </div>
    <div className={styles.controls}><span aria-live="polite">{back?"BACK":"FRONT"} · TAP TO FLIP</span>{!small && <button type="button" aria-pressed={enlarged} onClick={()=>setEnlarged(value=>!value)}>{enlarged?"Fit scan":"Enlarge scan"}</button>}</div>
    {back && <p className={styles.note}>{card.back ? <><strong>{label}.</strong> {card.back.note}</> : "No substitute image is presented as this card’s reverse."}</p>}
    {!small && <div className={styles.links}><a href={back && card.back ? card.back.image : `/pikachu/${card.id}/scan`} target="_blank" rel="noopener noreferrer">{back && card.back ? "Original reverse photograph ↗" : "Full-size front / specimen image ↗"}</a>{!card.back && back && <a href="/about#contribute">Contribute a reverse scan ↗</a>}</div>}
  </div>;
}
