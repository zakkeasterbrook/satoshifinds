import widgetData from "../../../data/luffy-widgets.json";
import styles from "./Luffy.module.css";

type Widget = { url: string; creditUrl: string; label: string };
const widgets: Record<string,Widget> = widgetData;

export default function PrintingPreview({number}:{number:string}) {
  const entry = widgets[number];
  if (!entry) return null;
  return <figure className={styles.printPreview}>
    <iframe src={entry.url} title={entry.label+" from Card Prices"} width={340} height={168} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" />
    <figcaption>One example printing for {number}. Image and market quote from <a href={entry.creditUrl} target="_blank" rel="noopener noreferrer">Card Prices</a>. Individual release images are linked in the card file.</figcaption>
  </figure>;
}
