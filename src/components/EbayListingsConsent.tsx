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
  const [frameSrc, setFrameSrc] = useState<string | null>(null);
  const loaded = frameSrc !== null;
  const consentId = `${id}-consent`;

  function togglePhotos() {
    if (loaded) {
      setFrameSrc(null);
      return;
    }

    // Both public hosts serve the static embed without redirects. Keep its
    // origin different from the parent so eBay can use its own storage while
    // the wrapper remains unable to read the surrounding page.
    const embedOrigin = window.location.origin === "https://satoshifinds.vercel.app"
      ? "https://www.satoshifinds.org"
      : "https://satoshifinds.vercel.app";
    const destination = new URL(src, embedOrigin);
    if (destination.origin === window.location.origin) return;
    setFrameSrc(destination.href);
  }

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
          onClick={togglePhotos}
        >
          {loaded ? "Hide eBay product photos" : "Show eBay product photos"}
        </button>
      </div>

      <div className={styles.frameShell} id={id} hidden={!loaded}>
        {frameSrc ? (
          <iframe
            className={styles.frame}
            src={frameSrc}
            title={title}
            aria-describedby={noticeId}
            width="800"
            height="250"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
          />
        ) : null}
      </div>
    </div>
  );
}
