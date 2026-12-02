"use client";
import Image from "next/image";
import { useState } from "react";
import type { Card } from "../lib/pikachu";
/** Keep unoptimized so "Original pixel size" can show the archive file at native resolution. */
export default function FullScan({card}:{card:Card}){const [native,setNative]=useState(false);return <><div className="full-scan-tools"><span>{card.width} × {card.height} pixels</span><button className="button outline" type="button" onClick={()=>setNative(!native)} aria-pressed={native}>{native?"Fit to screen":"Original pixel size"}</button></div><div className={`full-scan-canvas${native?" native-size":""}`}><Image src={card.image} alt={card.title} width={card.width} height={card.height} unoptimized loading="eager" style={{rotate:card.imageRotation?`${card.imageRotation}deg`:undefined,width:native?card.width:undefined}}/></div></>}
