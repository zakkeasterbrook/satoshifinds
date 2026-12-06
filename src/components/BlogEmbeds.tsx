import { parseBlock } from "../lib/blog-embeds.mjs";
import videoLedger from "../../data/videos.json";
import styles from "./Blog.module.css";
import GiftProductCard from "./GiftProductCard";
import ProductGallery from "./ProductGallery";
import BlogPhotoGallery from "./BlogPhotoGallery";
import { imageBlockFromFence } from "./ArticleImages";
import dynamic from "next/dynamic";
import GradingRateTable from "./GradingRateTable";
import gradingStyles from "./GradingComparison.module.css";

const GradingEstimator = dynamic(() => import("./GradingEstimator"));

type Video = { id: string; title: string; channel: string; channel_url: string };
const videos = new Map((videoLedger.videos as Video[]).map((v) => [v.id, v]));

// Privacy-enhanced, lazy-loaded YouTube embed. The iframe is only fetched when it nears the viewport.
export function YouTube({ id, caption }: { id: string; caption: string }) {
  const v = videos.get(id);
  if (!v) return null; // the build check fails before this can happen
  return (
    <span className={styles.video}>
      <span className={styles.videoFrame}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
          title={`${v.title} (YouTube, ${v.channel})`}
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </span>
      <span className={styles.credit}>
        {caption}{" "}
        <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer">
          “{v.title}”
        </a>{" "}
        by {v.channel} on YouTube.
      </span>
    </span>
  );
}

// Live X embed: blockquote.twitter-tweet is upgraded by widgets.js (see XWidgets).
// The static card stays inside the blockquote as the no-JS / RSS fallback.
export function XPost({ url, author, handle, date, text }: Record<string, string>) {
  return (
    <blockquote className={`twitter-tweet ${styles.xpostEmbed}`} data-dnt="true" data-theme="light">
      <span className={styles.xpost}>
        <span className={styles.xpostHead}>
          <b>{author}</b> <span>@{handle}</span> · <span>{date}</span>
        </span>
        <p className={styles.xpostText}>{text}</p>
        <a className={styles.xpostLink} href={url} target="_blank" rel="noopener noreferrer">
          View the post on X →
        </a>
      </span>
    </blockquote>
  );
}

// Supported media and product fences become components; other code blocks stay unchanged.
type HastNode = { type: string; tagName?: string; value?: string; properties?: { className?: unknown }; children?: HastNode[] };
const textOf = (n?: HastNode): string => (!n ? "" : n.type === "text" ? n.value || "" : (n.children || []).map(textOf).join(""));
export function embedFromPre(node?: HastNode, placement = "blog") {
  const code = node?.children?.find((c) => c.tagName === "code");
  const cls = code?.properties?.className;
  const lang = Array.isArray(cls) ? String(cls.find((c) => String(c).startsWith("language-")) || "") : "";
  if (lang === "language-grading-short") return (
    <figure className={gradingStyles.short}>
      <video controls playsInline preload="none" poster="/social/grading/grading-comparison-4x5.jpg" aria-label="U.S. card grading prices for a single $100 card">
        <source src="/social/grading/grading-costs-short.mp4" type="video/mp4" />
        <track default kind="captions" src="/social/grading/grading-costs-short.vtt" srcLang="en" label="English" />
      </video>
      <figcaption>One $100 card, four grading quotes. A 31-second Satoshi Finds video featuring Casey Johnston’s photograph. <a href="/social/grading/grading-costs-short.mp4">Download the video</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></figcaption>
    </figure>
  );
  const imageBlock = imageBlockFromFence(lang, textOf(code));
  if (imageBlock !== undefined) return imageBlock;
  if (lang === "language-grading-estimator") return <GradingEstimator />;
  if (lang === "language-grading-rates") return <GradingRateTable name={textOf(code).trim()} />;
  if (lang === "language-gift-product") {
    const d = parseBlock(textOf(code)) as Record<string, string>;
    return <GiftProductCard id={d.id} placement={placement} compact />;
  }
  if (lang === "language-photo-gallery") {
    const data = parseBlock(textOf(code)) as Record<string, string>;
    return <BlogPhotoGallery files={(data.files || "").split(/[,\s]+/).filter(Boolean)} title={data.title} />;
  }
  if (lang === "language-product-gallery") {
    const d = parseBlock(textOf(code)) as Record<string, string>;
    const ids = (d.ids || d.id || "").split(/[,\s]+/).filter(Boolean);
    return <ProductGallery ids={ids} title={d.title} placement={placement} />;
  }
  if (lang === "language-youtube") {
    const d = parseBlock(textOf(code)) as Record<string, string>;
    return <YouTube id={d.id} caption={d.caption} />;
  }
  if (lang === "language-x-post") {
    return <XPost {...(parseBlock(textOf(code)) as Record<string, string>)} />;
  }
  return null;
}
