import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import SocialFindComparison from "../../../../components/SocialFindComparison";
import JsonLd from "../../../../components/JsonLd";
import { breadcrumbJsonLd } from "../../../../lib/structured-data";
import { ArchiveMonths, PostPhoto } from "../../../../components/SocialPostArchive";
import { monthName, socialMonths, postDate, publications, postAnchor } from "../../../../lib/social-posts";
import { pageMetadata } from "../../../../lib/page-metadata";
import styles from "../../../../components/SocialStart.module.css";

type Props = { params: Promise<{ month: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return socialMonths.map((month) => ({ month }));
}

export async function generateMetadata({ params }: Props) {
  const { month } = await params;
  if (!socialMonths.includes(month)) notFound();
  return pageMetadata({
    title: `Collector posts for ${monthName(month)}`,
    path: `/start/posts/${month}`,
    description: `Read Satoshi Finds social posts from ${monthName(month)} about rare collectibles, with original photos, research and links to the published posts.`,
  });
}

function SourceText({ text }: { text: string }) {
  return <p className={styles.caption}>{text.split(/(https?:\/\/[^\s<>]+)/u).map((part, i) => {
    if (!/^https?:\/\//u.test(part)) return <Fragment key={i}>{part}</Fragment>;
    const clean = part.replace(/[.,;!?]+$/u, "");
    return <Fragment key={i}><a href={clean} target="_blank" rel="noopener noreferrer">{clean}</a>{part.slice(clean.length)}</Fragment>;
  })}</p>;
}

export default async function SocialMonth({ params }: Props) {
  const { month } = await params;
  if (!socialMonths.includes(month)) notFound();
  const records = publications.filter(({ post }) => post.date.startsWith(month));
  return (
    <main id="content" className={styles.page}>
      <JsonLd data={breadcrumbJsonLd([{ name: "Satoshi Finds", url: "/" }, { name: "From our feeds", url: "/start" }, { name: monthName(month), url: `/start/posts/${month}` }])} />
      <Link className={styles.feedRecord} href="/start#social-posts">← All collecting finds</Link>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>SOCIAL POST ARCHIVE</p>
        <h1>{monthName(month)}</h1>
        <p className={styles.deck}>{records.length} published {records.length === 1 ? "post" : "posts"} from Satoshifinds.</p>
        <ArchiveMonths current={month} />
      </header>
      <div className={styles.feedList}>
        {records.map(({ find, post }) => {
          const photo = post.image ?? (!post.label ? find.image : undefined);
          return (
            <article className={styles.feedFind} id={postAnchor(post)} key={post.url}>
              {photo && <PostPhoto image={photo} />}
              <div className={styles.feedCopy}>
                <div className={styles.postByline}>
                  <time dateTime={post.date}>{postDate(post.date)}</time>{" · "}
                  <a href={post.url} target="_blank" rel="noopener noreferrer">{post.network}</a>
                </div>
                <h2 className={styles.postTitle}>{find.title}</h2>
                {post.correction && <p className={styles.correction}><strong>Correction.</strong> {post.correction}</p>}
                <SourceText text={post.caption?.startsWith(find.title) ? post.caption.slice(find.title.length).trimStart() : (post.caption ?? find.summary)} />
                {find.detailImage && !post.label && <div className={styles.feedDetail}><PostPhoto image={find.detailImage} /></div>}
                <SocialFindComparison find={find} />
                {post.media && post.media.length > 0 && (
                  <details className={styles.originalMedia}>
                    <summary>Original media ({post.media.length})</summary>
                    <ul>{post.media.map((item, index) => <li key={item.url}>
                      <a href={item.url} target="_blank" rel="noopener noreferrer">
                        {item.alt || `${item.type === "photo" ? "Photograph" : "Video"} ${index + 1}`} ↗
                      </a>
                    </li>)}</ul>
                  </details>
                )}
                {find.shoppingGuide && <p className={styles.shoppingNote}>Our gift guide includes retailer links. Satoshi Finds may earn a commission if you buy through them. <Link href="/affiliate-disclosure">How our links work</Link>.</p>}
                <div className={styles.postActions}>
                  <a href={post.url} target="_blank" rel="noopener noreferrer">View on {post.network} ↗</a>
                  {find.record && <Link href={find.record}>Open the research</Link>}
                  {find.sources?.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">{source.label} ↗</a>)}
                  {post.quotedPost && <a href={post.quotedPost} target="_blank" rel="noopener noreferrer">Quoted post ↗</a>}
                  <a aria-label={`Link to this ${post.network} post in the archive`} href={`#${postAnchor(post)}`}>Permalink</a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <ArchiveMonths current={month} />
    </main>
  );
}
