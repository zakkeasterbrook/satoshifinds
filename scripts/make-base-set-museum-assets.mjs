#!/usr/bin/env node
/**
 * Original, deterministic editorial artwork for the English Base Set museum.
 * No card artwork, logos, photographs, external fonts or partner images.
 * Run from the repository root: node scripts/make-base-set-museum-assets.mjs
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const slug = 'english-1st-edition-base-set';
const checked = '2026-12-03';
const canonical = `https://www.satoshifinds.org/blog/${slug}`;
// The original diagrams remain supplementary; regeneration must preserve the photographic opener.
const recommendedCover = {
  "name": "base-set-photographic-share-cover",
  "status": "recommended",
  "url": "https://www.satoshifinds.org/share/blog/english-1st-edition-base-set/card.jpg",
  "width": 1200,
  "height": 630,
  "format": "image/jpeg",
  "photographFile": "/images/blog/english-1st-edition-base-set/base-set-pack-artworks-gage-skidmore.jpg",
  "photographUrl": "https://www.satoshifinds.org/images/blog/english-1st-edition-base-set/base-set-pack-artworks-gage-skidmore.jpg",
  "photographAuthor": "Gage Skidmore",
  "sourceUrl": "https://www.flickr.com/photos/gageskidmore/55285351709/",
  "license": "CC BY-SA 4.0",
  "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
  "alt": "Real Charizard, Blastoise and Venusaur Base Set booster wrappers in a dealer display. These are Unlimited top-banner wrappers; the guide compares them with first-edition examples.",
  "printingScope": "Unlimited top-banner Base Set wrappers; the article compares them with first-edition examples.",
  "publicationCopy": "content/social/english-1st-edition-base-set/x-thread.json, post 1",
  "usage": "Opening attachment and article share preview. Keep photographer, source, license, change disclosure and Unlimited printing label with the cover."
};

const palette = {
  forest: '#112c22', ivory: '#f6f2e8', gold: '#e1c97c', sage: '#a8bfb0',
  muted: '#6b8374', line: '#42614e', paleLine: '#c8cec0', blue: '#91b5c4',
};
const src = {
  history: 'https://corporate.pokemon.co.jp/en/aboutus/history/',
  checklist: 'https://web.archive.org/web/19990508221901id_/http://www.wizards.com:80/Pokemon/base_checklist.html',
  edition: 'https://www.cgcgrading.com/news/articles/pokemon-first-editions-3RuIuDcH5mM8koeRHgmzrx/',
  machamp: 'https://www.psacard.com/psasetregistry/tcg/famous-figures/pokemon-machamp-master-set/composition/22158',
  starter: 'https://web.archive.org/web/19990508221901/http://www.wizards.com:80/Pokemon/Starter.html',
  booster: 'https://web.archive.org/web/19991128072255id_/http://www.wizards.com:80/pokemon/Booster.asp',
  box: 'https://comics.ha.com/itm/memorabilia/trading-cards/pokemon-1st-edition-base-set-sealed-booster-box-wizards-of-the-coast-1999-/a/7459-36071.s',
  decks: 'https://web.archive.org/web/19991129040148id_/http://www.wizards.com/pokemon/Preconstructed.asp',
  metadata: 'https://api.tcgdex.net/v2/en/sets/base1',
  cert: 'https://www.psacard.com/cert',
  security: 'https://www.psacard.com/services/psasecurityabuyersguide/',
  population: 'https://www.psacard.com/pop/57801',
};
const cards = JSON.parse(await fs.readFile('data/base-set/cards.json', 'utf8'));
const total = (key, value) => cards.filter(card => card[key] === value).length;
const counts = { pokemon: total('category', 'pokemon'), trainer: total('category', 'trainer'), energy: total('category', 'energy') };
const artists = [
  ['Ken Sugimori', total('illustrator', 'Ken Sugimori')],
  ['Keiji Kinebuchi', total('illustrator', 'Keiji Kinebuchi')],
  ['Mitsuhiro Arita', total('illustrator', 'Mitsuhiro Arita')],
  ['Tomoaki Imakuni', total('illustrator', 'Tomoaki Imakuni')],
];
if (cards.length !== 102 || counts.pokemon !== 69 || counts.trainer !== 26 || counts.energy !== 7 || artists.map(x => x[1]).join(',') !== '44,38,19,1') {
  throw new Error('The reviewed 102-card source counts have changed. Review the artwork before regenerating.');
}

const esc = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function text(x, y, value, size = 28, fill = palette.ivory, options = {}) {
  const { serif = false, weight = 400, spacing = 0, anchor = 'start', opacity = 1 } = options;
  const family = serif ? 'Georgia, DejaVu Serif, serif' : 'Arial, DejaVu Sans, sans-serif';
  return `<text x="${x}" y="${y}" fill="${fill}" font-family="${family}" font-size="${size}" font-weight="${weight}" letter-spacing="${spacing}" text-anchor="${anchor}" opacity="${opacity}">${esc(value)}</text>`;
}
const lines = (x, y, values, size = 30, fill = palette.ivory, gap = size * 1.4, options = {}) => values.map((value, i) => text(x, y + i * gap, value, size, fill, options)).join('');
const line = (x1, y1, x2, y2, stroke = palette.line, width = 1) => `<path d="M${x1} ${y1}H${x2}" transform="translate(0,${y2-y1})" fill="none" stroke="${stroke}" stroke-width="${width}"/>`;
const rect = (x, y, w, h, fill, stroke = 'none', radius = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}"/>`;
const circle = (x, y, r, fill, stroke = 'none') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
const caps = (x, y, value, fill = palette.gold, size = 18) => text(x, y, value, size, fill, { spacing: 2.3, weight: 600 });
function grid(x, y, { count = 102, cols = 17, step = 25, r = 4, category = false, light = false, labels = false } = {}) {
  return Array.from({ length: count }, (_, i) => {
    const cx = x + (i % cols) * step;
    const cy = y + Math.floor(i / cols) * step;
    const fill = category ? (i < 69 ? palette.gold : i < 95 ? palette.sage : palette.blue) : (light ? palette.forest : (i < 16 ? palette.gold : palette.sage));
    return circle(cx, cy, r, fill) + (labels ? text(cx, cy + 24, String(i + 1).padStart(3, '0'), 9, light ? palette.muted : palette.sage, { anchor: 'middle' }) : '');
  }).join('');
}
function svg(width, height, title, description, body, light = false) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc"><title id="title">${esc(title)}</title><desc id="desc">${esc(description)}</desc>${rect(0, 0, width, height, light ? palette.ivory : palette.forest)}${body}</svg>`;
}
function editorialHeader(title, subtitle, light = false) {
  const fg = light ? palette.forest : palette.ivory;
  const faint = light ? palette.muted : palette.sage;
  return caps(70, 63, 'SATOSHI FINDS / THE BASE SET MUSEUM', light ? palette.muted : palette.gold, 16)
    + line(70, 88, 1330, 88, light ? palette.paleLine : palette.line)
    + text(70, 167, title, 54, fg, { serif: true })
    + text(70, 215, subtitle, 25, faint);
}
function editorialFooter(left, light = false) {
  const faint = light ? palette.muted : palette.sage;
  return line(70, 826, 1330, 826, light ? palette.paleLine : palette.line)
    + text(70, 861, left, 17, faint)
    + text(1330, 861, 'satoshifinds.org', 18, faint, { anchor: 'end' });
}
function socialFrame(number, section, light = false) {
  const fg = light ? palette.forest : palette.ivory;
  const rule = light ? palette.paleLine : palette.line;
  const faint = light ? palette.muted : palette.sage;
  return caps(76, 83, 'SATOSHI FINDS', light ? palette.forest : palette.gold, 20)
    + text(1004, 83, section, 17, faint, { anchor: 'end', spacing: 1.7 })
    + line(76, 114, 1004, 114, rule)
    + line(76, 1263, 1004, 1263, rule)
    + text(76, 1308, 'ENGLISH FIRST EDITION / BASE SET', 16, faint, { spacing: 1.25 })
    + text(1004, 1308, `${String(number).padStart(2, '0')} / 08`, 20, fg, { anchor: 'end' })
    + Array.from({ length: 8 }, (_, i) => rect(76 + i * 118, 1259, 100, 4, i < number ? (light ? palette.forest : palette.gold) : rule)).join('');
}

const assets = [];
function add({ name, title, alt, caption, sources, body, width = 1400, height = 900, light = false, social = false }) {
  const directory = `public/images/${social ? 'social' : 'blog'}/${slug}`;
  assets.push({ name, title, alt, caption, sources, directory, width, height, svg: svg(width, height, title, alt, body, light) });
}

// Four editorial exhibits. The dot counts are real; there are no simulated cards.
add({ name: 'museum-hero', width: 1200, height: 630,
  title: 'English first-edition Base Set: the collector’s museum',
  alt: 'Original Satoshi Finds museum graphic: 1999, English first-edition Pokémon Base Set, and a constellation of exactly 102 points representing the numbered set. The first 16 points are highlighted for the holo cards.',
  caption: 'Original museum graphic by Satoshi Finds. The 102 points represent the numbered checklist; the first 16 mark its holo cards. No card artwork is reproduced.',
  sources: [src.history, src.checklist],
  body: caps(64, 57, 'SATOSHI FINDS / THE COLLECTOR’S MUSEUM', palette.gold, 16)
    + line(64, 80, 1136, 80)
    + caps(67, 130, 'ENGLISH FIRST EDITION', palette.sage, 17)
    + text(57, 275, '1999', 169, palette.gold, { serif: true, spacing: -8 })
    + text(63, 359, 'Pokémon', 63, palette.ivory, { serif: true })
    + text(63, 432, 'Base Set.', 69, palette.ivory, { serif: true })
    + text(67, 488, 'The cards. The history. The details.', 24, palette.sage)
    + `<path d="M704 111V518M726 111H1136" stroke="${palette.line}" stroke-width="1" fill="none"/>`
    + caps(756, 150, 'THE COMPLETE NUMBERED SET', palette.sage, 13)
    + grid(769, 194, { cols: 12, step: 29, r: 5 })
    + text(753, 530, '102', 87, palette.ivory, { serif: true })
    + lines(935, 491, ['cards,', 'one beginning.'], 22, palette.sage, 31)
    + line(64, 566, 1136, 566)
    + text(64, 600, 'AN INDEPENDENT, SOURCE-LINKED COLLECTOR’S GUIDE', 13, palette.sage, { spacing: 1.7 })
    + text(1136, 600, 'satoshifinds.org', 17, palette.gold, { anchor: 'end' }),
});

let printing = editorialHeader('Read the printing before the price.', 'A starting guide to English Base Set Pokémon cards.');
const printingCols = [70, 397, 724, 1051];
const printingRows = [
  { name: ['First', 'Edition'], stamp: 'Present', shadow: 'Absent', note: ['The stamped,', 'shadowless printing.'] },
  { name: ['Shadowless', ''], stamp: 'Absent', shadow: 'Absent', note: ['The early design,', 'without the stamp.'] },
  { name: ['Unlimited', ''], stamp: 'Absent*', shadow: 'Present', note: ['The later design', 'with a frame shadow.'] },
  { name: ['1999–2000', ''], stamp: 'Absent*', shadow: 'Present', note: ['A later copyright line', 'helps distinguish it.'] },
];
printing += caps(70, 286, 'PRINTING FAMILY', palette.sage, 15);
printingRows.forEach((p, i) => {
  const x = printingCols[i];
  printing += text(x, 340, p.name[0], i === 3 ? 31 : 34, palette.ivory, { serif: true });
  if (p.name[1]) printing += text(x, 378, p.name[1], 34, palette.ivory, { serif: true });
  printing += line(x, 404, x + 279, 404)
    + caps(x, 440, 'EDITION STAMP', palette.sage, 13)
    + text(x, 482, p.stamp, 28, i === 0 ? palette.gold : palette.ivory)
    + caps(x, 529, 'FRAME SHADOW', palette.sage, 13)
    + text(x, 571, p.shadow, 28, palette.ivory)
    + lines(x, 626, p.note, 20, palette.sage, 30);
});
printing += rect(70, 706, 1260, 82, '#1d3b2e')
  + text(92, 739, '* Machamp is the exception: legitimate later, shadowed copies can still carry the stamp.', 22, palette.gold)
  + text(92, 771, 'Trainer and Energy cards use other layouts. A stamp or shadow alone does not authenticate a card.', 20, palette.ivory)
  + editorialFooter('Sources: CGC first-edition guide · PSA Machamp registry. English Base Set only.');
add({ name: 'printing-families', title: 'English Base Set printing families',
  alt: 'Table comparing English Base Set Pokémon printings. First Edition: stamp present, frame shadow absent. Shadowless: stamp absent, shadow absent. Unlimited: stamp normally absent, shadow present. 1999–2000: stamp normally absent, shadow present, later copyright line. Machamp is an exception because later shadowed copies can still carry the first-edition stamp. These features alone do not authenticate a card.',
  caption: 'Original comparison by Satoshi Finds, based on CGC’s first-edition guide and PSA’s Machamp classifications. The table concerns English Base Set Pokémon layouts; Machamp needs its own variant check.',
  sources: [src.edition, src.machamp], body: printing,
});

let composition = editorialHeader('One hundred and two. Two ways to count.', 'Card category and printed rarity answer different questions.', true);
composition += caps(70, 292, 'BY CARD CATEGORY', palette.muted, 16);
const cat = [['Pokémon', 69, palette.forest], ['Trainers', 26, '#668672'], ['Energy', 7, '#648e9d']];
let catX = 70;
cat.forEach(([name, n, fill]) => {
  const width = (1260 * n) / 102;
  composition += rect(catX, 322, width, 78, fill)
    + text(catX + width / 2, 372, n, 31, palette.ivory, { anchor: 'middle', weight: 600 });
  catX += width;
});
composition += text(70, 442, '69 Pokémon', 31, palette.forest, { serif: true })
  + text(570, 442, '26 Trainers', 31, palette.forest, { serif: true })
  + text(1070, 442, '7 Energy', 31, palette.forest, { serif: true })
  + line(70, 485, 1330, 485, palette.paleLine)
  + caps(70, 534, 'BY RARITY GROUP', palette.muted, 16);
[
  ['16', 'Holo rares'], ['16', 'Other rares'], ['32', 'Uncommons'], ['32', 'Commons'], ['6', 'Basic Energy'],
].forEach(([n, name], i) => {
  const x = 70 + i * 258;
  composition += text(x, 625, n, 72, palette.forest, { serif: true })
    + text(x, 670, name, 24, palette.forest);
});
composition += text(70, 753, 'Double Colorless Energy is the seventh Energy card and is counted among the 32 uncommons.', 23, palette.muted)
  + text(70, 786, 'Variants can expand a collection. They do not change the printed 1–102 numbering.', 23, palette.muted)
  + editorialFooter('Source: Wizards of the Coast’s archived official Base Set checklist. Totals independently reconciled.', true);
add({ name: 'set-composition', title: 'The composition of the 102-card English Base Set', light: true,
  alt: 'English Base Set has 102 numbered cards: 69 Pokémon, 26 Trainers, and 7 Energy. By rarity there are 16 holo rares, 16 other rares, 32 uncommons, 32 commons, and 6 Basic Energy cards. Double Colorless Energy is an uncommon and is the seventh Energy design.',
  caption: 'Original count and chart by Satoshi Finds, reconciled with Wizards of the Coast’s official checklist. Categories and rarity groups are separate views of the same 102 numbers.',
  sources: [src.checklist], body: composition,
});

let artist = editorialHeader('Four credits. A whole visual world.', 'Illustrator credits across the 102 numbered card designs.');
const barX = 515, barW = 700;
artists.forEach(([name, n], i) => {
  const y = 315 + i * 107;
  artist += text(70, y + 37, name, 31, palette.ivory, { serif: true })
    + rect(barX, y, barW, 50, '#1d3b2e')
    + rect(barX, y, (barW * n) / 44, 50, [palette.gold, palette.sage, palette.blue, '#c2b2a6'][i])
    + text(1314, y + 39, n, 36, palette.ivory, { anchor: 'end' });
});
artist += text(70, 770, 'Includes Pokémon, Trainers and Energy. Porygon 39/102 prints the credit “Tomoaki Imakuni.”', 23, palette.sage)
  + editorialFooter('Original count from the checked card index and printed illustrator credits · TCGdex metadata.');
add({ name: 'artist-index', title: 'Illustrator credits in English Base Set',
  alt: 'Horizontal bar chart of printed illustrator credits across 102 English Base Set card designs: Ken Sugimori 44, Keiji Kinebuchi 38, Mitsuhiro Arita 19, and Tomoaki Imakuni 1. The count includes Pokémon, Trainers and Energy cards.',
  caption: 'Original chart by Satoshi Finds, counted from the checked 102-card index and printed credits. The totals describe numbered card-design credits, including Trainers and Energy.',
  sources: [src.metadata, `${canonical}#card-index`], body: artist,
});

// Eight portrait social slides. No affiliate/partner card photographs are used.
add({ name: 'slide-01-origin', social: true, width: 1080, height: 1350,
  title: 'Before the price charts: 1999',
  alt: 'Satoshi Finds slide 1 of 8. Before the price charts. 1999. English Base Set arrives in the United States in January 1999. A 102-point constellation represents its numbered cards.',
  caption: 'Original social graphic by Satoshi Finds. The Pokémon corporate timeline records the US Base Set launch in January 1999.',
  sources: [src.history, src.checklist],
  body: socialFrame(1, 'THE BEGINNING')
    + lines(72, 235, ['Before the', 'price charts.'], 79, palette.ivory, 97, { serif: true })
    + text(60, 591, '1999', 238, palette.gold, { serif: true, spacing: -13 })
    + caps(79, 671, 'JANUARY / UNITED STATES', palette.sage, 22)
    + lines(76, 756, ['English Base Set arrives.', 'A new audience finds a new world.'], 37, palette.ivory, 54)
    + lines(76, 913, ['Before the auction records, there were', 'packs to open. Decks to build.', 'And cards you never forgot.'], 31, palette.sage, 48)
    + grid(83, 1121, { count: 102, cols: 34, step: 27.6, r: 4 })
    + text(76, 1214, '102 numbered cards. The beginning of a collection.', 24, palette.sage),
});

let social2 = socialFrame(2, 'THE COMPLETE SET', true)
  + lines(72, 230, ['Every number', 'has a place.'], 78, palette.forest, 94, { serif: true })
  + text(68, 546, '102', 209, palette.forest, { serif: true, spacing: -8 })
  + caps(75, 597, 'NUMBERED CARD DESIGNS', palette.muted, 21);
[[69, 'POKÉMON'], [26, 'TRAINERS'], [7, 'ENERGY']].forEach(([n, name], i) => {
  const x = 76 + 323 * i;
  social2 += text(x, 729, n, 81, palette.forest, { serif: true })
    + caps(x, 774, name, palette.muted, 19);
});
social2 += grid(87, 877, { cols: 17, step: 56, r: 10, category: true })
  + lines(76, 1210, ['Variants expand a collection, not the numbering.'], 25, palette.muted, 36);
add({ name: 'slide-02-102-cards', social: true, light: true, width: 1080, height: 1350,
  title: 'The 102-card set',
  alt: 'Satoshi Finds slide 2 of 8. Every number has a place. The English Base Set has 102 numbered card designs: 69 Pokémon, 26 Trainers and 7 Energy. Exactly 102 colored points visualize the category totals. Variants expand a collection but do not change the numbering.',
  caption: 'Original social graphic and checklist counts by Satoshi Finds, reconciled with Wizards of the Coast’s official checklist.',
  sources: [src.checklist], body: social2,
});

let social3 = socialFrame(3, 'READ THE PRINTING')
  + lines(72, 235, ['Two details.', 'A starting point.'], 74, palette.ivory, 92, { serif: true })
  + text(76, 408, 'English Base Set Pokémon cards', 30, palette.sage)
  + caps(76, 500, 'PRINTING', palette.sage, 17)
  + caps(520, 500, 'STAMP', palette.sage, 17)
  + caps(773, 500, 'SHADOW', palette.sage, 17);
[
  ['First Edition', 'Yes', 'No'], ['Shadowless', 'No', 'No'], ['Unlimited', 'No*', 'Yes'],
].forEach(([label, stamp, shadow], i) => {
  const y = 579 + i * 126;
  social3 += line(76, y - 43, 1004, y - 43)
    + text(76, y + 17, label, 36, i === 0 ? palette.gold : palette.ivory, { serif: true })
    + text(520, y + 17, stamp, 38, i === 0 ? palette.gold : palette.ivory)
    + text(773, y + 17, shadow, 38, i === 0 ? palette.gold : palette.ivory);
});
social3 += rect(76, 947, 928, 133, '#1d3b2e')
  + lines(100, 993, ['* Machamp needs its own check.', 'Later shadowed copies can carry the stamp.'], 28, palette.gold, 44)
  + lines(76, 1144, ['A stamp identifies a claimed printing.', 'It does not authenticate the card.'], 30, palette.sage, 45);
add({ name: 'slide-03-edition', social: true, width: 1080, height: 1350,
  title: 'A first check for the printing',
  alt: 'Satoshi Finds slide 3 of 8. Table for English Base Set Pokémon: First Edition has a stamp and no frame shadow; Shadowless has neither; Unlimited normally has a shadow without a stamp. Machamp is an exception: later shadowed copies can have the stamp. A stamp does not authenticate the card.',
  caption: 'Original social comparison by Satoshi Finds, based on CGC’s first-edition guide and PSA’s Machamp classifications.',
  sources: [src.edition, src.machamp], body: social3,
});

add({ name: 'slide-04-machamp', social: true, width: 1080, height: 1350,
  title: 'Machamp: the exception',
  alt: 'Satoshi Finds slide 4 of 8. Machamp, number 8/102, is the exception. Wizards’ Starter Set advertised a holographic first-edition Machamp. Later shadowed Machamp cards can also have the edition stamp, so a complete first-edition Base Set collection needs the shadowless version.',
  caption: 'Original social graphic by Satoshi Finds. Sources: Wizards’ archived Starter Set page and PSA’s separate Machamp print classifications.',
  sources: [src.starter, src.machamp],
  body: socialFrame(4, 'THE EXCEPTION')
    + caps(78, 214, 'NUMBER 008 / 102', palette.sage, 21)
    + text(66, 394, 'Machamp.', 112, palette.gold, { serif: true, spacing: -4 })
    + text(75, 474, 'The stamp is only the start.', 40, palette.ivory, { serif: true })
    + line(76, 538, 1004, 538)
    + caps(76, 600, 'THE ORIGINAL PRODUCT STORY', palette.sage, 20)
    + lines(76, 662, ['Wizards’ Starter Set advertised a', 'holographic first-edition Machamp.'], 36, palette.ivory, 55)
    + caps(76, 831, 'THE COLLECTOR’S DISTINCTION', palette.sage, 20)
    + lines(76, 893, ['Later shadowed copies can also', 'carry the first-edition stamp.'], 36, palette.ivory, 55)
    + rect(76, 1063, 928, 123, '#1d3b2e')
    + lines(102, 1111, ['For this set, confirm the shadowless version.', 'Then assess authenticity and condition.'], 29, palette.gold, 44),
});

add({ name: 'slide-05-products', social: true, light: true, width: 1080, height: 1350,
  title: 'The products around Base Set',
  alt: 'Satoshi Finds slide 5 of 8. A first-edition booster display holds 36 packs with 11 cards in each pack. The wider Base Set product family also included four 60-card theme decks: Blackout, Brushfire, Overgrowth and Zap! Theme-deck packaging alone does not establish first-edition contents.',
  caption: 'Original social graphic by Satoshi Finds, based on Wizards’ original booster and theme-deck pages and a catalogued sealed first-edition booster display.',
  sources: [src.booster, src.box, src.decks],
  body: socialFrame(5, 'THE OBJECTS', true)
    + lines(72, 236, ['The world', 'around the cards.'], 76, palette.forest, 94, { serif: true })
    + text(73, 531, '36', 158, palette.forest, { serif: true })
    + text(445, 509, '×', 72, palette.muted)
    + text(664, 531, '11', 158, palette.forest, { serif: true })
    + caps(79, 584, 'PACKS PER BOX', palette.muted, 19)
    + caps(671, 584, 'CARDS PER PACK', palette.muted, 19)
    + line(76, 646, 1004, 646, palette.paleLine)
    + caps(76, 710, 'THE WIDER BASE SET PRODUCT FAMILY', palette.muted, 19)
    + text(75, 783, 'Four 60-card theme decks.', 44, palette.forest, { serif: true })
    + text(76, 884, 'Blackout', 38, palette.forest, { serif: true })
    + text(563, 884, 'Brushfire', 38, palette.forest, { serif: true })
    + text(76, 968, 'Overgrowth', 38, palette.forest, { serif: true })
    + text(563, 968, 'Zap!', 38, palette.forest, { serif: true })
    + lines(76, 1124, ['A product name alone does not prove', 'the edition of every card inside.'], 31, palette.muted, 47),
});

add({ name: 'slide-06-market', social: true, width: 1080, height: 1350,
  title: 'Read the sale, then the price',
  alt: 'Satoshi Finds slide 6 of 8. Read the sale, then the price. Match the printing and variant, match the grade and grading company, record the sale date, and check fees and transaction terms. Population reports measure grading records, not the original print run. Research edition dated 3 December 2026.',
  caption: 'Original market-reading framework by Satoshi Finds. Research edition: December 3, 2026. No price or return forecast is presented.',
  sources: [src.population, canonical],
  body: socialFrame(6, 'READ THE MARKET')
    + lines(72, 237, ['Read the sale.', 'Then the price.'], 76, palette.ivory, 96, { serif: true })
    + caps(76, 416, 'RESEARCH EDITION / 03 DEC 2026', palette.gold, 20)
    + [
      ['01', 'Same printing.', 'Check edition and variant.'],
      ['02', 'Same grade.', 'Match the grading company, too.'],
      ['03', 'Actual sale.', 'Record the date and terms.'],
      ['04', 'Full amount.', 'Check premiums, fees and currency.'],
    ].map(([n, title, sub], i) => {
      const y = 513 + i * 147;
      return line(76, y - 32, 1004, y - 32)
        + text(76, y + 18, n, 36, palette.gold, { serif: true })
        + text(183, y + 15, title, 38, palette.ivory, { serif: true })
        + text(183, y + 62, sub, 28, palette.sage);
    }).join('')
    + rect(76, 1122, 928, 88, '#1d3b2e')
    + text(100, 1159, 'A population report is a grading record.', 29, palette.gold)
    + text(100, 1196, 'It is not the original print run.', 29, palette.gold),
});

add({ name: 'slide-07-authenticity', social: true, width: 1080, height: 1350,
  title: 'A real certification number can appear on a fake holder',
  alt: 'Satoshi Finds slide 7 of 8. A real number can appear on a fake holder. PSA warns that counterfeit inserts can reuse genuine certification numbers. Match the official record, inspect the actual card, examine the holder, and question the provenance. Lookups are one check, not a guarantee.',
  caption: 'Original social graphic by Satoshi Finds. PSA warns that genuine certification numbers can be copied onto counterfeit inserts. The sequence is an inspection aid, not an authentication guarantee.',
  sources: [src.cert, src.security],
  body: socialFrame(7, 'BUYER’S FIELD NOTE')
    + lines(72, 237, ['A real number.', 'A fake holder.'], 75, palette.ivory, 96, { serif: true })
    + lines(76, 429, ['Both can exist at the same time.'], 33, palette.gold, 48)
    + lines(76, 533, ['PSA warns that counterfeit inserts can', 'reuse genuine certification numbers.'], 31, palette.sage, 48)
    + [
      ['01', 'Match the official record.'],
      ['02', 'Inspect the actual card.'],
      ['03', 'Examine the holder.'],
      ['04', 'Question the provenance.'],
    ].map(([n, title], i) => {
      const y = 709 + i * 111;
      return line(76, y - 51, 1004, y - 51)
        + text(76, y, n, 32, palette.gold, { serif: true })
        + text(176, y, title, 35, palette.ivory, { serif: true });
    }).join('')
    + lines(76, 1150, ['A successful lookup is one check.', 'It is not a guarantee.'], 30, palette.sage, 45),
});

add({ name: 'slide-08-explore', social: true, width: 1080, height: 1350,
  title: 'Explore the English first-edition Base Set museum',
  alt: 'Satoshi Finds slide 8 of 8. Come for the nostalgia. Stay for the details. Explore the English first-edition Base Set collector’s museum at satoshifinds.org: 102 numbered cards, printing differences, products, market evidence, and source-linked history. Independent collector’s research.',
  caption: 'Original Satoshi Finds social artwork for the independent English first-edition Base Set museum.',
  sources: [canonical],
  body: socialFrame(8, 'THE INVITATION')
    + lines(72, 242, ['Come for', 'the nostalgia.'], 85, palette.ivory, 104, { serif: true })
    + lines(72, 490, ['Stay for', 'the details.'], 85, palette.gold, 104, { serif: true })
    + line(76, 674, 1004, 674)
    + lines(76, 741, ['102 numbered cards. Printing differences.', 'The packs and decks. The market evidence.', 'A story with its sources attached.'], 31, palette.sage, 51)
    + grid(84, 975, { count: 102, cols: 34, step: 27.6, r: 4 })
    + text(76, 1124, 'satoshifinds.org', 58, palette.ivory, { serif: true })
    + text(76, 1190, 'Independent collector’s research. Built to explore.', 26, palette.sage),
});

const ledgerEntries = [];
for (const asset of assets) {
  await fs.mkdir(asset.directory, { recursive: true });
  for (const format of ['svg', 'png']) {
    const filePath = path.join(asset.directory, `${asset.name}.${format}`);
    if (format === 'svg') await fs.writeFile(filePath, `${asset.svg}\n`);
    else await sharp(Buffer.from(asset.svg)).png({ compressionLevel: 9 }).toFile(filePath);
    const buffer = await fs.readFile(filePath);
    ledgerEntries.push({
      file: `/${filePath.replace(/^public\//, '')}`,
      kind: 'original', post: slug, title: asset.title, author: 'Satoshi Finds',
      author_url: 'https://www.satoshifinds.org', source_url: '',
      license: 'Original work by Satoshi Finds', license_url: '', checked,
      sha256: crypto.createHash('sha256').update(buffer).digest('hex'),
      width: asset.width, height: asset.height, changes: 'none',
      alt: asset.alt, caption: asset.caption,
      subject_note: 'Original typography and geometric data visualization by Satoshi Finds. Contains no card art, logos, photographs or third-party images.',
      data_sources: asset.sources,
    });
  }
}
// Read immediately before updating so other agents’ previously saved entries survive.
const ledgerPath = 'data/image-rights.json';
const ledger = JSON.parse(await fs.readFile(ledgerPath, 'utf8'));
const ours = new Set(ledgerEntries.map(entry => entry.file));
ledger.images = ledger.images.filter(entry => !ours.has(entry.file)).concat(ledgerEntries);
await fs.writeFile(ledgerPath, `${JSON.stringify(ledger, null, 2)}\n`);

await fs.mkdir(`content/social/${slug}`, { recursive: true });
await fs.writeFile(`content/social/${slug}/assets.json`, `${JSON.stringify({
  title: 'English first-edition Base Set: photographic cover and supporting graphics',
  canonical, checked, author: 'Satoshi Finds', license: 'Original work by Satoshi Finds',
  licenseScope: 'The assets array contains original Satoshi Finds graphics. The recommended cover has its own photograph credit and license below.',
  recommendedCover,
  assets: assets.map(asset => ({
    name: asset.name, title: asset.title, width: asset.width, height: asset.height,
    png: `/${asset.directory.replace(/^public\//, '')}/${asset.name}.png`,
    svg: `/${asset.directory.replace(/^public\//, '')}/${asset.name}.svg`,
    alt: asset.alt, caption: asset.caption, sources: asset.sources,
    usage: asset.name === 'museum-hero' ? 'archival-title-card' : 'optional-supporting-graphic',
  })),
}, null, 2)}\n`);
console.log(`Created ${assets.length} original designs (${ledgerEntries.length} files): 4 editorial exhibits and 8 social slides.`);
