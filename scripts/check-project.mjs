import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
const failures=[];
function requireFile(file){if(!fs.existsSync(file)||fs.statSync(file).size===0) failures.push(`Missing or empty: ${file}`)}
function load(file){requireFile(file);try{return JSON.parse(fs.readFileSync(file,'utf8'))}catch{failures.push(`Invalid JSON: ${file}`);return null}}
const cards=load('src/data/pikachu/cards.json');
if(!Array.isArray(cards)||cards.length===0)failures.push('Pikachu archive needs a populated cards.json.');
if(Array.isArray(cards)){
 const seen=new Set();
 for(const card of cards){if(seen.has(card.id))failures.push(`Duplicate Pikachu ID: ${card.id}`);seen.add(card.id);
 for(const key of ['id','title','date','language','kind','note','thumbnail','image'])if(typeof card[key]!=='string'||!card[key])failures.push(`${card.id}: invalid ${key}`);
 if(!Number.isInteger(card.year)||!card.width||!card.height)failures.push(`${card.id}: invalid year or dimensions`);
 for(const field of ['variants','sources'])if(!Array.isArray(card[field]))failures.push(`${card.id}: invalid ${field}`);
 for(const image of [card.thumbnail,card.image])if(typeof image==='string'&&image.startsWith('/'))requireFile(path.join('public',image));
 }
}
for(const file of ['src/app/page.tsx','src/app/layout.tsx','src/app/not-found.tsx','src/app/globals.css','src/app/pikachu.css','src/lib/pikachu.ts','src/lib/reports.ts','src/components/PikachuArchive.tsx','src/components/BookReader.tsx','src/components/CarddassCatalog.tsx','public/archive/pikachu/thumbs/P004.webp','public/archive/pikachu/scans/P004.jpg','public/before-the-booster/Before_the_Booster_satoshi.pdf'])requireFile(file);
const book=load('src/data/carddass/book.json');
if(book)for(const page of book.pages){const n=String(page.number).padStart(3,'0');requireFile(`public/archive/carddass/pages/${n}.webp`);requireFile(`public/archive/carddass/thumbs/${n}.webp`)}
const catalog=load('src/data/carddass/catalog.json');
if(catalog)for(const c of catalog)for(const color of ['green','red'])requireFile(`public/archive/carddass/fronts/${c.id}-${color}.png`);

const specials=load('src/data/carddass/specials.json');
if(catalog)for(const c of catalog){requireFile(path.join('public',c.back));if(c.greenBack)requireFile(path.join('public',c.greenBack));}
if(specials)for(const c of specials){requireFile(path.join('public',c.front));requireFile(path.join('public',c.back));}
const projects=load('src/data/projects.generated.json');
for(const part of [1,2])for(const ext of ['svg','png','webp'])requireFile(`public/archive/carddass/sets/part-${part}.${ext}`);
for(const f of ['src/app/stories/page.tsx','src/app/stories/[slug]/page.tsx','src/app/kfc/page.tsx','src/components/FlipCard.tsx'])requireFile(f);

for(const file of fs.readdirSync('content/reports').filter(f=>f.endsWith('.md'))){
 const {data}=matter(fs.readFileSync(path.join('content/reports',file),'utf8'));
 if(data.draft===true)continue;
 const local=[data.image,data.pdf,...(data.scans||[]).flatMap(s=>[s.front,s.back]),...(data.visuals||[]).map(v=>v.src)];
 for(const src of local)if(typeof src==='string'&&src.startsWith('/'))requireFile(path.join('public',src));
}

if(failures.length){console.error('\nSatoshi Finds needs these files before it can start:\n'+failures.join('\n'));process.exit(1)}
console.log(`Satoshi Finds ready: ${cards.length} Pikachu entries; ${catalog.length} Carddass subjects + ${specials.length} specials, all with reverse photographs; ${projects.length} self-contained research projects; ${book.pageCount} book pages. Complete set images are present.`);
