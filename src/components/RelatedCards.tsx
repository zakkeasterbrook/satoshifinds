import Link from "next/link";

export type RelatedCardLink = {
  href: string;
  title: string;
  meta: string;
};

export default function RelatedCards({
  cards,
  heading = "Related cards",
  kicker = "THE SAME SET",
}: {
  cards: RelatedCardLink[];
  heading?: string;
  kicker?: string;
}) {
  if (cards.length === 0) return null;
  return (
    <section className="related-cards" aria-labelledby="related-cards-title">
      <p className="kicker">{kicker}</p>
      <h2 id="related-cards-title">{heading}</h2>
      <ul>
        {cards.map((card) => (
          <li key={card.href}>
            <Link href={card.href}>
              <span>{card.meta}</span>
              <strong>{card.title}</strong>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
