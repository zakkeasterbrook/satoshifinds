import Image from "next/image";
import Link from "next/link";
import { bookReferencePath, type BookReference } from "../lib/book-references";
import { pageMetadata } from "../lib/page-metadata";
import { siteOrigin } from "../lib/site";
import { breadcrumbJsonLd, publisherOrganization } from "../lib/structured-data";
import JsonLd from "./JsonLd";
import styles from "./BookReferencePage.module.css";

export function bookReferenceMetadata(page: BookReference) {
  const metadata = pageMetadata({
    title: page.title, description: page.description,
    path: bookReferencePath(page), type: "article", maxDocumentTitle: 65,
  });
  const image = { url: page.scan.path, width: page.scan.width, height: page.scan.height, alt: page.scan.alt };
  return {
    ...metadata,
    openGraph: { ...metadata.openGraph, images: [image] },
    twitter: { ...metadata.twitter, images: [image] },
  };
}

export default function BookReferencePage({ page }: { page: BookReference }) {
  const path = bookReferencePath(page);
  const origin = siteOrigin();
  const url = new URL(path, origin).href;
  const pdf = `${page.book.pdf}#page=${page.number}`;
  const reader = `${page.book.home}/read?page=${page.number}`;
  return (
    <main id="content" className={`wrap ${styles.reference}`}>
      <JsonLd data={breadcrumbJsonLd([
        { name: "Satoshi Finds", url: "/" }, { name: page.book.title, url: page.book.home },
        { name: `Page ${page.number}`, url: path },
      ])} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "WebPage", "@id": url, url,
        name: page.title, description: page.description, inLanguage: "en",
        isPartOf: { "@type": "WebSite", "@id": `${origin}/#website` },
        publisher: publisherOrganization(),
        mainEntity: {
          "@type": "CreativeWork", "@id": `${url}#printed-page`, name: page.title,
          position: page.number, isAccessibleForFree: true, url: new URL(pdf, origin).href,
          isPartOf: { "@type": "Book", name: page.book.title, bookEdition: page.book.edition, author: { "@type": "Person", name: "Satoshi", "@id": `${origin}/about#satoshi`, url: `${origin}/about#satoshi` }, url: new URL(page.book.home, origin).href },
          image: { "@type": "ImageObject", contentUrl: new URL(page.scan.path, origin).href, caption: page.scan.alt, creditText: page.scan.credit },
        },
        citation: page.sources.map(source => new URL(source.href, origin).href),
      }} />
      <article>
        <header>
          <nav className={styles.crumb} aria-label="Breadcrumb"><Link href={page.book.home}>{page.book.title}</Link> / Page {page.number}</nav>
          <h1>{page.title}</h1>
          <p className={styles.summary}>{page.description}</p>
          <p className={styles.edition}>By <Link href="/about#satoshi">Satoshi</Link> · {page.book.edition}</p>
        </header>
        <div className={styles.spread}>
          <figure id="printed-page">
            <a href={page.scan.path} aria-label={`Open the full-resolution scan of page ${page.number}`}>
              <Image src={page.scan.path} alt={page.scan.alt} width={page.scan.width} height={page.scan.height} unoptimized />
            </a>
            <figcaption>{page.scan.credit} <a href={page.scan.path}>View the full-resolution page</a>.</figcaption>
          </figure>
          <div className={styles.notes}>
            {page.details.map(detail => <section key={detail.title}><h2>{detail.title}</h2><p>{detail.text}</p></section>)}
            <section id="sources">
              <h2>Sources and records</h2>
              <ul>{page.sources.map(source => <li key={source.href}><a href={source.href}>{source.label}</a></li>)}</ul>
            </section>
          </div>
        </div>
        <footer className={styles.citation} id="cite">
          <h2>Cite this page</h2>
          <p>Satoshi. <cite>{page.book.title}</cite>. {page.book.edition}, p. {page.number}. Satoshi Finds. <a href={url}>{url}</a></p>
          <div className={styles.actions}><Link className="button primary" href={reader}>Read in the book</Link><a className="button outline" href={pdf}>Open page {page.number} in the PDF</a><Link className="text-link" href="/about#contribute">Suggest a correction</Link></div>
        </footer>
      </article>
    </main>
  );
}
