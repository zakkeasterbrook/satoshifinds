import Link from "next/link";
import { topicsForPost } from "../lib/blog-topics.mjs";
import { isGiftGuidePost } from "../lib/gifts.mjs";
import styles from "./Collecting.module.css";

function nextStepFor(tags: string[]) {
  if (isGiftGuidePost({ tags })) {
    return {
      heading: "Find a gift that fits their kind of fun.",
      description: "Start with what they enjoy and what they already own. Use the age and budget advice to narrow your choices, then check the seller and delivery estimate.",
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
      links: [
        { href: "/buying-guides#protect", label: "Compare sleeves, binders and holders" },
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
    links: [
      {
        href: population ? "/tools/population" : "/buying-guides",
        label: population ? "Use the population worksheet" : "Browse buying guides",
      },
      { href: "/tools/buying-cost", label: "Calculate the full cost" },
      { href: "/checklists", label: "Find a set checklist" },
    ],
  };
}

export default function CollectorNextStep({ tags = [] }: { tags?: string[] }) {
  const nextStep = nextStepFor(tags);

  return (
    <aside className={styles.next} aria-label="Put the research to work">
      <p className={styles.eyebrow}>PUT THE RESEARCH TO WORK</p>
      <h2>{nextStep.heading}</h2>
      <p>{nextStep.description}</p>
      {nextStep.links.map((link) => <Link key={link.href} href={link.href}>{link.label}</Link>)}
    </aside>
  );
}
