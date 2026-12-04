import Image from "next/image";
import Link from "next/link";
import styles from "./ResearchReferenceIndex.module.css";

const examples = [
  {
    book: "Before the Booster · p. 7",
    question: "What’s on the back of Bandai’s 1996 Pikachu?",
    scan: "/archive/carddass/thumbs/007.webp",
    href: "/carddass/pages/7",
  },
  {
    book: "1999 Bandai One Piece · p. 12",
    question: "What did ¥100 buy from the One Piece vending machine?",
    scan: "/_projects/1999-bandai-one-piece/assets/pages/012.webp",
    href: "/research/1999-bandai-one-piece/pages/12",
  },
  {
    book: "1999 Bandai One Piece · p. 23",
    question: "How can you tell the two early Luffy cards apart?",
    scan: "/_projects/1999-bandai-one-piece/assets/pages/023.webp",
    href: "/research/1999-bandai-one-piece/pages/23",
  },
];

export default function ResearchReferenceIndex() {
  return (
    <section className={`wrap ${styles.section}`} id="source-pages" aria-labelledby="source-pages-heading">
      <h2 id="source-pages-heading">Read the original pages</h2>
      <ul className={styles.list}>
        {examples.map((example) => (
          <li key={example.href}>
            <Link href={example.href} className={styles.link}>
              <Image src={example.scan} width={96} height={132} sizes="80px" alt="" className={styles.scan} />
              <span><small>{example.book}</small><strong>{example.question}</strong></span>
            </Link>
          </li>
        ))}
      </ul>
      <p style={{marginTop:"1rem"}}><Link className="text-link" href="/luffy-files">Explore The Luffy Files · complete documented index →</Link></p>
    </section>
  );
}
