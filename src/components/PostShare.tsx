import ShareActions from "./ShareActions";
import { site } from "../lib/site";
import styles from "./PostShare.module.css";

type Props = { url: string; title: string; image?: string; variant?: "top" | "end" };

/** Share links rendered as plain anchors (work without JS), plus copy/native share. */
export default function PostShare({ url, title, image, variant = "top" }: Props) {
  const enc = encodeURIComponent;
  const xText = `${title}\n\nvia @${site.handle}`;
  const links = [
    { name: "X", href: `https://x.com/intent/post?text=${enc(xText)}&url=${enc(url)}` },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    { name: "Reddit", href: `https://www.reddit.com/submit?url=${enc(url)}&title=${enc(title)}` },
    { name: "Pinterest", href: `https://www.pinterest.com/pin/create/button/?url=${enc(url)}&description=${enc(title)}${image ? `&media=${enc(image)}` : ""}` },
  ];
  return (
    <aside className={`${styles.share} ${variant === "end" ? styles.end : ""}`} aria-label="Share this article">
      {variant === "end" && (
        <div className={styles.cta}>
          <p className="kicker">FOUND THIS USEFUL?</p>
          <p className={styles.ctaLine}>Share it with a collector, and follow <a href={site.x} target="_blank" rel="noopener noreferrer">@{site.handle}</a> for the next find.</p>
        </div>
      )}
      <div className={styles.row}>
        {variant === "top" && <span className={styles.label}>Share</span>}
        {links.map((link) => (
          <a key={link.name} className={styles.btn} href={link.href} target="_blank" rel="noopener noreferrer nofollow">{link.name}</a>
        ))}
        <ShareActions url={url} title={title} />
        {variant === "end" && (
          <a className={`${styles.btn} ${styles.follow}`} href={`https://x.com/intent/follow?screen_name=${site.handle}`} target="_blank" rel="noopener noreferrer">Follow @{site.handle}</a>
        )}
      </div>
    </aside>
  );
}
