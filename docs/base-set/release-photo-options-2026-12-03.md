# Release photography: verified options and remaining gaps

Reviewed December 3, 2026. This handoff adds four records to `data/product-photos.json`; it does not change any public component or article. The approved-image rules are in `docs/IMAGE-PLAYBOOK.md`.

## Ready for the museum

The strongest immediate improvement is the clear 640-pixel Starter Set front. The three-quarter box is a better object view but remains a 225-pixel partner thumbnail. The Unlimited Charizard photograph provides a genuinely larger reference for the upper-banner layout, a long top crimp, hanging hole and short bottom crimp; it must stay explicitly labeled Unlimited. The two Starter Set examples are related Base Set products, not proof of first-edition cards or release-week stock.

| New registry ID | Native dimensions | Use | Source / matching destination |
|---|---:|---|---|
| `base1-package-booster-box-three-quarter` | 169 × 225 | Angled physical box; yellow front, red Charizard side; no seal or contents guarantee. | [Exact source](https://www.ebay.com/itm/860047036523) |
| `base1-package-starter-set-contents` | 126 × 225 | Opened carton, card stacks and printed materials; completeness is not established. | [Exact source](https://www.ebay.com/itm/880125665775) |
| `base1-package-starter-set-catalog` | 640 × 640 | Clear front of the English two-player Starter Set carton; retail sticker is not an MSRP source. | [Exact source](https://www.ebay.com/p/1601884016) |
| `base1-package-unlimited-charizard-catalog` | 326 × 640 | Unlimited comparison; no edition circle; long top crimp and hanging hole. Not a Shadowless-content guarantee. | [Exact source](https://www.ebay.com/p/5003305846) |

### Exact image URLs and byte identity

All four original images were inspected at native resolution. No inferred high-resolution URL, resizing, crop, retouching or AI alteration was used. These records retain their original remote image URLs; the scratch review copies are not public website assets.

**`base1-package-booster-box-three-quarter`**

- Image: https://i.ebayimg.com/images/g/auQAAeSwZDtq0OKN/s-l225.jpg
- SHA-256: `91f3fd91ce345e57be70015002616bf7f8245b0f5016097c6925ecf4022e90f2`
- File size: 18116 bytes

**`base1-package-starter-set-contents`**

- Image: https://i.ebayimg.com/images/g/D4gAAeSwsMNq~Bai/s-l225.jpg
- SHA-256: `15e703b5a338c51e2bda9eff0be5a9ceae1bbb7bff73de9ca49e5a5da83fc069`
- File size: 8954 bytes

**`base1-package-starter-set-catalog`**

- Image: https://i.ebayimg.com/images/g/AlYAAOSwZKBg3GJy/s-l640.jpg
- SHA-256: `80e160be6b2c7568d5aa8c477e106f04e1359289667f88ea62ac08c38a36f9e0`
- File size: 48225 bytes

**`base1-package-unlimited-charizard-catalog`**

- Image: https://i.ebayimg.com/images/g/M-oAAOSw6-djyRpn/s-l640.png
- SHA-256: `121fd35e716b56c0aeebd80f7cfd242a0782778b6e36880495efdf5ba7f91f72`
- File size: 607721 bytes

## Permission and identity evidence

For the two listing photographs, `docs/base-set/evidence/epn-packaging-candidates.json` records the original eBay Partner Network Smart Placements preview query, item ID, title and image URL. The box query was `1999 Pokemon Base Set 1st edition booster box English`; the starter query was `1999 Pokemon Base Set 2 player starter set`. The reviewed local originals have the same hashes now recorded in the registry. Neither listing title establishes a verified factory seal.

For the two catalog photographs, the canonical public eBay product page explicitly separated an image labeled **Stock photo** from the featured seller’s own pictures. The Stock photo link was followed, and the exact returned image URL was downloaded and visually inspected. The source pair, ePID, label and review date are recorded in each new `stockPhotoEvidence` field.

| Catalog | Observed evidence | Subject check |
|---|---|---|
| [1601884016](https://www.ebay.com/p/1601884016) | Canonical catalog page, Stock photo label and the `AlYAAOSwZKBg3GJy/s-l640.jpg` link; product data identifies Base Set, English and MPN 6057. | The photograph is the blue Starter Set carton, not any of the seller-specific reverse/side pictures. |
| [5003305846](https://www.ebay.com/p/5003305846) | Canonical catalog page, Stock photo label and the `M-oAAOSw6-djyRpn/s-l640.png` link; product data identifies Base Set, English and WOC06158. | The photograph is a Charizard Unlimited wrapper. The separate featured Blastoise-on-scale photograph is not included in this permission record. |

These images use the existing EPN catalog/tool-image exception, not a Creative Commons license or a general editorial/social-art license. Display the supplied photograph unmodified, within its native dimensions, through the approved product renderer and matching destination. A stock photo does not prove the condition, completeness, language or printing of any individual offer appearing in the catalog. Inspect the exact offer before buying.

Permission framework: [eBay Partner Network image guidance](https://partnerhelp.ebay.com/helpcenter/s/article/What-Pictures-Images-Graphics-Can-I-Use?language=en_US), as recorded in the playbook and registry.

## Real full-size wrapper photographs: external references

[PSA’s pack variation guide](https://www.psacard.com/info/tcg-pack-guide/pokemon) supplies real wrapper photographs for the comparison exhibit. Every exact URL below returned a 1600 × 1200 image in this review. These are external viewing references, not approved copied or hotlinked gallery assets; no commercial republication permission was established. Existing `data/base-set/wrapper-guide.json` already records each URL and its rights status.

| Actual scope | Full reference photograph |
|---|---|
| True first edition | [Open full photograph](https://images.ctfassets.net/l40e281thfxr/2BEI2GCunw6uo1CsUyo8N5/2086fbe6f5522c265b3b6e2edb572161/1999_Base_1st_Edition.jpg?fm=webp&q=80) |
| Ordinary Unlimited | [Open full photograph](https://images.ctfassets.net/l40e281thfxr/2yCvCa7fM8vLIXDdse86NE/b1879781a9e54c471abf86195487b791/1999_Base_Thick_Font.jpg?fm=webp&q=80) |
| Unlimited first-edition stamp error | [Open full photograph](https://images.ctfassets.net/l40e281thfxr/2JveSxaLoa71h8AoCBSC3U/83e15e4dac4a6f032895834a3dc3f0df/1999_Base_1st_Edition_Stamp_Error.jpg?fm=webp&q=80) |
| Unlimited black-triangle correction | [Open full photograph](https://images.ctfassets.net/l40e281thfxr/2giMPkzjzQAd8R6Ll8zCK1/d5b80e39a4604c96e0f50a0887719435/1999_Base_1st_Edition_Black_Triangle_Error.jpg?fm=webp&q=80) |
| Shadowless long crimp | [Open full photograph](https://images.ctfassets.net/l40e281thfxr/5VgTtGKxHpEgd4zMxp8IX5/cf61d51b6766836fc6c758004a7bf41b/1999_Base_Long_Crimp.jpg?fm=webp&q=80) |
| Shadowless short crimp | [Open full photograph](https://images.ctfassets.net/l40e281thfxr/6nRhyoRTLKZ4r4GSPVvIr9/6fe2268da2bde50ad83831e44cdad889/1999_Base_Short_Crimp.jpg?fm=webp&q=80) |
| Unlimited thin font | [Open full photograph](https://images.ctfassets.net/l40e281thfxr/3AtVZlXBWxyulR510CyuUs/e2af7fcf7e18517893b6c70dee0d23a5/1999_Base_Unlimited_Thin_Font.jpg?fm=webp&q=80) |
| Unlimited 1999–2000 wrapper reverse | [Open full photograph](https://images.ctfassets.net/l40e281thfxr/6pprIsrpwlnEl2OqHfFw1b/d401968a37d38841ae37587d407520b2/1999_Base_Unlimited_1999-2000.jpg?fm=webp&q=80) |

Keep the Unlimited long-top-crimp catalog image distinct from PSA’s named Shadowless long/short-crimp specimens. The crimp length alone does not establish hidden contents. The PSA photographs also offer a better view of wrapper seams and reverse legal details than the available 225-pixel partner thumbnails.

## Existing coverage and limits

The approved registry already covers Charizard, Blastoise and Venusaur first-edition wrapper art, a Starter Set and all four original theme decks (Blackout, Brushfire, Overgrowth and Zap!). Those approved first-edition pack images remain 169 × 225, 163 × 225 and 148 × 225 pixels respectively. No better licensed or verified catalog photograph of those three exact English first-edition artworks was established during the bounded search. No correct first-edition box catalog Stock photo or short-crimp catalog Stock photo was established either.

Catalog searches found [Overgrowth ePID 1600105570](https://www.ebay.com/p/1600105570), but the observed canonical page contained seller pictures without a Stock photo label. Its pictures were therefore not added. Product-rating links from differently named theme-deck offers led to this same generic catalog record; a rating link is not identity or image-permission evidence.

Another Starter Set catalog, [ePID 1800660646](https://www.ebay.com/p/1800660646), explicitly links a Stock photo at `https://i.ebayimg.com/images/g/7ssAAOSwDIZfPQQB/s-l640.jpg`. The image request returned HTTP 503 during local verification, so its native size and byte identity were not verified and no record was added. It is a follow-up candidate, not an approved image in this handoff.

The approved-image finder returned zero commercially reusable candidates for `pokemon base set booster pack` and `pokemon 1999 booster box`. Two potentially useful Flickr photographs were inspected and rejected for embedded reuse because their pages state All Rights Reserved: [DrumStyx122 theme-deck display](https://www.flickr.com/photos/drumstyx122/1601520329/) and [John Franklin’s nine Base Set packs](https://www.flickr.com/photos/95142809@N03/12198261236/). The former is a later retail display, not a 1999 launch photograph. No permission request was sent.

Bulbagarden, auction houses and ordinary seller photographs were not treated as free commercial sources. External source links can still show readers the legitimate documentary images while owned or expressly licensed replacements are obtained.

## Verification

`npm run products:check` passed after the four additions:162 approved records, 24 catalog and 138 tool-listing records; 24 article gallery blocks validated. No previous registry record was changed. Only these four IDs were added, with source, scope, exact destination, native dimensions, image byte size, SHA-256 and permission evidence.
