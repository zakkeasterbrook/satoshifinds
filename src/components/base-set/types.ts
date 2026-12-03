export type MuseumLink = { href: string; rel: string; affiliate: boolean };

export type MuseumPhoto = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  link: MuseumLink;
};

export type MuseumCard = {
  number: number;
  name: string;
  rarity: string;
  type: string;
  category: string;
  illustrator?: string;
  hp?: number;
  stage?: string;
  level?: string;
  nationalPokedexNumbers?: number[];
  evolvesFrom?: string;
  attacks?: { name: string; damage?: string | number; cost?: string[]; energyCost?: number }[];
  powers?: { name: string; type: string }[];
  weaknesses?: { type: string; value: string }[];
  resistances?: { type: string; value: string }[];
  retreatCost?: string[];
  convertedRetreatCost?: number;
  mechanicsSourceUrl?: string;
  mechanicsNote?: string;
  note: string;
  photo?: MuseumPhoto;
  referenceUrl: string;
  buy: MuseumLink;
  sold: MuseumLink;
};

export type MuseumChapter = { id: string; label: string };
