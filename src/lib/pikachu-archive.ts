import archive from "../data/pikachu/archive.json";

/** Slim record used by the interactive archive. Sources and history stay on the individual record page. */
export type ArchiveBack = {
  image: string;
  width: number;
  height: number;
  rotation?: number;
  crop?: number[];
  kind: "paired" | "variant-reference" | "design-reference";
  note: string;
};

export type ArchiveCard = {
  id: string;
  year: number;
  title: string;
  date: string;
  language: string;
  kind: string;
  note: string;
  variants: string[];
  width: number;
  height: number;
  thumbnail: string;
  image: string;
  imageRotation?: number;
  timelineRole?: string;
  back?: ArchiveBack | null;
};

export const archiveCards = archive.cards as ArchiveCard[];
export const archiveMarketingCard = archive.marketing as ArchiveCard;
export const archiveYearNotes = archive.yearNotes as Record<string, string>;
export const archiveCoverageLabel = archive.coverageLabel;
