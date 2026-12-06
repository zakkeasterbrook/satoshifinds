import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, getProjects } from "../../../../../lib/projects";
import FlipCard from "../../../../../components/FlipCard";
import ProjectMarkdown from "../../../../../components/ProjectMarkdown";
import RecordBuyBox from "../../../../../components/RecordBuyBox";
import ProjectSources from "../../../../../components/ProjectSources";
import RelatedCards from "../../../../../components/RelatedCards";
import JsonLd from "../../../../../components/JsonLd";
import { pageMetadata } from "../../../../../lib/page-metadata";
import { researchCardDescription, researchCardHeading } from "../../../../../lib/record-seo.mjs";
import { breadcrumbJsonLd, creativeWorkJsonLd } from "../../../../../lib/structured-data";

export function generateStaticParams() {
  return getProjects().flatMap((project) => project.cards.map((card) => ({ slug: project.slug, id: card.id })));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; id: string }> }): Promise<Metadata> {
  const { slug, id } = await params;
  const project = getProject(slug);
  const card = project?.cards.find((item) => item.id === id);
  if (!project || !card) return pageMetadata({ title: "Object not found" });
  const heading = researchCardHeading(card, project);
  return pageMetadata({
    title: heading,
    description: researchCardDescription(card, project),
    path: `/research/${slug}/cards/${id}`,
    image: "route",
    maxDocumentTitle: 60,
  });
}

export default async function ObjectPage({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params;
  const project = getProject(slug);
  const card = project?.cards.find((item) => item.id === id);
  if (!project || !card) notFound();
  const index = project.cards.indexOf(card);
  const previous = project.cards[index - 1];
  const next = project.cards[index + 1];
  const related = project.cards
    .filter((item) => item.id !== card.id)
    .map((item) => ({
      href: `/research/${slug}/cards/${item.id}`,
      title: item.title,
      meta: [item.number && `No. ${item.number}`, item.tags[0]].filter(Boolean).join(" · ") || project.category,
    }));
  const images = [card.front, card.back].filter(Boolean);
  const listingQuery = slug === "1999-bandai-one-piece"
    ? ["One Piece Carddass Hyper Battle", card.number, card.part === "first-stage" && "First Stage", card.title.split(" · ")[1]].filter(Boolean).join(" ")
    : `${card.title} ${project.title}`;

  return (
    <main id="content" className="wrap object-page">
      <JsonLd
        data={creativeWorkJsonLd({
          name: researchCardHeading(card, project),
          subjectName: card.title,
          sources: card.sources.map((source) => source.url),
          description: researchCardDescription(card, project),
          image: images,
          url: `/research/${slug}/cards/${id}`,
          category: project.category,
          sku: card.number || card.id,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Satoshi Finds", url: "/" },
          { name: "Research archives", url: "/collections" },
          { name: project.title, url: `/research/${slug}` },
          { name: card.title, url: `/research/${slug}/cards/${id}` },
        ])}
      />
      <Link className="breadcrumb" href={`/research/${slug}#catalog`}>← {project.title}</Link>
      <div className="single-object">
        <FlipCard
          title={card.title}
          front={card.front}
          back={card.back || undefined}
          note={card.back ? "Tap to compare the front and reverse." : undefined}
          frontRotation={card.frontRotation}
          backRotation={card.backRotation}
          eager
          priority
        />
        <div>
          <p className="kicker">{project.category}{card.part ? ` / ${project.parts.find((part) => part.id === card.part)?.title}` : ""}</p>
          <h1>{card.title}</h1>
          {card.number && <p className="detail-date">No. {card.number}</p>}
          {card.note && <p>{card.note}</p>}
          {card.tags.length > 0 && (
            <div className="object-tags">{card.tags.map((tag) => <span className="small-tag" key={tag}>{tag}</span>)}</div>
          )}
          <Link className="button primary" href={`/research/${slug}`}>Read the full report ↗</Link>
          <RecordBuyBox query={listingQuery} slug={`research-${slug}-${card.id}`} position="record" />
        </div>
      </div>
      {card.content && <div className="project-object-prose"><ProjectMarkdown content={card.content} slug={slug} /></div>}
      <ProjectSources sources={card.sources} />
      <p className="fine-print">Catalog record by <Link href="/about">Satoshi Finds</Link>.</p>
      <RelatedCards cards={related} heading="Other cards in this set" kicker={project.category.toUpperCase()} />
      <nav className="object-neighbors" aria-label="Adjacent objects">
        {previous ? <Link href={`/research/${slug}/cards/${previous.id}`}>← {previous.title}</Link> : <span />}
        {next && <Link href={`/research/${slug}/cards/${next.id}`}>{next.title} →</Link>}
      </nav>
    </main>
  );
}
