// The exact consent text shown on /submit. Bump CONSENT_VERSION whenever any
// of these strings change; each stored submission records the version it saw.
export const CONSENT_VERSION = "sf-submit-consent-2026-12-06.1";

export const CONSENT_TEXT = {
  site: "I took these photos or own the rights to them, and I grant Satoshi Finds a non-exclusive, perpetual, worldwide, royalty-free license to publish them on satoshifinds.org with credit, including on pages that carry ads and affiliate links.",
  platformsIntro: "Also OK to share them, with credit, on Satoshi Finds accounts on:",
  x: "X (Twitter)",
  instagram: "Instagram",
  facebook: "Facebook",
  showCertNumber: "OK to show the cert number publicly",
};

export const PLATFORMS = ["x", "instagram", "facebook"];
