import type { Metadata } from "next";
import Link from "next/link";
import SubmitForm from "../../components/SubmitForm";
import { pageMetadata } from "../../lib/page-metadata";
import { contactLink } from "../../lib/submit-contact";
import { submissionsEnabled } from "../../lib/submit-config";
import styles from "./submit.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Submit Your Rare Collectible",
  description: "Send Satoshi Finds photos of a rare card, sealed product, video game, toy, LEGO set or comic. Every submission is reviewed privately before anything is published.",
  path: "/submit",
});

export default function SubmitPage() {
  const contact = contactLink();
  return (
    <main id="content" className={`wrap ${styles.page}`}>
      <nav className={styles.breadcrumbs} aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Submit</span></nav>
      <header className={styles.intro}>
        <p className="kicker">READER FINDS</p>
        <h1>Submit your rare collectible.</h1>
        <p className={styles.deck}>Own something rare? A low-pop card, a sealed box, an odd promo, a prototype toy? Send us clear photos and the story behind it.</p>
        <p className={styles.promise}>No promises: Satoshi reviews every submission and writes up the ones that stand out. There are no paid promotions or guaranteed features.</p>
        <ul className={styles.facts}>
          <li><strong>Private until approved.</strong> Uploads go to a private review queue. Nothing appears on the site until we choose to feature it.</li>
          <li><strong>Location data removed.</strong> Your browser strips GPS and other hidden metadata from each photo before it uploads.</li>
          <li><strong>You keep ownership.</strong> You grant us a license to publish on the site with credit, and choose each social platform separately. <Link href="/submit/terms">Read the terms</Link>.</li>
        </ul>
      </header>

      <SubmitForm enabled={submissionsEnabled()} />

      <section className={styles.donate} aria-labelledby="donate-heading">
        <h2 id="donate-heading">Want to send or donate a rare piece to the archive? Get in touch first.</h2>
        <p>We&apos;re glad to talk about loans and donations for research and photography. Shipping details are arranged privately. Please don&apos;t send anything before we reply.</p>
        <a className="button outline" href={contact.href} {...(contact.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} data-growth="follow">{contact.label}</a>
      </section>
    </main>
  );
}
