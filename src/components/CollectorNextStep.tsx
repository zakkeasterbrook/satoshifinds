import Link from "next/link";
import { getVisibleBlogPost } from "../lib/blog";
import { topicsForPost } from "../lib/blog-topics.mjs";
import { isGiftGuidePost } from "../lib/gifts.mjs";
import DiscoveryPostImage, { getDiscoveryPostImage } from "./DiscoveryPostImage";
import styles from "./CollectorNextStep.module.css";

function nextStepFor(tags: string[]) {
  if (isGiftGuidePost({ tags })) {
    return {
      heading: "Find a gift that fits their kind of fun.",
      description: "Start with what they enjoy and what they already own. Use the age and budget advice to narrow your choices, then check the seller and delivery estimate.",
      imageGuide: "pokemon-gifts-for-kids-2026",
      links: [
        { href: "/gifts", label: "Explore Pokémon gift ideas" },
        { href: "/gifts#budgets", label: "Find a starting point for your budget" },
      ],
    };
  }

  if (topicsForPost({ tags }).some((topic) => topic.slug === "storage-supplies")) {
    return {
      heading: "Choose what fits your collection.",
      description: "Match the holder to the card or slab, then compare materials, capacity and how you will use it.",
      imageGuide: "best-binders-for-vintage-pokemon-cards",
      links: [
        { href: "/collector-supplies", label: "Shop sleeves, binders and holders" },
        { href: "/blog/tag/storage-supplies", label: "Read more storage guides" },
        { href: "/tools/buying-cost", label: "Calculate the full cost" },
      ],
    };
  }

  const population = tags.some((tag) => /grad|population|market|rarity/i.test(tag));
  return {
    heading: "Make the next decision with evidence.",
    description: population
      ? "Check the exact card and grade, date your population figures, and calculate the complete purchase cost before comparing offers."
      : "Choose the right fit, check the source, and compare the complete cost before buying.",
    imageGuide: population ? "how-to-read-psa-population-reports" : "how-to-store-vintage-pokemon-cards",
    links: [
      {
        href: population ? "/tools/population" : "/buying-guides",
        label: population ? "Use the population worksheet" : "Browse buying guides",
      },
      { href: "/tools/buying-cost", label: "Calculate the full cost" },
      { href: "/checklists", label: "Find a set checklist" },
      { href: "/collector-supplies", label: "Browse collector supplies and gifts" },
    ],
  };
}

export default function CollectorNextStep({ tags = [] }: { tags?: string[] }) {
  const nextStep = nextStepFor(tags);
  const imagePost = getVisibleBlogPost(nextStep.imageGuide);
  const hasImage = Boolean(imagePost && getDiscoveryPostImage(imagePost));
  const primaryLink = nextStep.links[0];

  return (
    <aside className={styles.next} aria-labelledby="collector-next-step-title">
      <div className={styles.layout} data-has-image={hasImage}>
        {hasImage && imagePost ? (
          <DiscoveryPostImage
            post={imagePost}
            href={primaryLink.href}
            label={primaryLink.label}
            sizes="(max-width: 640px) calc(100vw - 48px), 320px"
          />
        ) : null}
        <div className={styles.copy}>
          <p className={styles.eyebrow}>PUT THE RESEARCH TO WORK</p>
          <h2 className={styles.heading} id="collector-next-step-title">{nextStep.heading}</h2>
          <p className={styles.description}>{nextStep.description}</p>
          <nav className={styles.links} aria-label="Your next collecting steps">
            {nextStep.links.map((link) => <Link key={link.href} href={link.href}>{link.label}</Link>)}
          </nav>
        </div>
      </div>
    </aside>
  );
}
