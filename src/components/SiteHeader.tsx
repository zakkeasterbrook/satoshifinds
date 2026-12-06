"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { Arrow, XIcon } from "./Icons";
import { site } from "../lib/site";
import CardSearch from "./CardSearch";
import StorefrontAffiliateLink from "./StorefrontAffiliateLink";
import styles from "./SiteHeader.module.css";

type NavLink = { href: string; label: string; sections: string[] };

const links: NavLink[] = [
  { href: "/shop", label: "Shop", sections: ["/shop"] },
  { href: "/pokemon", label: "Pokémon", sections: ["/pokemon", "/pikachu", "/carddass", "/kfc", "/research/1998-kfc-pokemon"] },
  { href: "/one-piece", label: "One Piece", sections: ["/one-piece", "/luffy-files", "/research/1999-bandai-one-piece"] },
  { href: "/spongebob", label: "SpongeBob", sections: ["/spongebob"] },
  { href: "/sports-cards", label: "Sports Cards", sections: ["/sports-cards"] },
  { href: "/tools", label: "Tools", sections: ["/tools", "/data"] },
  { href: "/buying-guides", label: "Buying guides", sections: ["/buying-guides"] },
  { href: "/stories", label: "Reports", sections: ["/stories"] },
  { href: "/blog", label: "Blog", sections: ["/blog"] },
  { href: "/about", label: "About", sections: ["/about"] },
];

const giftGuideLink: NavLink = { href: "/gifts", label: "Gift guide", sections: ["/gifts"] };

export default function SiteHeader({ hiddenHrefs = [], showGiftGuide = false }: { hiddenHrefs?: string[]; showGiftGuide?: boolean }) {
  const pathname = usePathname();
  const hidden = new Set(hiddenHrefs);
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const open = menuPath === pathname;
  const close = () => setMenuPath(null);
  const active = (sections: string[]) => sections.some(section => pathname === section || pathname.startsWith(`${section}/`));

  return (
    <header className={`masthead wrap ${styles.header}`} onKeyDown={event => {
      if (event.key === "Escape" && open) { close(); toggle.current?.focus(); }
    }}>
      <Link href="/" className="brand" onClick={close}>
        <span className="brand-seal">s.</span>
        <span>satoshi finds<span className="brand-caption">RARE FINDS. REAL HISTORY.</span></span>
      </Link>
      <div className={styles.tools}>
        <StorefrontAffiliateLink className={styles.storefront} position="header-storefront" title="Paid link. We may earn a commission." ariaLabel="Shop Satoshi’s eBay picks (paid link, opens in a new tab)">
        <span className={styles.storefrontFull}>Shop Satoshi&rsquo;s eBay picks</span>
        <small className={styles.storefrontPaid}>Paid link</small>
      </StorefrontAffiliateLink>
      <div className={styles.tools}>
        <a className={styles.storefront} href={storefront.href} target="_blank" rel={storefront.rel} data-placement="site-header" title="Paid link. We may earn a commission." aria-label="Shop Satoshi’s eBay picks (paid link, opens in a new tab)">
          <span className={styles.storefrontFull}>Shop Satoshi&rsquo;s eBay picks</span>
          <span className={styles.storefrontShort} aria-hidden="true">eBay picks</span>
          <small className={styles.storefrontPaid}>Paid link</small>
        </a>
        <CardSearch />
        <button ref={toggle} className={styles.toggle} type="button" onClick={() => setMenuPath(open ? null : pathname)} aria-expanded={open} aria-controls="main-menu">
          {open ? "Close ×" : "Menu +"}
        </button>
        <nav id="main-menu" className={`${styles.nav} ${open ? styles.open : ""}`} aria-label="Main navigation">
          {(showGiftGuide ? [...links.slice(0, -1), giftGuideLink, links[links.length - 1]] : links).filter(link => !hidden.has(link.href)).map(link => <Link key={link.href} href={link.href} className={active(link.sections) ? styles.active : undefined} aria-current={pathname === link.href ? "page" : active(link.sections) ? "location" : undefined} onClick={close}>{link.label}</Link>)}
          <a className={styles.x} href={site.x} target="_blank" rel="noopener noreferrer" aria-label="Satoshi Finds on X"><XIcon /></a>
          <Link className={styles.support} href="/support" onClick={close}>Support <Arrow diagonal /></Link>
        </nav>
      </div>
    </header>
  );
}
