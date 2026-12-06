// The exact consent text shown on /submit. CONSENT_VERSION is stored on every
// submission and must match the image ledger's collector-submission
// consent_version (see PR #125). Bump it only together with that ledger.
export const CONSENT_VERSION = "2026-12-05";

export const CONSENT_TEXT = {
  site: "I took these photos or own the rights to them, and I grant Satoshi Finds a non-exclusive, perpetual, worldwide, royalty-free license to publish them on satoshifinds.org with credit, including on pages that carry ads and affiliate links.",
  platformsIntro: "Also OK to share them, with credit, on Satoshi Finds accounts on:",
  x: "X (Twitter)",
  instagram: "Instagram",
  facebook: "Facebook",
  showCertNumber: "OK to show the cert number publicly",
};

export const PLATFORMS = ["x", "instagram", "facebook"];
