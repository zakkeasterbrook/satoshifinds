import type { ReportMeta } from "../lib/reports";
import styles from "./ReportImageCredit.module.css";

export default function ReportImageCredit({ credit }: { credit: ReportMeta["imageCredit"] }) {
  if (!credit) return null;
  return <p className={styles.credit}>
    {credit.caption}{" "}
    <a href={credit.source_url} target="_blank" rel="noopener noreferrer">Photo source</a>{" · "}
    <a href={credit.license_url} target="_blank" rel="noopener noreferrer">Image license</a>.
  </p>;
}
