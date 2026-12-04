type ReferenceBook = {
  title: string;
  home: string;
  pdf: string;
  edition: string;
};

export type BookReference = {
  book: ReferenceBook;
  number: number;
  title: string;
  description: string;
  scan: { path: string; width: number; height: number; alt: string; credit: string };
  details: { title: string; text: string }[];
  sources: { label: string; href: string }[];
};

const pokemonBook: ReferenceBook = {
  title: "Before the Booster",
  home: "/carddass",
  pdf: "/before-the-booster/Before_the_Booster_satoshi.pdf",
  edition: "First public edition, October 2026",
};

const onePieceBook: ReferenceBook = {
  title: "1999 One Piece: The First Bandai Cards",
  home: "/research/1999-bandai-one-piece",
  pdf: "/_projects/1999-bandai-one-piece/assets/SatoshiFinds_1999_OnePiece_Bandai_Report.pdf",
  edition: "Research edition 4, October 8, 2026",
};

export const pikachuIdentification: BookReference = {
  book: pokemonBook,
  number: 7,
  title: "How to identify Bandai’s 1996 Pikachu No. 025",
  description: "Pikachu’s 025 is its species number. Page 7 of Before the Booster shows where to find it and how the two circular charts and Bandai maker line help identify the reverse.",
  scan: {
    path: "/archive/carddass/pages/007.webp", width: 1548, height: 2189,
    alt: "Page 7 pairs a red Pikachu front bearing 025 with a reverse showing two circular charts. The photographs show different copies.",
    credit: "Page and annotations by Satoshi. The front and reverse photographs show different copies used to compare the design.",
  },
  details: [
    { title: "Read the front", text: "Look just above Pikachu’s ears for the small black panel marked 025. Bandai used this number to identify the Pokémon species. Both the red-front and green-front Pikachu appear in Part 1." },
    { title: "Turn the card over", text: "Find Pikachu’s Japanese name, the two circular charts and the small BANDAI 1996 MADE IN JAPAN line. Compare their positions with the archived reverse photograph. Together these details help distinguish the Carddass design from other Pocket Monsters products." },
    { title: "What the comparison establishes", text: "Page 7 illustrates a design using two separate specimens. Matching these features helps identify a series. Authenticating a particular copy requires further evidence about that physical card." },
  ],
  sources: [
    { label: "Red-front Pikachu photograph and reverse provenance (P003)", href: "/pikachu/P003" },
    { label: "Green-front Pikachu photograph and reverse provenance (P002)", href: "/pikachu/P002" },
    { label: "No. 025 in the Carddass catalog", href: "/carddass/025" },
  ],
};

export const onePieceReferences: BookReference[] = [
  {
    book: onePieceBook,
    number: 12,
    title: "How Bandai sold the first 1999 One Piece cards",
    description: "Bandai’s November 1999 First Stage vending display offered four cards for ¥100. Its printed checklist advertised 42 designs, including six prism designs.",
    scan: {
      path: "/_projects/1999-bandai-one-piece/assets/pages/012.webp", width: 1500, height: 2000,
      alt: "Page 12 reproduces the First Stage vending display beside notes on its four-card purchase and the mix of character, reversal and prism designs.",
      credit: "Original printed Bandai display. Scan via Grand Line Wiki and OnePieceCollection.fr, with the source watermark retained. Page and annotations by Satoshi.",
    },
    details: [
      { title: "What ¥100 bought", text: "The display pictured on page 12 advertises a four-card assortment from a Carddass vending machine. The printed display code is 751293-0074328-100. The product chronology places First Stage in November 1999." },
      { title: "How the checklist adds up", text: "The lower panel lists 34 character cards and eight reversal cards, giving 42 designs in all. The six prism designs are included in those 42. A customer buying four cards was buying a selection from this checklist." },
      { title: "Which numbers are still unknown?", text: "Counting prism designs establishes the size of the checklist. The odds of receiving a prism depend on how Bandai loaded the machines. The research did not recover a verified insertion rate, production total or exact nationwide first-sale day." },
    ],
    sources: [
      { label: "Original First Stage vending display scan", href: "https://grandlinewiki.net/images/tcg/hyperbattle/1ststagelg.png" },
      { label: "Japanese product chronology at Card Check Box", href: "https://cardcheckbox.com/a06a-bandai-2/chb-onepiece.html" },
      { label: "First Stage catalog and promotional releases", href: "/research/1999-bandai-one-piece#catalog" },
    ],
  },
  {
    book: onePieceBook,
    number: 23,
    title: "1999 Bandai Luffy cards C01 and C02 compared",
    description: "Bandai’s First Stage C01 and C02 both show Luffy. C01 has a prism finish and 500 power. C02 has a normal finish and 250 power. Page 23 shows both fronts.",
    scan: {
      path: "/_projects/1999-bandai-one-piece/assets/pages/023.webp", width: 1500, height: 2000,
      alt: "Two Luffy fronts appear on page 23. The upper C01 card has a printed power of 500 and the lower C02 card has a printed power of 250.",
      credit: "Front scans from Grand Line Wiki. Card artwork and design belong to the One Piece and Bandai rights holders. Page and identifications by Satoshi.",
    },
    details: [
      { title: "C01 · Future Pirate King", text: "Find 500 in the lower-right circle. This prism character card carries the subtitle 未来の海賊王, rendered here as “Future Pirate King.” The power, finish and printed title together identify the design." },
      { title: "C02 · Gomu Gomu no Pistol", text: "The second character card shows 250 in the power circle and has a normal finish. Its Japanese subtitle is ゴムゴムの銃. Both cards belong to the same November 1999 First Stage vending set." },
      { title: "Compare the right specimen", text: "Page 23 compares the fronts. For a front and back photographed together, the separate C01 record links to PSA specimen 148671360. For a C02 offered for sale, the seller’s own reverse photograph is the evidence for that copy’s condition." },
    ],
    sources: [
      { label: "C01 archive record and paired specimen photographs", href: "/research/1999-bandai-one-piece/cards/c01" },
      { label: "C02 archive record and source scan", href: "/research/1999-bandai-one-piece/cards/c02" },
      { label: "Grand Line Wiki C01 catalog entry", href: "https://grandlinewiki.net/tcg/hyperbattle/c01.html" },
      { label: "Grand Line Wiki C02 catalog entry", href: "https://grandlinewiki.net/tcg/hyperbattle/c02.html" },
    ],
  },
];

export function bookReferencePath(page: BookReference) {
  return `${page.book.home}/pages/${page.number}`;
}
