#!/usr/bin/env node
/**
 * Original Satoshi Finds editorial diagrams for the first-edition museum.
 * Data is drawn from the reviewed article and its dated source records.
 * This file owns only thread-* SVG/PNG files and its separate asset manifest.
 * No card art, marketplace pictures, grading-company logos or cert images.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const slug = 'english-1st-edition-base-set';
const checked = '2026-12-03';
const directory = `public/images/blog/${slug}`;
const market = JSON.parse(await fs.readFile('data/base-set/market.json', 'utf8'));
if (market.researchedAt !== checked || market.population.map(row => row.psa10).join(',') !== '93,101,48,123,67,88,59,19,63,82,91,68,100,88,145,137') {
  throw new Error('The dated PSA snapshot changed. Review its labels, conflicts and chart scale before regenerating.');
}
const p = { forest:'#112c22', panel:'#1d3b2e', ivory:'#f6f2e8', gold:'#e1c97c', sage:'#b9cdbd', line:'#496955', ink:'#203e2d', soft:'#dce5d6', rust:'#cfaa84' };
const source = {
  history:'https://corporate.pokemon.co.jp/en/aboutus/history/',
  chronicle:'https://www.pokemon-card.com/20th/chronicle/',
  launch:'https://web.archive.org/web/20001004062951/http://www.wizards.com/news/pressrelease.asp?19990310a',
  success:'https://web.archive.org/web/19991127163932/http://www.wizards.com:80/news/pressrelease.asp?19990204c',
  faq:'https://web.archive.org/web/19991128144500/http://www.wizards.com:80/pokemon/faq.asp',
  booster:'https://web.archive.org/web/19991128072255id_/http://www.wizards.com:80/pokemon/Booster.asp',
  edition:'https://www.cgcgrading.com/news/articles/pokemon-first-editions-3RuIuDcH5mM8koeRHgmzrx/',
  machamp:'https://www.psacard.com/psasetregistry/tcg/famous-figures/pokemon-machamp-master-set/composition/22158',
  wrapper:'https://www.psacard.com/info/tcg-pack-guide/pokemon',
  population:'https://www.psacard.com/pop/57801',
  errors:'https://www.psacard.com/info/tcg/pokemon-error-guide',
  cgcFirst:'https://www.cgccards.com/population-report/tcg/pok%C3%A9mon/2/original%20series/1014/base-set---1st-edition---english/16990/',
  variants:'https://www.cgcgrading.com/news/articles/pokemon-variants-LVgyPfC5KQ5dcQeg14B5I/',
  ghost:'https://www.cgcgrading.com/news/articles/ghost-stamp-pikachu-C6MYuzqB6I2ZGNtmtvwiw/',
};
const esc = v => String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function text(x,y,value,size=40,color=p.ivory,{serif=false,weight=400,anchor='start',spacing=0}={}) {
  return `<text x="${x}" y="${y}" fill="${color}" font-family="${serif?'Georgia, DejaVu Serif, serif':'Arial, DejaVu Sans, sans-serif'}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" letter-spacing="${spacing}">${esc(value)}</text>`;
}
const lines=(x,y,values,size=40,color=p.ivory,gap=size*1.35,options={})=>values.map((v,i)=>text(x,y+i*gap,v,size,color,options)).join('');
const rect=(x,y,w,h,fill,stroke='none',r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const rule=(x1,y1,x2,y2,color=p.line,width=2)=>`<path d="M ${x1} ${y1} L ${x2} ${y2}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
const circle=(x,y,r,fill,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
const caps=(x,y,value,size=25,color=p.gold)=>text(x,y,value,size,color,{weight:700,spacing:2});
function header(title,sub) {
  return caps(66,61,'SATOSHI FINDS / THE BASE SET MUSEUM',23)+rule(66,91,1134,91)+text(66,175,title,61,p.ivory,{serif:true})+text(66,227,sub,31,p.sage);
}
function footer(y,sourceLine) {
  return rule(66,y,1134,y)+text(66,y+38,sourceLine,24,p.sage)+text(66,y+75,'An independent collector’s reference',23,p.sage)+text(1134,y+75,'satoshifinds.org',25,p.gold,{anchor:'end'});
}
const assets=[];
function add({name,title,alt,caption,sources,body,height=1400,dataNotes=[]}) {
  const width=1200;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc"><title id="title">${esc(title)}</title><desc id="desc">${esc(alt)}</desc>${rect(0,0,width,height,p.forest)}${body}</svg>\n`;
  assets.push({name,title,alt,caption,sources,dataNotes,body:svg,width,height});
}

let b=header('Three dates. Three beginnings.','Keep the card game separate from the wider Pokémon launch.');
const moments=[
  {date:'20 OCTOBER 1996',place:'Japan',title:['The card game begins.'],copy:['The first expansion and starter launch.'],year:'1996'},
  {date:'SEPTEMBER 1998',place:'United States',title:['Games and animation arrive.'],copy:['This date is not the U.S. TCG launch.'],year:'1998'},
  {date:'9 JANUARY 1999',place:'United States',title:['English Base Set launches.'],copy:['Wizards records a nationwide game launch.'],year:'1999'},
];
b+=rule(91,318,91,1080,p.line,4);
moments.forEach((m,i)=>{const y=326+i*289;b+=circle(91,y+6,11,p.gold)+caps(134,y,m.date,28)+text(134,y+54,m.place,37,p.sage)+lines(134,y+120,m.title,49,p.ivory,62,{serif:true})+lines(134,y+178,m.copy,32,p.sage,45);});
b+=rect(66,1164,1068,132,p.panel)+lines(94,1210,['A launch date is not a store-by-store shipping ledger.','Exact first-edition allocations remain undocumented here.'],34,p.ivory,47)+footer(1341,'Sources: Pokémon chronology · Wizards, 3 February 1999');
add({name:'thread-launch-timeline',title:'The path to English Base Set',height:1450,body:b,sources:[source.chronicle,source.history,source.success],alt:'Launch timeline: Japan’s Pokémon card game began October 20, 1996. The video games and animation arrived in the United States in September 1998. Wizards recorded the nationwide U.S. trading card game launch as January 9, 1999. These dates do not establish individual first-edition shipments.',caption:'Original Satoshi Finds timeline. The September 1998 entry concerns the U.S. games and animation, while January 9, 1999 is the U.S. card-game launch documented by Wizards. Exact first-edition allocation dates are a separate question.'});

function cardOutline(x,y,kind) {
  let s=rect(x,y,225,302,'none',p.sage,14)+rule(x+22,y+33,x+201,y+33);
  if(kind==='pokemon') s+=rect(x+22,y+55,181,105,p.panel,p.line)+text(x+112,y+115,'ART AREA',19,p.sage,{anchor:'middle'})+rule(x+23,y+220,x+190,y+220)+rule(x+23,y+249,x+173,y+249)+circle(x+36,y+185,17,p.gold)+text(x+36,y+192,'•',24,p.forest,{anchor:'middle'});
  if(kind==='trainer') s+=rect(x+22,y+55,181,100,p.panel,p.line)+text(x+112,y+113,'ART AREA',19,p.sage,{anchor:'middle'})+rule(x+23,y+183,x+191,y+183)+rule(x+23,y+212,x+185,y+212)+rule(x+23,y+241,x+161,y+241)+circle(x+36,y+274,17,p.gold)+text(x+36,y+281,'•',24,p.forest,{anchor:'middle'});
  if(kind==='energy') s+=circle(x+113,y+169,48,'none',p.line)+text(x+113,y+178,'ENERGY',17,p.sage,{anchor:'middle'})+circle(x+183,y+53,17,p.gold)+text(x+183,y+60,'•',24,p.forest,{anchor:'middle'});
  return s;
}
b=header('Find the edition mark.','English Base Set: its position changes with the card type.');
[
  ['Pokémon','pokemon',['Below the artwork,','on the left.']],
  ['Trainer','trainer',['Near the bottom-left','of the card.']],
  ['Energy','energy',['Near the top-right','of the card.']],
].forEach(([title,kind,copy],i)=>{const y=292+i*342;b+=cardOutline(84,y,kind)+text(372,y+84,title,57,p.ivory,{serif:true})+lines(372,y+152,copy,42,p.sage,58)+circle(387,y+272,13,p.gold)+text(419,y+282,'Edition-mark location',30,p.gold);if(i<2)b+=rule(66,y+324,1134,y+324);});
b+=rect(66,1344,1068,143,p.panel)+lines(94,1390,['Machamp needs an extra check: later shadowed copies','can retain the stamp. A mark does not authenticate a card.'],33,p.ivory,47)+footer(1530,'Sources: CGC identification guide · PSA Machamp registry');
add({name:'thread-stamp-locations',title:'Edition-stamp positions on English Base Set cards',height:1640,body:b,sources:[source.edition,source.machamp],alt:'Three original generic card outlines locate the edition mark. Pokémon: below the artwork on the left. Trainer: near the bottom-left. Energy: near the top-right. Gold dots indicate positions and are not reproductions of the actual stamp. Later shadowed Machamp can still have a stamp.',caption:'Original location diagram for English Base Set. The gold dots locate the mark; they do not reproduce or authenticate a stamp. Trainer and Energy cards require their own layout checks, and Machamp remains an exception.'});

b=header('The wrapper has its own test.','Read the Trading Card Game banner and edition-mark area.');
const wrappers=[
  {label:'FIRST-EDITION DESIGN',banner:'Banner near the bottom',mark:'Edition symbol at lower right',result:'The first-edition wrapper layout',color:p.gold},
  {label:'UNLIMITED STAMP ERROR',banner:'Banner near the top',mark:'Edition symbol still present',result:'The stamp does not make it first edition',color:p.ivory},
  {label:'UNLIMITED BLACK TRIANGLE',banner:'Banner near the top',mark:'Triangle covers the edition-mark area',result:'A documented Unlimited wrapper variety',color:p.ivory},
];
wrappers.forEach((w,i)=>{const y=292+i*281;b+=rect(66,y,1068,248,p.panel)+caps(94,y+49,w.label,28,w.color)+text(94,y+108,w.banner,44,p.ivory,{serif:true})+text(94,y+162,w.mark,33,p.sage)+text(94,y+212,w.result,31,w.color);});
b+=lines(66,1195,['These features identify a claimed wrapper variety.','They do not establish the seals or the cards inside.'],35,p.sage,49)+footer(1300,'Source: PSA Pokémon Pack Variation Guide · Base Set section');
add({name:'thread-wrapper-test',title:'The English Base Set wrapper test',height:1410,body:b,sources:[source.wrapper],alt:'Wrapper identification comparison. First edition: Trading Card Game banner near the bottom and edition symbol at lower right. Unlimited stamp error: banner near the top with an edition symbol. Unlimited black triangle: top banner and triangle over the edition-mark area. Layout does not establish seal integrity or contents.',caption:'Original text-only comparison of PSA’s documented Base Set wrapper varieties. A first-edition-looking mark is not enough: identify the banner position and the complete packaging before evaluating the seal or contents.'});

b=header('Eleven cards. Bigger possibilities.','What Wizards described — and what the arithmetic means.');
b+=text(66,439,'11',186,p.gold,{serif:true})+text(341,365,'cards per booster',55,p.ivory,{serif:true})+lines(341,423,['Pokémon, Trainers and Energy.'],34,p.sage,49)+rule(66,503,1134,503);
b+=text(66,661,'~1 in 3',100,p.gold,{serif:true})+text(66,724,'packs, approximately, for a holo',43,p.ivory,{serif:true})+lines(66,783,['Wizards gave roughly one holo per 33 cards.','This is an approximate distribution, not a promise.'],34,p.sage,47)+rule(66,876,1134,876);
b+=text(66,1000,'36 × 11 = 396',91,p.gold,{serif:true})+text(66,1060,'packs × cards per pack = cards per box',36,p.ivory)+lines(66,1137,['A box does not promise twelve holos or a complete set.'],32,p.sage,46)+footer(1230,'Sources: archived Wizards booster page · Heritage box description');
const box=market.sales.find(s=>s.item==='1st Edition Base Set sealed booster box');
if(!box)throw new Error('Reviewed booster box record is missing');
add({name:'thread-pack-math',title:'Base Set booster and box arithmetic',height:1340,body:b,sources:[source.booster,box.sourceUrl],alt:'Base Set pack arithmetic: 11 cards in a booster. Wizards described about one holo in 33 cards, equivalent to roughly one holo in three packs. A 36-pack box contains 396 cards. These approximate odds do not guarantee twelve holos or a complete set.',caption:'Original arithmetic from Wizards’ contemporary booster description and the documented 36-pack box format. The 396-card total is exact multiplication; holo frequency is approximate and does not guarantee a particular box’s contents.'});

const selectedSales=[
  market.sales.find(s=>s.item==='Charizard #4'&&s.date==='2026-11-20'),
  market.sales.find(s=>s.item==='Blastoise #2'),
  market.sales.find(s=>s.item==='Venusaur #15'),
  box,
  market.sales.find(s=>s.item.startsWith('Complete 1st Edition set')),
];
if(selectedSales.some(s=>!s))throw new Error('A selected sale is missing');
const saleLabel=['Charizard #4 · PSA 10','Blastoise #2 · PSA 10','Venusaur #15 · PSA 10','Sealed 36-pack box · ungraded','103-card set · PSA 9 throughout'];
const dateLabel=value=>new Intl.DateTimeFormat('en-US',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T12:00:00Z'));
b=header('A sale has a date and an identity.','English 1st Edition · selected sales · USD · checked 3 Dec 2026');
selectedSales.forEach((s,i)=>{const y=295+i*225;b+=rule(66,y-18,1134,y-18)+text(66,y+34,saleLabel[i],43,p.ivory,{serif:true})+text(66,y+95,new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(s.amountUsd),62,p.gold,{serif:true})+text(66,y+153,`${dateLabel(s.date)} · ${s.venue}`,31,p.sage);});
b+=rect(66,1440,1068,138,p.panel)+lines(94,1486,['Published totals include buyer’s premium where charged.','Tax and shipping excluded. These are not universal values.'],33,p.ivory,47)+footer(1620,'Sources: Fanatics Collect and Heritage lot records linked in the ledger');
add({name:'thread-sales-ledger',title:'Selected English first-edition Base Set auction results',height:1730,body:b,sources:selectedSales.map(s=>s.sourceUrl),alt:'Selected 2026 auction results in U.S. dollars: Charizard PSA 10, $990,000 on November 20; Blastoise PSA 10, $84,000 on March 20; Venusaur PSA 10, $34,800 on May 22; ungraded sealed 36-pack box, $750,000 on September 18; 103-card PSA 9 set, $137,500 on March 27. Published totals include premium where charged, excluding tax and shipping.',caption:'Original ledger of selected dated sales from the reviewed market dataset. Each item, grade, date and auction house matters. The 103-card collection includes both Pikachu cheek versions. These auction results are not asking prices or a current valuation for every copy.',dataNotes:['Source data: data/base-set/market.json. No prices were estimated or refreshed during rendering.','The box was described as Excellent in the auction record; ungraded is not a numerical condition grade.','No lot photographs or certification numbers are reproduced.']});

if(market.population.length!==16||market.population.some(s=>typeof s.psa10!=='number'))throw new Error('The sixteen-holo reviewed snapshot is incomplete');
b=header('Sixteen holos. A dated snapshot.','English 1st Edition · public-page PSA 10 counts · 3 Dec 2026');
b+=caps(66,292,'CARD / PRINTING',23,p.sage)+caps(1046,292,'PSA 10',23,p.sage);
market.population.forEach((r,i)=>{const y=344+i*65;const name=r.name==='Machamp (shadowless)'?'Machamp · shadowless':r.name;b+=rule(66,y-31,1134,y-31,p.line,1)+text(66,y+8,String(r.number).padStart(2,'0'),29,p.sage)+text(130,y+8,name,37,p.ivory,{serif:true})+rect(617,y-18,370,27,p.panel)+rect(617,y-18,(370*r.psa10)/145,27,p.gold)+text(1128,y+9,r.psa10,38,p.ivory,{anchor:'end',weight:700});});
b+=rect(66,1433,1068,216,p.panel)+lines(94,1476,['Public readings are not a synchronized live census.','Charizard: 123 here; auction sources reported 125.','Blastoise: 101 in the column; header showed 100.','Counts are grading records, not unique surviving cards.'],31,p.ivory,45)+footer(1695,'Sources: PSA public pages · exact links and caveats in the population table');
add({name:'thread-psa10-snapshot',title:'PSA 10 snapshot for the sixteen English first-edition Base Set holos',height:1805,body:b,sources:[source.population,...market.population.map(r=>r.sourceUrl)],alt:'Dated public-page PSA 10 snapshot retrieved December 3, 2026: Alakazam 93, Blastoise 101, Chansey 48, Charizard 123, Clefairy 67, Gyarados 88, Hitmonchan 59, shadowless Machamp 19, Magneton 63, Mewtwo 82, Nidoking 91, Ninetales 68, Poliwrath 100, Raichu 88, Venusaur 145, Zapdos 137. Source conflicts are disclosed; these counts are not a synchronized live census or the number of unique surviving cards.',caption:'Original chart from the sixteen-holo public-page snapshot retrieved December 3, 2026. The underlying update dates are unavailable. Charizard and Blastoise source conflicts are preserved, and Machamp refers specifically to the shadowless cohort. A grading population is not a factory print run or unique-card census.',dataNotes:['Source data: data/base-set/market.json; retrieved date is not source update date.','Charizard CardFacts shows 123 while the reviewed 2026 auction records reported 125.','Blastoise population column shows 101 while its condition-census header shows 100.','Machamp PSA10 19 is the shadowless cohort. Do not substitute the shadowed 1st Edition cohort.','Text and values only. No PSA logo, holder or certificate photographs.']});

b=header('The price needs its date.','Two contemporary records, with their product names intact.');
b+=rect(66,293,1068,286,p.panel)+caps(94,343,'5 JANUARY 1999 · LAUNCH ANNOUNCEMENT',26)+text(94,448,'$7.99',102,p.gold,{serif:true})+text(94,521,'Suggested starter price',43,p.ivory,{serif:true});
b+=rect(66,625,1068,356,p.panel)+caps(94,678,'30 SEPTEMBER 1999 · WIZARDS FAQ',26)+text(94,774,'$3.29',85,p.gold,{serif:true})+text(425,767,'booster packs',42,p.ivory,{serif:true})+text(94,882,'$9.99',85,p.gold,{serif:true})+lines(425,864,['2-Player Starter Sets','or theme decks'],39,p.ivory,50,{serif:true});
b+=lines(66,1060,['The September FAQ is a dated price snapshot.','It does not establish when prices changed, or','prove the January booster launch price.'],36,p.sage,52)+footer(1278,'Sources: Wizards launch release, 5 Jan · FAQ updated 30 Sept 1999');
add({name:'thread-msrp-timeline',title:'Dated Wizards suggested-retail-price records from 1999',height:1388,body:b,sources:[source.launch,source.faq],alt:'Dated MSRP records: Wizards’ January 5, 1999 launch announcement listed a $7.99 suggested starter price. Its FAQ updated September 30, 1999 listed $3.29 booster packs and $9.99 two-player starter sets or theme decks. The later FAQ does not establish the date of a price change or the January booster price.',caption:'Original comparison of two contemporary Wizards records. The figures retain their dates and product categories: the launch announcement’s starter price and the later FAQ’s booster, starter and theme-deck prices. No exact price-change date is inferred.'});

b=header('Give every error its printing.','A quick scope map for the full error and variant tables.');
b+=caps(66,299,'FOUND IN FIRST-EDITION MATERIAL',26);
const early=[['Dragonair 18','Rainbow Ink Smear: missing “u” in “number”'],['Vulpix 68','Blue Dot / Blue Spot artwork variant'],['Bulbasaur 44 · Kakuna 33','Weight field repeats the Length label'],['Caterpie 45 · Metapod 54 · Vulpix 68','Early HP-before-number layout']];
early.forEach(([name,desc],i)=>{const y=345+i*127;b+=rule(66,y-14,1134,y-14)+text(66,y+31,name,39,p.ivory,{serif:true})+text(66,y+82,desc,31,p.sage);});
b+=caps(66,904,'RELATED CARDS — DIFFERENT PRINTINGS',26);
const related=[['No Damage Ninetales','Unstamped Shadowless'],['Ghost Stamp Pikachu','Shadowless ZAP! theme-deck context'],['Blastoise No Stage / Wartortle evolution error','Unlimited'],['Zapdos missing / corrected foil','Fossil — not Base Set']];
related.forEach(([name,desc],i)=>{const y=950+i*127;b+=rule(66,y-14,1134,y-14)+text(66,y+31,name,36,p.ivory,{serif:true})+text(66,y+82,desc,31,p.gold);});
b+=lines(66,1510,['A template quirk, an error and damage are different claims.','A familiar nickname does not establish scarcity or value.'],33,p.sage,47)+footer(1630,'Sources: PSA error guide · CGC catalog and variant studies');
add({name:'thread-error-map',title:'Printing scope for familiar Base Set errors and variants',height:1740,body:b,sources:[source.errors,source.cgcFirst,source.variants,source.ghost],alt:'Error and variant scope map. First-edition material includes Dragonair Rainbow Ink Smear, Vulpix Blue Dot, repeated Length labels on Bulbasaur and Kakuna, and early HP-before-number layouts. Related issues require separate labels: No Damage Ninetales and Ghost Stamp Pikachu are Shadowless contexts; Blastoise No Stage and the Wartortle evolution error are Unlimited; the Zapdos missing or corrected foil issue belongs to Fossil.',caption:'Original scope map summarizing selected entries from the article’s full tables. It separates first-edition details from related Shadowless, Unlimited and Fossil issues. The labels do not assign a production quantity, rarity premium or authenticity to an individual card.'});

b=header('The ghost in the printing process.','CGC investigation · 7 June 2022');
const steps=[
  ['THE DOCUMENTED CONTEXT','Shadowless Pikachu',['Associated with gold-strip ZAP! theme decks.','Only part of the edition design remains.']],
  ['THE LIKELY EXPLANATION','A printing trap survived.',['Former Wizards typesetter Christopher Nitz','described how outlines could remain on the plates.']],
  ['THE EXAMINED COUNTERFEIT','Real card. Added imitation.',['CGC examined a genuine Shadowless card','with an imitation ghost mark added later.']],
];
steps.forEach(([label,title,copy],i)=>{const y=292+i*270;b+=rect(66,y,1068,235,p.panel)+caps(94,y+48,label,25)+text(94,y+112,title,49,p.ivory,{serif:true})+lines(94,y+168,copy,33,p.sage,46);});
b+=lines(66,1160,['Keep the distinction: an examined counterfeit is evidence;','the historical production explanation is a reconstruction.'],32,p.sage,48)+footer(1280,'Source: CGC, “Ghost” Stamp Error Pikachu, 7 June 2022');
add({name:'thread-ghost-stamp-investigation',title:'CGC’s 2022 Ghost Stamp Pikachu investigation',height:1390,body:b,sources:[source.ghost],alt:'CGC’s June 7, 2022 Ghost Stamp investigation connects the error to Shadowless Pikachu from ZAP! theme-deck material. Former Wizards typesetter Christopher Nitz offered a likely printing-trap explanation. CGC also examined a genuine Shadowless card with a fake ghost mark added to it. The observed alteration and proposed production history are different kinds of evidence.',caption:'Original text-only summary of CGC’s 2022 investigation. It preserves the distinction between the examined altered card and Christopher Nitz’s likely explanation for the genuine printing effect. Follow the source for CGC’s actual comparison photographs.'});

const rights=[];
for(const a of assets){
  await fs.mkdir(directory,{recursive:true});
  for(const ext of ['svg','png']){
    const file=path.join(directory,`${a.name}.${ext}`);
    if(ext==='svg')await fs.writeFile(file,a.body);
    else await sharp(Buffer.from(a.body)).png({compressionLevel:9,palette:true,colors:256,dither:0}).toFile(file);
    const bytes=await fs.readFile(file);
    rights.push({file:`/${file.replace(/^public\//,'')}`,kind:'original',post:slug,title:a.title,author:'Satoshi Finds',author_url:'https://www.satoshifinds.org',source_url:'',license:'Original work by Satoshi Finds',license_url:'',checked,sha256:crypto.createHash('sha256').update(bytes).digest('hex'),width:a.width,height:a.height,changes:'none',alt:a.alt,caption:a.caption,subject_note:'Original typography and geometric diagrams by Satoshi Finds. Contains no card art, logos, photographs, PSA certificates or third-party images.',data_sources:a.sources});
  }
}
const manifest={title:'Original thread-to-museum explanatory graphics',canonical:`https://www.satoshifinds.org/blog/${slug}`,checked,author:'Satoshi Finds',license:'Original work by Satoshi Finds',assets:assets.map(({body,...a})=>({...a,png:`/images/blog/${slug}/${a.name}.png`,svg:`/images/blog/${slug}/${a.name}.svg`})),rightsEntries:rights};
await fs.mkdir('docs/base-set',{recursive:true});
await fs.writeFile('docs/base-set/thread-graphics-manifest.json',JSON.stringify(manifest,null,2)+'\n');
console.log(`Created ${assets.length} original graphic designs / ${rights.length} SVG and PNG files. Rights entries are staged in the separate manifest for integration.`);
