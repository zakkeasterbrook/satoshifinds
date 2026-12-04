import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import guide from "../../../data/base-set/sealed-guide.json";
import ProductPhoto from "../ProductPhoto";
import styles from "./SealedProductGuide.module.css";

function Source({ id, children, className }: { id: string; children?: ReactNode; className?: string }) {
  const source = guide.sources.find((item) => item.id === id);
  return source ? <a href={source.url} target="_blank" rel="noopener noreferrer" className={className}>{children || source.label}</a> : null;
}

/** Original HTML/CSS plot; positions represent catalogue observations, never holo odds. */
function WeightPlot() {
  const { minimumGrams, maximumGrams } = guide.weightPlot;
  return <figure className={styles.weightPlot} aria-labelledby="sealed-weight-plot-title">
    <figcaption id="sealed-weight-plot-title">
      <strong>Five packs. Five recorded measurements.</strong>
      <span>Loose English first-edition boosters · grams</span>
    </figcaption>
    <div className={styles.axis} aria-hidden="true"><span>20.4 g</span><span>20.9 g</span><span>21.4 g</span></div>
    <ol className={styles.plotRows}>
      {guide.weightObservations.map((item, index) => {
        const position = (item.grams - minimumGrams) / (maximumGrams - minimumGrams) * 100;
        return <li key={item.id}>
          <div className={styles.plotLabel}><span><b>{String(index + 1).padStart(2, "0")}</b> {item.artwork}</span><strong>{item.reportedWeight}</strong></div>
          <div className={styles.plotTrack} aria-hidden="true">
            <span className={styles.plotMarker} style={{ "--marker-position": position + "%" } as CSSProperties} />
          </div>
        </li>;
      })}
    </ol>
    <p className={styles.plotNote}>Positions show recorded mass only. This selected sample defines no “light” or “heavy” boundary. Dates and original records appear below.</p>
  </figure>;
}

