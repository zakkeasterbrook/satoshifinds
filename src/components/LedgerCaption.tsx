type LedgerCredit = {
  kind: string;
  caption: string;
  credit?: string;
  house?: string;
  lot_url?: string;
};

export default function LedgerCaption({ entry }: { entry: LedgerCredit }) {
  if (entry.kind === "auction-credited" && entry.lot_url) {
    return (
      <a href={entry.lot_url} target="_blank" rel="nofollow noopener">
        {entry.credit || entry.caption}
      </a>
    );
  }
  if (entry.kind === "official-card-image" || entry.kind === "collector-submission" || entry.kind === "official-product-render") {
    return <>{entry.credit || entry.caption}</>;
  }
  return <>{entry.caption}</>;
}
