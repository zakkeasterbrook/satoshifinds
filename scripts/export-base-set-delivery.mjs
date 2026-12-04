#!/usr/bin/env node
/** Export the reviewed manuscript, licensed hero and original graphics without rehosting partner photos. */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import nextEnv from '@next/env';
import matter from 'gray-matter';
import { resolveAffiliatePlaceholders } from '../src/lib/affiliates-core.mjs';

const repo = process.cwd();
const destination = path.resolve(process.argv[2] || path.join(repo, '..', 'base-set-delivery'));
const slug = 'english-1st-edition-base-set';
const canonical = `https://www.satoshifinds.org/blog/${slug}`;
const checked = '2026-12-03';
nextEnv.loadEnvConfig(repo);

const articleRaw = await fs.readFile(`content/blog/${slug}.md`, 'utf8');
const { data: front, content } = matter(articleRaw);
const cards = JSON.parse(await fs.readFile('data/base-set/cards.json', 'utf8'));
const assetManifest = JSON.parse(await fs.readFile(`content/social/${slug}/assets.json`, 'utf8'));
const ledger = JSON.parse(await fs.readFile('data/image-rights.json', 'utf8'));
const resolved = resolveAffiliatePlaceholders(content, { source: 'portable-base-set-manuscript', placement: 'base-set-portable-guide' });
if (/\{\{(?:EBAY|AFFILIATE)/.test(resolved.content)) throw new Error('Unresolved affiliate template in export.');

await fs.mkdir(destination, { recursive: true });
for (const folder of ['editorial', 'social', 'data']) await fs.mkdir(path.join(destination, folder), { recursive: true });
const inventory = [];
const heroFile = front.heroImage;
if (typeof heroFile !== 'string' || !heroFile.startsWith(`/images/blog/${slug}/`) || !/\.jpe?g$/i.test(heroFile)) throw new Error('Export requires the current local photographic hero.');
const heroEntry = ledger.images.find(entry => entry.file === heroFile);
const heroBytes = await fs.readFile(path.join(repo, 'public', heroFile));
const heroHash = crypto.createHash('sha256').update(heroBytes).digest('hex');
if (!heroEntry || heroEntry.kind !== 'third-party' || heroEntry.sha256 !== heroHash || !heroEntry.source_url || !heroEntry.license_url) throw new Error('Photographic hero requires a matching image-rights record, source and license.');
const heroRelativePath = `editorial/${path.basename(heroFile)}`;
await fs.writeFile(path.join(destination, heroRelativePath), heroBytes);
inventory.push({
  file: heroRelativePath, kind: heroEntry.kind,
  sha256: heroHash, width: heroEntry.width, height: heroEntry.height,
  title: heroEntry.title, alt: front.heroAlt || heroEntry.alt, caption: heroEntry.caption,
  author: heroEntry.author, authorUrl: heroEntry.author_url,
  sourceUrl: heroEntry.source_url, license: heroEntry.license, licenseUrl: heroEntry.license_url,
  changes: heroEntry.changes, subjectNote: heroEntry.subject_note,
});
const heroCredit = `${heroEntry.caption}\n\n[Photograph source](${heroEntry.source_url}) · [${heroEntry.license}](${heroEntry.license_url}).`;

for (const asset of assetManifest.assets) {
  const directory = asset.name.startsWith('slide-') ? 'social' : 'editorial';
  for (const extension of ['png', 'svg']) {
    const input = path.join(repo, 'public', asset[extension]);
    const output = path.join(destination, directory, `${asset.name}.${extension}`);
    await fs.copyFile(input, output);
    const bytes = await fs.readFile(output);
    const hash = crypto.createHash('sha256').update(bytes).digest('hex');
    const sourceEntry = ledger.images.find(entry => entry.file === asset[extension]);
    if (!sourceEntry || sourceEntry.kind !== 'original' || sourceEntry.sha256 !== hash) throw new Error(`Image ledger mismatch: ${input}`);
    inventory.push({
      file: `${directory}/${asset.name}.${extension}`, kind: 'original', usage: asset.usage || 'optional-supporting-graphic',
      sha256: hash, width: asset.width, height: asset.height,
      title: asset.title, alt: asset.alt, caption: asset.caption,
      author: 'Satoshi Finds', license: 'Original work by Satoshi Finds', sources: asset.sources,
    });
  }
}

const checklist = '\n\n### The complete numbered checklist\n\n| No. | Card | Category | Rarity | Type | Illustrator |\n|---:|---|---|---|---|---|\n'
  + cards.map(card => `| ${card.number}/102 | ${card.name} | ${card.category === 'pokemon' ? 'Pokémon' : card.category === 'trainer' ? 'Trainer' : 'Energy'} | ${card.rarity} | ${card.type || '—'} | ${card.illustrator} |`).join('\n')
  + '\n\nThe checklist is numbered by printed design. Pikachu’s cheek variants share number 58; this first-edition collecting target uses the shadowless Machamp at number 8. Rule names and card notes accompany the machine-readable index in `data/cards.json`.\n';
let manuscript = resolved.content.replace('## The complete 102-card collection\n', `## The complete 102-card collection\n${checklist}\n`);
manuscript = manuscript
  .replaceAll(`/images/blog/${slug}/`, 'editorial/')
  .replaceAll('/downloads/base-set/original-theme-decks.json', 'data/original-theme-decks.json')
  .replace(/\]\(\/(blog|tools)\//g, ']\(https://www.satoshifinds.org/$1/');
manuscript = `# ${front.title}\n\nBy Satoshi Finds · Research checked ${checked}\n\n[Open the interactive museum](${canonical})\n\n![${front.heroAlt || heroEntry.alt}](${heroRelativePath})\n\n${heroCredit}\n\n${manuscript.trim()}\n`;
await fs.writeFile(path.join(destination, 'manuscript.md'), manuscript);

let social = await fs.readFile(`content/social/${slug}/social-kit.md`, 'utf8');
social = social
  .replaceAll('[asset manifest](assets.json)', '[asset manifest](data/asset-manifest.json)')
  .replaceAll('`public/images/social/english-1st-edition-base-set/`', '`social/`')
  .replaceAll('`public/images/blog/english-1st-edition-base-set/`', '`editorial/`')
  .replaceAll('`data/base-set/cards.json`', '`data/cards.json`')
  .replace('The complete image-rights entries, including SHA-256 digests, are in `data/image-rights.json`. To regenerate the originals from the checked local card index, run `node scripts/make-base-set-museum-assets.mjs` from the repository root.', 'The image-rights records, dimensions and SHA-256 digests are in `data/asset-manifest.json`. The licensed photographic hero is included in `editorial/`; matching SVG sources remain beside every original PNG graphic.');
await fs.writeFile(path.join(destination, 'social-kit.md'), social);
await fs.copyFile(`content/social/${slug}/x-thread.json`, path.join(destination, 'data/x-thread.json'));
await fs.writeFile(path.join(destination, 'data/asset-manifest.json'), `${JSON.stringify({ canonical, checked, recommendedCover: assetManifest.recommendedCover, assets: inventory }, null, 2)}\n`);
await fs.writeFile(path.join(destination, 'data/cards.json'), `${JSON.stringify(cards, null, 2)}\n`);

const csvQuote = value => `"${String(value ?? '').replaceAll('"', '""')}"`;
const csvKeys = ['number', 'name', 'category', 'rarity', 'type', 'illustrator', 'hp', 'stage', 'note'];
const csv = [csvKeys.join(','), ...cards.map(card => csvKeys.map(key => csvQuote(card[key])).join(','))].join('\r\n') + '\r\n';
await fs.writeFile(path.join(destination, 'data/complete-102-checklist.csv'), csv);

// Source publisher records are project data, never partner product images.
let themePath = path.join(repo, 'public/downloads/base-set/original-theme-decks.json');
try { await fs.access(themePath); }
catch { themePath = path.resolve(repo, '..', 'base1-theme-decks.json'); }
const decks = JSON.parse(await fs.readFile(themePath, 'utf8'));
if (decks.length !== 4 || decks.some(deck => deck.cards.reduce((n, card) => n + card.quantity, 0) !== 60)) throw new Error('Deck totals failed.');
await fs.writeFile(path.join(destination, 'data/original-theme-decks.json'), `${JSON.stringify(decks, null, 2)}\n`);

const sources = new Map();
let section = 'Opening';
for (const row of content.split('\n')) {
  if (row.startsWith('## ')) section = row.slice(3);
  for (const match of row.matchAll(/(?<!!)\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g)) {
    const [, label, url] = match;
    const existing = sources.get(url) || { url, labels: new Set(), sections: new Set() };
    existing.labels.add(label);
    existing.sections.add(section);
    sources.set(url, existing);
  }
}
function sourceKind(url) {
  const host = new URL(url).hostname;
  if (host === 'web.archive.org') return 'Archived publisher record';
  if (/pokemon\.co\.jp|pokemon\.com|pokemon-card\.com/.test(host)) return 'Official Pokémon source';
  if (/psacard\.com|cgcgrading\.com|cgccards\.com/.test(host)) return 'Grading-company reference or public record';
  if (/fanaticscollect\.com|comics\.ha\.com/.test(host)) return 'Individual auction record';
  if (/tcgdex\.net|github\.com/.test(host)) return 'Card metadata or reference image';
  if (/elitefourum\.com|bulbapedia\./.test(host)) return 'Attributed specialist reference';
  if (host === 'www.loc.gov') return 'Conservation guidance';
  return 'Service documentation';
}
let register = `# Source register and delivery provenance\n\n**Compiled:** December 3, 2026  \n**Publication:** Satoshi Finds  \n**Canonical article:** ${canonical}\n\n`;
register += `## Scope\n\nThis package contains the complete article manuscript, a static 102-card checklist in the manuscript, the same checklist as CSV, checked card metadata, four full original theme-deck lists, the social launch copy with the article linked in its opening post, the licensed photographic hero with attribution, and twelve retained original graphic designs exported as both PNG and SVG. The title card is archival; the diagrams are optional supporting material. The website supplies the interactive presentation; this copy remains readable as an ordinary document.\n\n`;
register += `The cited research was assembled for the December 3, 2026 edition. Dates attached to auction and population observations are retained in the manuscript. This register inventories cited sources and their role; it is not a claim that every external URL will remain available or that every underlying database updated on the compilation date.\n\n`;
register += `## Evidence boundaries\n\n- The numbered set has 102 designs; the two Pikachu cheek versions share one number. The collecting target specifies shadowless Machamp.\n- The population exhibit is a sixteen-holo public-page snapshot, not a synchronized live report for all 102 cards. Charizard, Blastoise and Machamp source limitations remain visible.\n- Ten identified auction transactions have their dates, object descriptions and price conventions preserved. They are historical examples, not current offers or a valuation for every card.\n- No publisher-verified original first-edition print total or complete distribution ledger is claimed.\n- Individual holo descriptions contain fewer than fifty words each, paraphrased from the card records; no full rule text or third-party article is reproduced. The short opening comparison and eight Trainer notes retain individual source links. The proofreading distinguishes Energy cards from the Energy units they supply and preserves the damage trigger for Machamp's Strikes Back.\n- The PNGs and SVGs are original Satoshi Finds typography and data graphics. The separately included JPEG is the licensed Gage Skidmore dealer-display photograph of Unlimited Base Set wrappers, not first-edition specimens. Its source, CC BY-SA 4.0 license and changes remain attached. No auction, seller or EPN product photograph is copied into this delivery.\n\n`;
register += `## Affiliate link resolution\n\nThe export used the site's existing \`resolveAffiliatePlaceholders\` helper with the environment loaded through \`@next/env\`. No affiliate identifier was manually inserted. All thirteen shopping templates were resolved into usable HTTPS destinations. The helper marked **${resolved.urls.length} distinct URLs** as tracked affiliate links in this export. ${resolved.urls.length ? 'Tracking therefore reflects the approved program configuration available to the resolver at export.' : 'No partner identifiers were configured in the local export environment, so the helper deliberately produced plain marketplace links. The website will apply its own approved production configuration when rendering the source article.'} The disclosure stays with the manuscript and social copy.\n\n`;
register += `## Photographic hero provenance\n\n${heroCredit}\n\n**Included file:** [${path.basename(heroRelativePath)}](${heroRelativePath}) · ${heroEntry.width} × ${heroEntry.height}.\n\n**Recorded changes:** ${heroEntry.changes}\n\n**Use and scope:** ${heroEntry.subject_note}\n\n**Current social cover:** ${assetManifest.recommendedCover?.url || `https://www.satoshifinds.org/share/blog/${slug}/card.jpg`}. Use its photograph and printing label for the opening attachment; keep its credit and license visible.\n\n`;
register += '## Original design provenance\n\nCreator: **Satoshi Finds**. Licence label: **Original work by Satoshi Finds**. Each of the 24 original image files has its dimensions, SHA-256 digest, alternative text, caption and factual source links recorded in [the asset manifest](data/asset-manifest.json), alongside the separately licensed photograph. The archival title card is 1200 × 630; three editorial figures are 1400 × 900; all eight supplementary social slides are 1080 × 1350. Matching SVG sources are supplied for every original design.\n\n';
register += `## Cited source inventory (${sources.size} distinct URLs)\n\n`;
for (const [i, item] of [...sources.values()].entries()) {
  register += `### ${String(i + 1).padStart(3, '0')}. ${[...item.labels][0]}\n\n- **Source type:** ${sourceKind(item.url)}\n- **Used in:** ${[...item.sections].join('; ')}\n- **URL:** ${item.url}\n\n`;
}
await fs.writeFile(path.join(destination, 'source-register.md'), register);

await fs.writeFile(path.join(destination, 'README.md'), `# English first-edition Base Set\n\nThe Satoshi Finds museum, in a portable reading and publishing package.\n\n## Start here\n\n- [Read the full manuscript](manuscript.md), including all 102 checklist entries and four complete deck lists.\n- [Open the social launch kit](social-kit.md): the photographic cover recommendation, eight optional portrait diagrams, platform captions, an eight-post X thread with the article linked first, alternative text and an approximately 85-second video script.\n- [Inspect the source register](source-register.md) for provenance and research boundaries.\n- [Download the 102-card CSV](data/complete-102-checklist.csv) or [full card metadata](data/cards.json).\n- [Read the original theme-deck lists](data/original-theme-decks.json).\n\nThe \`editorial/\` folder contains the current licensed photographic hero and four original graphic designs, including the archival title card; \`social/\` contains eight optional diagrams. Each original design is supplied as a PNG export and an SVG source. The photographic JPEG keeps its separate photographer credit and license. The image manifest is in \`data/asset-manifest.json\`.\n\n**Research edition:** December 3, 2026.  \n**Author and original graphics:** Satoshi Finds.  \n**Interactive destination:** ${canonical}\n\nAll factual sources and relevant affiliate disclosures remain with the complete manuscript. The included Gage Skidmore photograph shows Unlimited wrappers and retains its CC BY-SA 4.0 attribution; it does not establish first-edition examples. No partner product photos are copied into the package.\n`);

const zipPath = path.join(path.dirname(destination), 'SatoshiFinds-English-First-Edition-Base-Set.zip');
execFileSync('python', ['-c', 'from pathlib import Path\nfrom zipfile import ZipFile,ZIP_DEFLATED\nimport sys\nroot=Path(sys.argv[1]); dest=Path(sys.argv[2])\nwith ZipFile(dest,"w",ZIP_DEFLATED) as z:\n for p in sorted(root.rglob("*")):\n  if p.is_file(): z.write(p,Path("SatoshiFinds-English-First-Edition-Base-Set")/p.relative_to(root))\n', destination, zipPath]);
console.log(JSON.stringify({ destination, zipPath, graphicFiles: inventory.filter(asset => asset.kind === 'original').length, photographicFiles: inventory.filter(asset => asset.kind === 'third-party').length, cards: cards.length, decks: decks.length, sources: sources.size, trackedAffiliateUrls: resolved.urls.length }, null, 2));
