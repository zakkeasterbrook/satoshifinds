import Link from "next/link";
import { ebayLink, ebaySoldLink, withEbayPlacement } from "../lib/affiliates";
export default function EbayLink({query}:{query:string}) {
 const placement=`record-${query}`;
 const active=withEbayPlacement(ebayLink(query),`${placement}-active`);
 const sold=withEbayPlacement(ebaySoldLink(query),`${placement}-sold`);
 return <div className="ebay-link"><a className="button outline" href={active.href} target="_blank" rel={active.rel} data-growth="marketplace_active">Browse available listings</a><a className="button outline" href={sold.href} target="_blank" rel={sold.rel} data-growth="marketplace_sold">Compare sold results</a><small>Match the exact version and condition. A sold result can hide an accepted Best Offer; check the transaction evidence. {active.affiliate&&<>Affiliate links: we may earn a commission if you buy. <Link href="/affiliate-disclosure">Details</Link>.</>}</small></div>
}
