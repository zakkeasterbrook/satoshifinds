import Image from "next/image";
import Link from "next/link";
import guides from "../data/instagram-guides.json";
import styles from "./InstagramGuides.module.css";

export default function InstagramGuides() {
  return (
    <section id="instagram-guides" className={styles.guides} aria-labelledby="instagram-guides-heading">
      <h2 id="instagram-guides-heading">Guides from Instagram</h2>
      <p>Choose the subject from the caption to open the photographs, records and sources.</p>
      {guides.map((group) => (
        <details key={group.id} className={styles.group}>
          <summary>
            <Image src={group.img} alt="" width={60} height={60} sizes="60px" loading="lazy" />
            <span>{group.title}</span>
          </summary>
          <p className={styles.coverCredit}>{group.credit}</p>
          <ul>
            {group.items.map((item) => (
              <li key={item.label}>
                <h3><Link href={item.href}>{item.label}</Link></h3>
                <p>{item.summary}</p>
                {("credit" in item || "sources" in item) && (
                  <details className={styles.sources}>
                    <summary>Sources and photo credits</summary>
                    {"credit" in item && <p>{item.credit}</p>}
                    {"sources" in item && item.sources?.map((source) => (
                      <Link key={source.href} href={source.href}>{source.label}</Link>
                    ))}
                  </details>
                )}
              </li>
            ))}
          </ul>
        </details>
      ))}
    </section>
  );
}
