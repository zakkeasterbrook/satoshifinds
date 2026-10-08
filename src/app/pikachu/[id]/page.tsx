import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pikachu Card Timeline & Archive | Satoshi Finds',
  description:
    'Explore Pikachu cards, stickers, telephone cards and cameos from 1995–2000 with source photographs, variant notes and chronological SVG timelines.',
  alternates: {
    canonical: 'https://www.satoshifinds.org/pikachu',
  },
};

export default function PikachuPage() {
  return (
    <main
      style={{
        width: '100%',
        minHeight: '100dvh',
        background: '#f4f1e7',
      }}
    >
      <iframe
        src="/archive/pikachu/index.html"
        title="Satoshi Finds — Pikachu archive, 1995–2000"
        style={{
          display: 'block',
          width: '100%',
          height: '100dvh',
          border: 0,
        }}
        allowFullScreen
      />
      <noscript>
        <a href="/archive/pikachu/index.html">
          Open the Pikachu archive
        </a>
      </noscript>
    </main>
  );
}