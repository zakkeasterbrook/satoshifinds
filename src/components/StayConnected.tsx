import Link from "next/link";
import { site } from "../lib/site";
import { Arrow } from "./Icons";
export default function StayConnected() {
  return <section className="stay-connected wrap"><div><p className="kicker">THE NEXT GOOD FIND</p><h2>Stay curious.<br /><em>Stay in the loop.</em></h2></div><div><p>New research, overlooked details, and the occasional rabbit hole. Follow along as the archive grows.</p><div className="actions"><a className="button primary" href={site.newsletter || site.x} target="_blank" rel="noopener noreferrer">{site.newsletter ? "Join the mailing list" : "Follow @satoshifinds"} <Arrow diagonal /></a><Link className="text-link" href="/support">Support independent research <Arrow /></Link></div></div></section>;
}
