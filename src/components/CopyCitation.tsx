"use client";

import { useState } from "react";
import styles from "./ResearchCitation.module.css";

export default function CopyCitation({ text }: { text: string }) {
  const [message, setMessage] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Citation copied.");
    } catch {
      setMessage("Select and copy the citation above.");
    }
  }

  return <div className={styles.copy}>
    <button type="button" className="button outline" onClick={copy}>Copy citation</button>
    <span role="status">{message}</span>
  </div>;
}
