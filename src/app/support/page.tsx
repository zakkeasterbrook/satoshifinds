import type { Metadata } from "next";
import Link from "next/link";
import QRCode from "qrcode";

import DonationWallet from "../../components/DonationWallet";
import { Arrow } from "../../components/Icons";
import { pageMetadata } from "../../lib/page-metadata";

export const metadata: Metadata = pageMetadata({
  title: "Support the Research",
  description:
    "Every donation to Satoshi Finds goes toward buying and documenting collectibles. Help fund the next discovery with Bitcoin or Solana.",
  path: "/support",
});

const wallets = [
  {
    name: "Bitcoin",
    ticker: "BTC",
    network: "Bitcoin mainnet",
    address: "bc1qv3pd87j2wa25pdaaht0edvvqlm43au27rh0tp6",
    scheme: "bitcoin",
    color: "bitcoin",
  },
  {
    name: "Solana",
    ticker: "SOL",
    network: "Solana mainnet",
    address: "6gS5fq8f1rTTdCk2itBAauwETejHi6pW5R2Kkyp3vfFG",
    scheme: "solana",
    color: "solana",
  },
];

export default async function SupportPage() {
  const ready = await Promise.all(
    wallets.map(async (wallet) => {
      const uri = `${wallet.scheme}:${wallet.address}`;

      const qr = await QRCode.toDataURL(uri, {
        width: 464,
        margin: 3,
        errorCorrectionLevel: "M",
        color: {
          dark: "#203d30",
          light: "#ffffff",
        },
      });

      return {
        ...wallet,
        uri,
        qr,
      };
    }),
  );

  return (
    <main id="content">
      <section className="page-intro wrap support-intro">
        <p className="kicker">
          SUPPORT SATOSHI FINDS
        </p>

        <h1>
          Help fund
          <br />
          <em>the next discovery.</em>
        </h1>

        <p className="hero-deck">
          Every donation goes toward buying and documenting collectibles.
          Your support helps me get the actual objects in hand, examine the
          details, and share the history behind them.
        </p>

        <p className="hero-deck">
          A forgotten card. An unusual piece of packaging. A small detail
          that changes the story. Each find is a chance to photograph,
          research, and preserve something that deserves a closer look.
        </p>

        <div className="support-uses">
          <span>Buying specimens</span>
          <span>Photography &amp; scans</span>
          <span>Research &amp; documentation</span>
          <span>Public reports &amp; archives</span>
        </div>
      </section>

      <section
        className="wrap wallets"
        aria-label="Donate Bitcoin or Solana"
      >
        {ready.map((wallet) => (
          <DonationWallet
            key={wallet.ticker}
            {...wallet}
          />
        ))}
      </section>

      <section className="wrap support-thanks">
        <p className="kicker">
          ANY AMOUNT. NO OBLIGATION.
        </p>

        <h2>
          You help bring
          <br />
          the next story to light.
        </h2>

        <p>
          Satoshi Finds is an independent collecting and research project.
          I buy the objects, follow the evidence, and turn what I find into
          detailed records that other collectors can explore and build on.
          Donations help make more of that work possible.
        </p>

        <p>
          You can also help by sharing a report, contributing a scan,
          pointing me toward an original source, or catching something
          I missed. Thank you for being part of it.
        </p>

        <div className="actions">
          <Link
            className="button outline"
            href="/about#contribute"
          >
            Contribute to the record
            <Arrow />
          </Link>

          <Link
            className="text-link"
            href="/stories"
          >
            See the research
            <Arrow />
          </Link>
        </div>
      </section>
    </main>
  );
}