import Link from "next/link";
import PrintingPreview from "./PrintingPreview";
import { files } from "../../lib/luffy";
import styles from "./Luffy.module.css";

const comparisons = [
  {code:"ST01-001",title:"The red starter Leader",text:"Five life, 5,000 power and a red frame identify this Leader. The file also includes a Super Pre-Release first-edition issue and the individually numbered prize Bandai offered at Deck Limited Battles. A photograph of the marking matters."},
  {code:"OP01-003",title:"The red/green Romance Dawn Leader",text:"This Luffy also has 5,000 power. The four life, dual colors and OP01-003 number distinguish it from the five-life red starter. The file groups the artworks recorded for this Leader."},
  {code:"P-001",title:"One promo number, several distributions",text:"The red Character costs six and has 7,000 power. Among its English issues are the Super Pre-Release participation card and a silver-foil champion version. The event page and the two images let you check the distinction."},
  {code:"ST01-012",title:"A starter number in a booster",text:"Bandai also lists this red, 6,000-power Character in later booster products. An ST prefix can survive a reprint. Read the specific product entry before describing a copy as a starter-deck pull."},
  {code:"OP05-119",title:"Gear 5 and the purple 12,000-power Luffy",text:"This secret-rare Character costs ten. The archive records both Awakening of the New Era and later products under this number. Open the image for the exact version before identifying a parallel."},
];

export default function ModernComparisons() {
  const index=files();
  return <section className={styles.block} id="modern-files"><header className={styles.sectionHeader}><div><p className={styles.label}>Bandai · ONE PIECE CARD GAME</p><h2>Five modern Luffys worth comparing</h2></div></header>
    <div className={styles.modernGrid}>{comparisons.map(item=>{
      const slug="bandai-"+item.code.toLowerCase(), file=index.get(slug);
      if(!file)return null;
      const english=file.records.find(r=>r.language==="English"&&r.scan);
      return <article key={slug}><p className={styles.label}>{item.code}</p><h3><Link href={"/luffy-files/cards/"+slug}>{item.title}</Link></h3><p>{item.text}</p><PrintingPreview number={item.code}/><div><Link href={"/luffy-files/cards/"+slug}>Compare {file.records.length} records →</Link>{english && <a href={english.scan} target="_blank" rel="noopener noreferrer">Bandai image ↗</a>}</div></article>;
    })}</div></section>;
}
