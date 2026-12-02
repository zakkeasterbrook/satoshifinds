"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./EbayListings.module.css";

type EbayListingsConsentProps = {
  id: string;
  src: string;
  title: string;
  noticeId: string;
};

export default function EbayListingsConsent({ id, src, title, noticeId }: EbayListingsConsentProps) {
  const [loaded, setLoaded] = useState(false);
  const consentId = `${id}-consent`;

  return (
    <div className={styles.embed}>
      <div className={styles.consent}>
        <div className={styles.consentCopy}>
          <p className={styles.consentHeading}>Photos from eBay sellers</p>
          <p className={styles.consentText} id={consentId}>
            eBay may use cookies and receive browser data when you load its advertisements.{" "}
            <Link href="/privacy">Privacy policy</Link>.
          </p>
        </div>
        <button
          className={styles.consentButton}
          type="button"
          aria-expanded={loaded}
          aria-controls={id}
          aria-describedby={consentId}
          onClick={() => setLoaded((value) => !value)}
        >
          {loaded ? "Hide eBay product photos" : "Show eBay product photos"}
        </button>
      </div>

      <div className={styles.frameShell} id={id} hidden={!loaded}>
        {loaded ? (
          <iframe
            className={styles.frame}
            src={src}
            title={title}
            aria-describedby={noticeId}
            width="800"
            height="250"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
          />
        ) : null}
      </div>
    </div>
  );
}
