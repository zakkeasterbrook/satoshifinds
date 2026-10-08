"use client";
import Image from "next/image";
import { useState } from "react";
type Props = { name: string; ticker: string; network: string; address: string; qr?: string; uri?: string; color: string };
export default function DonationWallet({ name, ticker, network, address, qr, uri, color }: Props) {
  const [message, setMessage] = useState("");
  async function copy() {
    try { await navigator.clipboard.writeText(address); setMessage("Address copied."); }
    catch { setMessage("Select the address below to copy it manually."); }
  }
  return <article className={`wallet-card ${color}`}><div className="wallet-heading"><span className="coin-mark" aria-hidden="true">{ticker === "BTC" ? "₿" : "◎"}</span><div><h2>{name}</h2><p>{network}</p></div><span className="coin-ticker">{ticker}</span></div>{address && qr ? <><div className="wallet-qr"><Image src={qr} alt={`${name} donation address QR code`} width={232} height={232} unoptimized /></div><p className="wallet-address-label">{name} address</p><p className="wallet-address">{address}</p><div className="actions"><button className="button primary" onClick={copy}>Copy address</button>{uri && <a className="text-link" href={uri}>Open wallet ↗</a>}</div><p className="wallet-status" role="status">{message || `Send ${ticker} on ${network}. Choose any amount in your wallet.`}</p></> : <div className="wallet-pending"><span aria-hidden="true">↗</span><h3>Wallet details coming soon.</h3><p>The {name} donation address hasn’t been published yet. You can still support the work by sharing a report or contributing a source.</p></div>}</article>;
}
