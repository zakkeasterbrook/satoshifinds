# Satoshi Finds newsletter: plan

Status: **plan and issue-one draft only.** Nothing here sends mail. The site's signup form stays disabled until an email provider is configured (see "Setup" below), and every send needs the owner's approval.

Working title: **The Satoshi Finds Weekly** (owner to confirm the name).

## What it is

A short weekly email for rare-card collectors: one object looked at closely, what actually sold that week with every price traced to its source, what is new on the site, and one thing to check before you buy. It is the email version of the site's promise ("rare finds, real history"), not a deals list.

## Format

- Plain, text-first HTML. About 500–700 words; a five-minute read.
- One lead image at most (a card front/back from the site's own archive scans). No stock art.
- Subject line states the lead item plainly, for example "A $2.44M Squirtle, and what it is". No all-caps, no "URGENT".

## Sections (same order every week)

1. **The find.** One object, front and back, from the archive (Carddass, the Pikachu archive, KFC, One Piece) or a new guide. Two or three sentences plus a link to the page.
2. **What sold.** Three to five completed public-auction results from the previous week. Each line gives: card, grader and grade, price (and whether it includes buyer's premium), the date sold, the venue, and a link to the lot page. See sourcing rules.
3. **New on the site.** Links to anything published that week (guides, reports, catalogue updates).
4. **Check before you buy.** One practical authentication or buying tip, tied to a source (for example, the light test caveat, how to verify a PSA cert).
5. **Your turn.** An invitation to send photos or corrections (the site already has a contribute section on the About page). Corrections from readers are listed in the next issue.
6. **Footer.** Affiliate disclosure, unsubscribe link, mailing address, link to the site's [affiliate disclosure](https://www.satoshifinds.org/affiliate-disclosure) and [privacy policy](https://www.satoshifinds.org/privacy).

## Cadence and send day

- **Weekly. Monday, 7:30 a.m. ET.**
- Why Monday: the Goldin lots in our price ledger closed on Sundays in Eastern time (Nov 29, Oct 25 and May 17, 2026 are Sundays), with the records timestamped just after midnight ET on the Monday (for example Nov 30, 2026, 12:11 a.m. ET). Monday morning is therefore the first practical moment to report results.
- This is a starting hypothesis. Review it after four sends, once the provider's open and click numbers are available.
- Weeks without a notable close: the "What sold" section uses the previous two weeks, labelled with dates, rather than padding with asking prices.

## Weekly workflow (all drafts; the owner approves every send)

| When (ET) | Step |
| --- | --- |
| Thursday–Friday | Draft the find, new-on-site and check-before-you-buy sections |
| Sunday night / Monday early | Refresh "What sold" from the lot pages once auctions close |
| Monday 7:00 | Owner review and approval |
| Monday 7:30 | Send (scheduled in the provider only after approval) |

## Sourcing rules

These apply to every issue and to any post drawn from it.

1. **No price without a source.** Every price links to the lot page or record where it was read, with grader, grade, venue and the date sold. If the source is a secondary report, say so in the line.
2. **Sold means sold.** Asking prices, current bids and "offers" are never presented as prices. Private sales appear only if a record body (for example Guinness World Records) documents them, and are labelled private.
3. **Say what the price includes.** Auction prices state whether they include the buyer's premium. Do not mix hammer and premium figures in one comparison.
4. **Date everything.** Prices and population counts carry the date they were observed. Population counts are quoted as "at the time the lot was posted" when that is what the source says.
5. **No cross-grader arithmetic.** Do not subtract a PSA price from a CGC or TAG price and call it a grade premium.
6. **Third-party aggregators are labelled** and are not treated as primary sources.
7. **Unverified means omitted** or marked [NEEDS SOURCE] in the draft, and resolved before sending.
8. **No invented quotes.** Quotes come from a linked source and are reproduced exactly.
9. **Corrections.** If an issue contains an error, correct it in the next issue and on the archive page, and say what changed.
10. **Affiliate separation.** eBay search links are labelled "Search ..." and sit in a clearly marked links block, never inside the "What sold" section. Each issue carries the disclosure line.

## Setup the owner needs to decide or provide

- **Email provider.** The site already supports `buttondown`, `kit`, `mailchimp` or a `custom` form action through `NEXT_PUBLIC_EMAIL_PROVIDER` (see `.env.local.example` and `src/lib/monetization.ts`). Until one is set, the signup box shows "The mailing list is not open yet." Choice of provider is the owner's.
- **Mailing address.** Commercial email normally needs a valid physical mailing address in the footer. That is the owner's to supply. [NEEDS: owner's mailing address or a mail-handling service address.]
- **Opt-in.** Recommend double opt-in and one-click unsubscribe (the signup form copy already promises one-click unsubscribe).
- **eBay links in email.** The issue draft uses `{{EBAY:search terms}}` placeholders, the same convention as the blog posts. They must be turned into real eBay Partner Network search links (same format as the site's `ebayLink` helper) before sending; the email tool will not do that by itself.
- **Measurement.** Opens, clicks and signups come from the provider; affiliate clicks need EPN reporting access. The growth plan flagged both as not yet in place.

## Open items

- Name of the newsletter.
- Whether the first send is a "welcome and best of" issue instead of issue one.
- Whether the Monday 7:30 slot works for the audience (revisit after four sends).
