export type MuseumLink = { href: string; rel: string; affiliate: boolean };

export type MuseumPhoto = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  search?: boolean;
  link: MuseumLink;
};

export type MuseumCard = {
  catalogSearchQuery?: string;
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
  tcgplayer: MuseumLink;
  affiliateSlug: string;
  searchQuery: string;
};

export type MuseumChapter = { id: string; label: string };

export type CardLearningRecord = {
  number: number;
  name: string;
  category: string;
  summary: string;
  effect?: string;
  attacks: { name: string; explanation: string }[];
  powers: { name: string; explanation: string }[];
  watchFor: string;
  sourceUrls: string[];
  sourceNotes?: string[];
};
