# Christmas gift commerce release checks

Reviewed guidance: December 2, 2026. Scope: the eight researched gift recommendations and their product images, outbound links, disclosures and claims. The table below defines checks to perform; it is not a record that those checks have passed.

## Exact products

For each row, match the visible name, image, contents, destination query and any provider-rendered offer to the same product. Product evidence is recorded in [the product research](research-christmas-products-2026-12-02.md).

| Product | Mismatch to exclude |
| --- | --- |
| 30th Celebration Elite Trainer Box, standard edition | Pokémon Center edition with different contents; empty box; case quantity |
| 30th Celebration Mini Tin | Empty tin; display case; implication that one purchase contains all pictured designs |
| 30th Celebration Booster Bundle | Loose packs, empty bundle box or a full display instead of six sealed packs |
| 30th Celebration Sylveon ex Box | Sylveon ex tin, single promo card or unrelated Sylveon collection |
| 30th Celebration Greninja ex Box | Greninja ex tin, individual card or Mega Greninja League Battle Deck |
| 30th Celebration Binder Collection | Binder alone; unverified US availability; a UK date presented as a US street date |
| Battle Academy (2024) | 2020 or 2022 packaging; incomplete decks; different featured characters |
| Mega Greninja ex League Battle Deck | Older Greninja deck; individual Mega Greninja card; code-only offer |

All eight require an English-language/region check. Keep 2026 **30th Celebration** separate from the 2021 **Celebrations** expansion. Search filters help navigation but do not certify the returned listings.

## Product photos and clicks

- [ ] Each displayed photo has recorded permission for the actual commercial use, with its source, rights holder, terms, retrieval date and any permitted changes. An image URL or affiliate link alone establishes no permission. See [image findings](gift-image-candidates-2026-12-02.json).
- [ ] Packaging remains legible and uncropped; the photograph matches the exact edition. No generated image is represented as a photograph of the real product.
- [ ] A photo that opens a merchant destination visibly says **“View this product on eBay”** or **“Compare eBay listings”** nearby, with an equivalent accessible link name. A photo that enlarges stays an enlargement; the separate shopping button is clearly identified.
- [ ] An official manufacturer-photo link is labeled **“View official product photos”** and opens that official page. It does not silently redirect to a merchant.
- [ ] Image, product title and shopping button have intentional, consistent destinations. Avoid nested links and give keyboard focus a visible style.
- [ ] Current campaign and editorial placement labels remain present on affiliate URLs. Preserve `sponsored nofollow noopener`; do not include visitor information in labels. Test URL construction without making self-attributed shopping clicks.

EPN's own guidance requires clear indication that a shopping link sends readers to eBay and prohibits automatic affiliate redirects. [EPN: knowing the rules](https://partnernetwork.ebay.com/solutions/step-5-knowing-the-rules)

## Disclosure at the decision

- [ ] Every recommendation card carries an ordinary-language disclosure visible with its shopping controls. Suggested copy: **“We may earn a commission if you buy through these eBay links.”** Place it within the card before its clickable product photo or shopping button.
- [ ] Disclosure remains easy to read at narrow widths and normal zoom. It is not hover-only, collapsed, low-contrast, or separated from the recommendation by a long scroll.
- [ ] A link to the full affiliate policy supplements the visible sentence. Neither that link alone nor the words “affiliate link,” “commissionable link,” or “Buy now” explain the financial relationship adequately.
- [ ] Provider-rendered placements retain their supplied labels and notices; adjacent Satoshi Finds disclosure is still visible. Any added third-party widget receives a privacy/consent review appropriate to its actual behavior before activation.

The FTC emphasizes understandable disclosure near the recommendation and link; one disclosure can suffice only when the relevant content and link are seen together. EPN calls for frequent, nearby statements and says a separate disclosure-page link is insufficient. These checks apply that guidance to a long, independently browsable product-card list. [FTC affiliate guidance](https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking) · [EPN disclosure FAQ](https://partnernetwork.ebay.com/resources/affiliate-disclosure-faq)

## Claims and release validation

- [ ] No invented prices, MSRP, discounts, savings, star ratings, review counts, scarcity or hands-on testing claims. Prices, if added, identify the exact offer and checked date; shipping/tax treatment is clear.
- [ ] Scheduled releases and preorders are labeled plainly. A release date is not a stock promise. For the Binder Collection, preserve the documented US December 4 street-date caveat until verified again.
- [ ] No blanket “arrives by Christmas” promise. Direct buyers to the chosen seller's processing, dispatch and destination-specific delivery estimate; carrier guidance is not an order guarantee.
- [ ] Each recommendation explains who it suits and its tradeoff. Random packs do not promise particular pulls, future value or profit. A booster product is not described as a complete playable deck.
- [ ] Rendered pages have one clear title, working product anchors, accurate metadata and no placeholder price/ratings in structured data. Check desktop and narrow-screen layout, image loading, image/link names, disclosures and generated destinations once the final component is ready.

These are bounded implementation checks informed by public guidance, not a legal certification of the whole business. Account approval, permissions and actual credited commissions need their own evidence.

## Checks completed for this release

- Product facts and dates were independently reviewed against the sources recorded in the research notes. The December 2 Pokémon Center gift-card payment interruption is reflected in the last-minute guide's comparison, recommendation, FAQ and sources.
- All eight catalogue items resolve. Rendered output contains eight product cards on `/gifts`, eight in the parent guide and six in the anniversary comparison. All 22 eBay product placements retain the exact intended search, campaign attribution, a distinct editorial placement label and sponsored link attributes. No affiliate shopping destinations were requested during validation.
- The current Amazon shopping routes were preserved when integrating concurrent main-branch updates. Rendered output has three Amazon links on `/gifts`, thirteen in the parent guide and eight in the last-minute guide, with the existing public Associates tag and sponsored attributes. Every reusable Amazon recommendation card now places an ordinary-language commission notice immediately before its button.
- The four affected routes each have one H1, the correct canonical URL, valid structured data, no duplicate IDs and working internal section targets. No product offers, prices or ratings are invented in structured data. The new article appears in the generated sitemap.
- The two original diagrams and the existing contextual photographs are registered in the image-rights ledger. All rendered blog images have alt text and existing local assets. The hub's photograph credits link to the original and its licence and disclose layout cropping.
- `npm run test:content`: 73 tests passed. `npm run build`: passed, including all content and image-rights gates, TypeScript, 408 indexable prerendered pages and 51 ordinary-route runtime bundles. The remaining warnings concern pre-existing unrelated posts.
- A second source review found no blocking server/component, anchor, disclosure or responsive-style issue. Browser review of the deployment is a separate release step.

**Feature limitation:** all eight catalogue product-photo fields remain empty. The release links to the official product galleries and provides credited contextual photographs and original diagrams. It does not claim to contain exact product photography. Approved EPN creatives, documented commercial permission or qualifying owner photographs are still needed before adding those images.