export default function SealedProductGuide() {
  const blister = guide.blisterObservation;
  return <section className={styles.guide} id="sealed-inspection" aria-labelledby="sealed-inspection-title" data-sealed-product-guide>
    <header className={styles.heading}>
      <p className={styles.eyebrow}>LOOK CLOSER · THE SEALED OBJECT</p>
      <h3 id="sealed-inspection-title">The wrapper, the seal<br />and the number on the scale.</h3>
      <p>Turn it over. Follow the folds. Keep the photographs and the measurements attached to the exact object. Each view answers a different question.</p>
      <nav className={styles.jumpLinks} aria-label="Sealed-product guide sections">
        <a href="#box-wrapping">Box wrapping</a>
        <a href="#pack-seals">Packs &amp; crimps</a>
        <a href="#pack-weights">Heavy &amp; light</a>
      </nav>
      <p className={styles.disclosure}>eBay photographs open their matching offer or product catalog. We may earn a commission from qualifying purchases. <Link href="/affiliate-disclosure">How our links work</Link>.</p>
    </header>

    <section className={styles.room} id="box-wrapping" aria-labelledby="box-wrapping-title">
      <div className={styles.roomHeading}>
        <span className={styles.chapter} aria-hidden="true">01</span>
        <div><p className={styles.eyebrow}>THE BOX</p><h4 id="box-wrapping-title">Six faces. One object.</h4></div>
      </div>
      <p className={styles.intro}>Ask for all six faces, then closer views of the wrap’s seams, corner folds and any tears or holes. Include the edition printing and the cardboard beneath. Keep that survey attached to the same physical box.</p>
      <div className={styles.faces} aria-label="The six box faces to photograph">
        {guide.boxInspection.faces.map((face, index) => <span key={face}><b>{index + 1}</b>{face}</span>)}
      </div>
      <div className={styles.boxPhotos}>
        {guide.boxSpecimens.map((item) => <article className={styles.specimen} key={item.photoId}>
          <p className={styles.specimenLabel}>{item.specimen}</p>
          <h5>{item.title}</h5>
          <ProductPhoto id={item.photoId} placement={"base-set-sealed-" + item.photoId} showDisclosure={false} captionMode="details" linkLabel="Open this exact eBay source" className={styles.boxPhoto} />
          <p>{item.observation}</p>
        </article>)}
      </div>
      <p className={styles.objectScope}><strong>Two separate boxes.</strong> These are different sellers’ specimens, not multiple views of one authenticated box. A matching appearance does not transfer another object’s provenance.</p>
      <aside className={styles.sourcePanel}>
        <div><p className={styles.eyebrow}>SEE THE DOCUMENTED AUCTION OBJECTS</p><h5>Open Heritage’s full box photographs</h5><p>Explore the auction’s photo viewer and its object-specific shrinkwrap and condition description. These are separate boxes again.</p></div>
        <div className={styles.sourceButtons}>
          <Source id="heritage-box-2026">View box 7459-36071 &amp; full photographs <span aria-hidden="true">↗</span></Source>
          <Source id="heritage-box-2024">View box 7362-36059 &amp; full photographs <span aria-hidden="true">↗</span></Source>
        </div>
      </aside>
      <details className={styles.notes}>
        <summary>What the wrap alone cannot establish</summary>
        <div>
          <p>Heritage describes original shrinkwrap on its documented examples. The seller’s “factory sealed” description on a different offer is a separate claim that needs its own evidence. <Source id="heritage-box-2026">Read the documented box record</Source>.</p>
          <p>No reviewed factory document establishes a universal shrinkwrap-logo rule, precise seam or perforation pattern, original first-edition box dimensions, or a correct sealed-box weight. The Wizards logo printed on a wrapper’s reverse is a different feature from anything on a box’s outer film.</p>
        </div>
      </details>
    </section>

    <section className={styles.packRoom} id="pack-seals" aria-labelledby="pack-seals-title">
      <div className={styles.roomHeading}>
        <span className={styles.chapter} aria-hidden="true">02</span>
        <div><p className={styles.eyebrow}>THE PACK</p><h4 id="pack-seals-title">Read both ends. Then the back.</h4></div>
      </div>
      <div className={styles.packLayout}>
        <article className={styles.packSpecimen}>
          <p className={styles.specimenLabel}>{guide.packPhoto.label}</p>
          <ProductPhoto id={guide.packPhoto.photoId} placement="base-set-sealed-hanging-unlimited" showDisclosure={false} captionMode="details" linkLabel="Open the matching eBay catalog" className={styles.packPhoto} />
          <p><strong>Look at the actual wrapper.</strong> The hanging hole, extended top crimp and shorter bottom crimp are visible. Its upper red banner and absent edition circle identify the pictured Unlimited layout.</p>
        </article>
        <div className={styles.packExplanation}>
          <p className={styles.intro}>Request the whole front and reverse, both crimps, rear seam and corners. A crease describes condition; a familiar design identifies a wrapper style. Assess the seal’s originality separately.</p>
          <dl className={styles.termList}>
            {guide.terms.map((item) => <div key={item.term}><dt>{item.term}</dt><dd>{item.meaning}</dd></div>)}
          </dl>
          <p className={styles.sourceLine}><Source id="psa-pack-guide">See PSA’s wrapper and long-pack classifications</Source>. A long hanging format is not a synonym for a Shadowless long-crimp pack.</p>
          <aside className={styles.holeNote}>
            <strong>A tiny hole needs context.</strong>
            <p>PSA’s foil/plastic PSA 9 criteria can allow a minor crimp hole or side vent holes when eye appeal is not adversely affected. A hole alone cannot settle whether a pack was resealed. <Source id="psa-pack-standards">Read the pack standards</Source>.</p>
          </aside>
          <p className={styles.sourceLine}>PSA examines originality and seal integrity. The pack grade describes packaging condition; it does not grade the unseen cards or guarantee the contents described for an opaque wrapper. <Source id="psa-pack-grading">What pack grading covers</Source>.</p>
        </div>
      </div>
      <div className={styles.referenceHeader}><h5>See the real crimp differences.</h5><p>Open the complete 1600 × 1200 source photographs in a new tab.</p></div>
      <div className={styles.references}>
        {guide.referencePhotos.map((item) => <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer">
          <span className={styles.referenceLabel}>PSA · FULL PHOTOGRAPH</span>
          <strong>{item.name}</strong>
          <span>{item.cue}</span>
          <b>Open original photograph <span aria-hidden="true">↗</span></b>
        </a>)}
      </div>
      <p className={styles.referenceScope}>PSA considers its Shadowless long-crimp category more likely to contain Shadowless cards than the short-crimp category, without a percentage or contents guarantee. The pictured hanging Unlimited wrapper above is a separate specimen. <Source id="psa-pack-guide">Read the guide beside the photographs</Source>.</p>
    </section>

    <section className={styles.weightRoom} id="pack-weights" aria-labelledby="pack-weights-title">
      <div className={styles.roomHeading}>
        <span className={styles.chapter} aria-hidden="true">03</span>
        <div><p className={styles.eyebrow}>HEAVY &amp; LIGHT</p><h4 id="pack-weights-title">A measurement needs a story.</h4></div>
      </div>
      <p className={styles.intro}>Which pack was weighed? What else was on the scale? These auction records give measurements of individual specimens. No universal 21 g holo threshold is established here, and none of these records supplies an opened holo result.</p>
      <WeightPlot />
      <div className={styles.weightTable}>
        <table>
          <caption>Five selected Heritage catalogue observations. All are loose English first-edition boosters. The three entries from lot 7457-36128 belong to one group.</caption>
          <thead><tr><th scope="col">Pictured artwork</th><th scope="col">Reported mass</th><th scope="col">Dated original record</th></tr></thead>
          <tbody>{guide.weightObservations.map((item, index) => <tr key={item.id}>
            <th scope="row"><span className={styles.rowNumber}>{String(index + 1).padStart(2, "0")}</span>{item.artwork}<span className={styles.tableFormat}>{item.format}</span></th>
            <td data-label="Reported mass"><strong>{item.reportedWeight}</strong></td>
            <td data-label="Original record"><Source id={item.sourceId}><time dateTime={item.recordDate}>{item.dateLabel}</time><span className={styles.lot}>Lot {item.lot} ↗</span></Source></td>
          </tr>)}</tbody>
        </table>
      </div>
      <aside className={styles.blister}>
        <div><p className={styles.eyebrow}>A DIFFERENT PACKAGED OBJECT</p><h5>Charizard in a blister</h5><p>{blister.scope}</p></div>
        <div className={styles.blisterValue}><strong>{blister.reportedWeight}</strong><Source id={blister.sourceId}><time dateTime={blister.recordDate}>{blister.dateLabel}</time><span>Lot {blister.lot} ↗</span></Source></div>
      </aside>
      <p className={styles.measurementScope}><strong>Catalogue observations, not a factory specification.</strong> These five measurements are not an accepted range, production tolerance or authentication test. They were reported by Heritage, not measured by Satoshi Finds. The eBay photos elsewhere in this exhibit show different objects.</p>
      <details className={styles.notes}>
        <summary>What to ask for with a pack-weight claim</summary>
        <div><ol>{guide.measurementScope.recommendedRecord.map((item) => <li key={item}>{item}</li>)}</ol></div>
      </details>
    </section>
    <footer className={styles.footer}>
      <p>Source review: <time dateTime={guide.reviewedAt}>December 3, 2026</time>. Photo details preserve each image’s exact source and scope.</p>
      <a href="#wrapper-printings">Return to the wrapper-printing comparison ↑</a>
    </footer>
  </section>;
}
