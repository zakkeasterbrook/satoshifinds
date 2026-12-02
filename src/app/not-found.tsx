import type { Metadata } from "next";
import Link from "next/link";

import { pageMetadata } from "../lib/page-metadata";
import { notFoundMetadataInput } from "../lib/record-seo.mjs";

export const metadata: Metadata = pageMetadata(notFoundMetadataInput());

export default function NotFound() {
  return (
    <main id="content" className="wrap missing-page">
      <p className="kicker">NOT IN THE CATALOG</p>
      <h1>This trail ends here.</h1>
      <p>That page or specimen could not be found.</p>
      <Link className="button primary" href="/">Return to Satoshi Finds →</Link>
    </main>
  );
}
