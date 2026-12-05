import { graders, money, rateSheets, type Grader } from "../lib/grading-rates";
import styles from "./GradingComparison.module.css";

export default function GradingRateTable({ name }: { name: string }) {
  const grader = graders.find(key => key === name);
  if (!grader) return null;
  const sheet = rateSheets[grader];
  return <div className={styles.sheet}>
    <div className={styles.tableScroll} role="region" tabIndex={0} aria-label={grader + " U.S. grading fees"}>
      <table><caption>{grader} · U.S. direct grading, December 4, 2026</caption>
        <thead><tr><th scope="col">Service</th><th scope="col">USD / card</th><th scope="col">{grader === "CGC" ? "Working days" : "Business days"}</th><th scope="col">{sheet.valueHeading}</th></tr></thead>
        <tbody>{sheet.tiers.map(tier => <tr key={tier.name}>
          <th scope="row">{tier.name}{tier.minimum && <small>{tier.minimum}-card minimum{tier.club ? " · Club members" : ""}</small>}{tier.soldOut && <small>Sold out at last check</small>}</th>
          <td>{money(tier.fee)}{tier.pricing === "cgc-unlimited" && " + 1% of FMV"}{tier.pricing === "psa-premium" && "+"}</td>
          <td>{tier.days}</td>
          <td>{tier.limit ? money(tier.limit) : valueLabel(grader)}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <a className={styles.source} href={sheet.url}>Check {grader}’s current rate card ↗</a>
  </div>;
}
function valueLabel(grader: Grader) {
  if (grader === "CGC") return "Unlimited";
  if (grader === "PSA") return "Over $250,000";
  return "Confirm at submission";
}
