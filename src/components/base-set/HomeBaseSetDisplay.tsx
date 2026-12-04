import Image from "next/image";
import Link from "next/link";
import { getProductPhoto, productPhotoLink } from "../../lib/product-photos";
import styles from "./HomeBaseSetDisplay.module.css";

const objects = [
  { id: "base1-package-booster-box-three-quarter", name: "The booster box", label: "36 packs", kind: "box" },
  { id: "base1-first-004", name: "Charizard", label: "4 / 102", kind: "card" },
  { id: "base1-package-pack-blastoise", name: "The foil wrapper", label: "11 cards", kind: "pack" },
] as const;

/** Original layout; each unmodified partner photograph keeps its exact source link. */
export default function HomeBaseSetDisplay() {
  return <div className={styles.display} aria-label="Photographic introduction to English first-edition Base Set">
    <div className={styles.stage}>
      <p className={styles.kicker}>THE OBJECTS. THE DETAILS. THE STORY.</p>
      <div className={styles.objects}>
        {objects.map((object) => {
          const photo = getProductPhoto(object.id);
          if (!photo) return null;
          const source = productPhotoLink(photo, "home-base-set-display");
          return <figure key={object.id} className={styles.object} data-kind={object.kind} data-product-photo={photo.id}>
            <a href={source.href} rel={source.rel} target="_blank" aria-label={`${photo.catalogSearchQuery ? "Compare matching eBay listings:" : "Inspect the eBay source photograph:"} ${object.name} (opens in a new tab)`}>
              <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} unoptimized loading="lazy" />
            </a>
            <figcaption><span>{object.name}</span><strong>{object.label}</strong></figcaption>
          </figure>;
        })}
      </div>
      <div className={styles.equation} aria-label="36 packs times 11 cards equals 396 cards in the original retail box"><span>36 <small>packs</small></span><b>×</b><span>11 <small>cards</small></span><b>=</b><span>396 <small>cards</small></span></div>
    </div>
    <p className={styles.credit}>Original eBay partner photographs, linked to their sources or clearly identified matching searches. The box is offered as sealed; its contents are not independently verified. We may earn a commission from qualifying purchases. <Link href="/affiliate-disclosure">Details</Link>.</p>
  </div>;
}
