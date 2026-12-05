import Image from "next/image";
import Link from "next/link";
import { Arrow } from "./Icons";
import SocialFindComparison from "./SocialFindComparison";
import { monthName, postAnchor, postDate, socialFinds, socialMonths, type SocialFind } from "../lib/social-posts";
import styles from "./SocialStart.module.css";

export function PostPhoto({ image }: { image: NonNullable<SocialFind["image"]> }) {
  const external = image.src.startsWith("https://");
  return (
    <figure>
      <div className={styles.feedPhoto}>
        <Image src={image.src} alt={image.alt} fill sizes="(max-width: 540px) 100vw, 210px" unoptimized={external} referrerPolicy="no-referrer" />
      </div>
      <figcaption>{image.source
        ? <a href={image.source} target="_blank" rel="noopener noreferrer">{image.credit}</a>
        : image.credit}</figcaption>
    </figure>
  );
}

export function ArchiveMonths({ current }: { current?: string }) {
  return (
    <nav className={styles.months} aria-label="Browse posts by month">
      {socialMonths.map((month) => (
        <Link href={`/start/posts/${month}`} key={month} aria-current={current === month ? "page" : undefined}>
          {monthName(month)}
        </Link>
      ))}
    </nav>
  );
}

export default function SocialPostArchive() {
  return (
    <section id="social-posts" className={styles.feed} aria-labelledby="social-posts-title">
      <div className={styles.sectionHeading}>
        <h2 id="social-posts-title">From our feeds</h2>
        <Link href={`/start/posts/${socialMonths[0]}`}>Browse the posts <Arrow /></Link>
      </div>
      <p className={styles.feedIntro}>Find the photo you saw on Facebook, Instagram or X. Choose a month for the original posts or explore a find below.</p>
      <ArchiveMonths />
      <div className={styles.feedList}>
        {socialFinds.filter((find) => find.featured).map((find) => {
          const latest = find.posts[0];
          const details = find.record || `/start/posts/${latest.date.slice(0, 7)}#${postAnchor(latest)}`;
          return (
          <article id={find.id} className={styles.feedFind} key={find.id}>
            {find.image && <PostPhoto image={find.image} />}
            <div className={styles.feedCopy}>
              <h3><Link href={details}>{find.title}</Link></h3>
              <p>{find.summary}</p>
              <Link className={styles.feedRecord} href={details}>{find.record ? "Explore the research" : "Read the collector note"} <Arrow /></Link>
              <SocialFindComparison find={find} />
              <ul className={styles.postLinks} aria-label={`Published posts about ${find.title}`}>
                {find.posts.map((post) => (
                  <li key={post.url}>
                    <a href={post.url} target="_blank" rel="noopener noreferrer">
                      <span>{post.network}{post.label && ` · ${post.label}`}</span>
                      <time dateTime={post.date}>{postDate(post.date)}</time>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </article>
          );
        })}
      </div>
    </section>
  );
}
