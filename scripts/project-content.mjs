import fs from 'node:fs';
import path from 'node:path';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import matter from 'gray-matter';
import { prepareOnePieceBook } from './prepare-one-piece-book.mjs';
const slugPattern=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const parser=unified().use(remarkParse);
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const list=(value,where)=>{if(value===undefined||value===null)return [];if(!Array.isArray(value))throw Error(`${where}: expected an array.`);return value};
const text=(v,where,optional=false)=>{if(optional&&(v===undefined||v===null||v===''))return '';if(typeof v!=='string'||!v.trim())throw Error(`${where}: expected nonempty text.`);return v.trim()};
function date(v,where){v=text(v,where);if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||Number.isNaN(Date.parse(v))||new Date(v+'T12:00:00Z').toISOString().slice(0,10)!==v)throw Error(`${where}: use a real YYYY-MM-DD date.`);return v}
function readJson(file){try{return JSON.parse(fs.readFileSync(file,'utf8'))}catch(e){throw Error(`${file}: ${e.message}`)}}
function regularFile(root,relative,label){
 if(typeof relative!=='string'||!relative||relative.includes('\\')||path.isAbsolute(relative))throw Error(`${label}: use a relative path with forward slashes.`);
 const parts=relative.replace(/^\.\//,'').split('/');if(parts.some(x=>!x||x==='.'||x==='..'))throw Error(`${label}: paths cannot escape the project folder.`);
 let current=root;for(const part of parts){if(!fs.existsSync(current)||!fs.readdirSync(current).includes(part))throw Error(`${label}: missing file or incorrect filename capitalization: ${relative}`);current=path.join(current,part);if(fs.lstatSync(current).isSymbolicLink())throw Error(`${label}: symbolic links are not supported.`)}
 if(!fs.statSync(current).isFile()||fs.statSync(current).size===0)throw Error(`${label}: file is missing or empty: ${relative}`);return current;
}
function walkFiles(root){if(!fs.existsSync(root))return [];return fs.readdirSync(root,{withFileTypes:true}).flatMap(e=>{if(e.isSymbolicLink())throw Error(`${path.join(root,e.name)}: symbolic links are not supported.`);return e.isDirectory()?walkFiles(path.join(root,e.name)):[path.join(root,e.name)]})}
export function readProjects(root=process.cwd()){
 prepareOnePieceBook(root);
 const base=path.join(root,'content/projects');if(!fs.existsSync(base))return [];
 const projects=[];
 for(const entry of fs.readdirSync(base,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
  if(!entry.isDirectory()||entry.name.startsWith('.'))continue;
  const slug=entry.name,folder=path.join(base,slug),prefix=`Project ${slug}`;
  if(!slugPattern.test(slug))throw Error(`${prefix}: folder name must be lowercase words separated by hyphens.`);
  const data=readJson(regularFile(folder,'project.json',prefix));
  if(data.schemaVersion!==1)throw Error(`${prefix}: project.json needs schemaVersion: 1.`);
  if(typeof data.draft!=='boolean')throw Error(`${prefix}: set draft to true or false.`);
  if(data.draft)continue;
  if(data.slug&&data.slug!==slug)throw Error(`${prefix}: slug must match the folder name, or omit it.`);
  const asset=(value,where,optional=false)=>{
   if(optional&&(value===undefined||value===null||value===''))return '';
   value=text(value,`${prefix} ${where}`).replace(/^\.\//,'');
   if(!value.startsWith('assets/'))throw Error(`${prefix} ${where}: place the file inside this project's assets folder and use assets/filename.`);
   regularFile(folder,value,`${prefix} ${where}`);
   return `/_projects/${slug}/`+value.split('/').map(encodeURIComponent).join('/');
  };
  const url=(value,where)=>{value=text(value,`${prefix} ${where}`);if(/^https?:\/\//.test(value)){try{new URL(value)}catch{throw Error(`${prefix} ${where}: invalid URL`)}return value}if(value.startsWith('#')||(/^\/(?!\/)/.test(value)))return value;return asset(value,where)};
  const sources=(value,where)=>list(value,where).map((s,i)=>({title:text(s?.title,`${prefix} ${where}[${i}].title`),url:url(s.url,`${where}[${i}].url`),note:text(s.note,`${prefix} ${where}[${i}].note`,true)}));
  function markdown(file,where){const content=fs.readFileSync(regularFile(folder,file,`${prefix} ${where}`),'utf8');const tree=parser.parse(content);const visit=n=>{if(['image','link','definition'].includes(n.type)&&n.url)url(n.url,`${where} line ${n.position?.start?.line||'?'}`);for(const child of n.children||[])visit(child)};visit(tree);return content}
  const parts=list(data.parts,`${prefix} parts`).map((p,i)=>{if(!slugPattern.test(p?.id||''))throw Error(`${prefix} parts[${i}]: invalid id`);return {id:p.id,title:text(p.title,`${prefix} part title`),description:text(p.description,`${prefix} part description`,true)}});
  if(new Set(parts.map(p=>p.id)).size!==parts.length)throw Error(`${prefix}: duplicate part IDs.`);
  const cardFile=data.cards||'cards.json';const rawCards=fs.existsSync(path.join(folder,cardFile))?readJson(regularFile(folder,cardFile,`${prefix} cards`)):[];
  if(data.cards&&!fs.existsSync(path.join(folder,cardFile)))throw Error(`${prefix}: configured cards file does not exist.`);
  const cards=list(rawCards,`${prefix} cards`).map((c,i)=>{
   if(!slugPattern.test(c?.id||''))throw Error(`${prefix} cards[${i}]: id must be lowercase words/numbers separated by hyphens.`);
   if (c.frontUnavailable === true && (!c.note?.trim() || !Array.isArray(c.sources) || !c.sources.length)) {
    throw Error(`${prefix} card ${c.id}: a record without a front scan needs an evidence note and sources.`);
   }
   if(parts.length&&!parts.some(p=>p.id===c.part))throw Error(`${prefix} card ${c.id}: part must match a project part id.`);
   for(const k of ['frontRotation','backRotation'])if(c[k]!==undefined&&![0,180].includes(c[k]))throw Error(`${prefix} card ${c.id}: ${k} currently supports 0 or 180.`);
   return {id:c.id,title:text(c.title,`${prefix} card ${c.id} title`),number:text(c.number,`${prefix} card number`,true),part:c.part||'',front:asset(c.front,`${c.id} front`,c.frontUnavailable===true),back:asset(c.back,`${c.id} back`,true),frontRotation:c.frontRotation||0,backRotation:c.backRotation||0,note:text(c.note,`${prefix} card note`,true),tags:list(c.tags,`${prefix} card tags`).map(t=>text(t,`${prefix} tag`)),sources:sources(c.sources,`${c.id} sources`),content:c.report?markdown(c.report,`${c.id} report`):''};
  });
  if(new Set(cards.map(c=>c.id)).size!==cards.length)throw Error(`${prefix}: duplicate card IDs.`);
  const figures=(value,where)=>list(value,`${prefix} ${where}`).map((v,i)=>{if(v.part&&!parts.some(p=>p.id===v.part))throw Error(`${prefix} ${where}: unknown part ${v.part}`);return {title:text(v.title,`${prefix} ${where}[${i}] title`),src:asset(v.src,`${where}[${i}] image`),alt:text(v.alt,`${prefix} ${where} alt`,true)||v.title,caption:text(v.caption,`${prefix} ${where} caption`,true),thumbnail:asset(v.thumbnail,`${where} thumbnail`,true),part:v.part||'',download:asset(v.download,`${where} download`,true)}});
  let book=null;
  if(data.book){const b=data.book;let pages=[];if(b.pages){const raw=readJson(regularFile(folder,b.pages,`${prefix} book pages`));pages=list(raw,`${prefix} book pages`).map((p,i)=>({number:i+1,title:text(p.title,`${prefix} book page title`,true)||`Page ${i+1}`,image:asset(p.image,`book page ${i+1}`),text:text(p.text,`${prefix} book page text`,true)}));if(!pages.length)throw Error(`${prefix}: book pages cannot be empty.`)}const pdf=asset(b.pdf,'book PDF',true);if(!pdf&&!pages.length)throw Error(`${prefix}: book requires a PDF or page images.`);book={title:text(b.title,`${prefix} book title`,true)||data.title,pdf,pages}}
  const project={slug,title:text(data.title,`${prefix} title`),excerpt:text(data.excerpt,`${prefix} excerpt`),date:date(data.date,`${prefix} date`),updated:data.updated?date(data.updated,`${prefix} updated`):'',category:text(data.category,`${prefix} category`),topics:list(data.topics,`${prefix} topics`).map(t=>text(t,`${prefix} topic`)),kind:text(data.kind,`${prefix} kind`,true)||'Research report',version:text(data.version,`${prefix} version`,true),cover:asset(data.cover,'cover',true),coverAlt:text(data.coverAlt,`${prefix} coverAlt`,true)||data.title,content:markdown(data.report||'report.md','report'),parts,cards,setImages:figures(data.setImages,'setImages'),visuals:figures(data.visuals,'visuals'),sources:sources(data.sources,'sources'),downloads:list(data.downloads,`${prefix} downloads`).map(d=>({title:text(d.title,`${prefix} download title`),url:asset(d.file,'download')})),timeline:list(data.timeline,`${prefix} timeline`).map(t=>({date:text(t.date,`${prefix} timeline date`),title:text(t.title,`${prefix} timeline title`),text:text(t.text,`${prefix} timeline text`,true)})),book,affiliate:data.affiliate===true};
  if(!project.topics.length)project.topics=[project.category];
  walkFiles(path.join(folder,'assets')); // Reject symlinks before publishing.
  const legacy=path.join(root,'content/reports');
  if(fs.existsSync(legacy))for(const f of fs.readdirSync(legacy).filter(f=>f.endsWith('.md'))){const {data:r}=matter(fs.readFileSync(path.join(legacy,f),'utf8'));if(r.draft!==true&&(r.slug||f.slice(0,-3))===slug)throw Error(`${prefix}: a published story already uses this slug. Move that story into the project, or use another folder name.`)}
  projects.push(project);
 }
 return projects.sort((a,b)=>(b.updated||b.date).localeCompare(a.updated||a.date)||a.title.localeCompare(b.title));
}
export function prepareProjects(root=process.cwd()){
 const projects=readProjects(root),target=path.join(root,'public/_projects'),generated=path.join(root,'src/data/projects.generated.json');
 if(fs.existsSync(target)&&!fs.existsSync(path.join(target,'.satoshi-generated')))throw Error('public/_projects is reserved for generated project assets. Move hand-written files before continuing.');
 // Validate all projects before changing the generated site.
 const stage=path.join(root,'public',`.projects-stage-${process.pid}`);fs.rmSync(stage,{recursive:true,force:true});fs.mkdirSync(stage,{recursive:true});fs.writeFileSync(path.join(stage,'.satoshi-generated'),'Generated from content/projects. Do not edit here.\n');
 for(const p of projects){const assets=path.join(root,'content/projects',p.slug,'assets');if(fs.existsSync(assets))fs.cpSync(assets,path.join(stage,p.slug,'assets'),{recursive:true});}
 fs.rmSync(target,{recursive:true,force:true});fs.renameSync(stage,target);fs.mkdirSync(path.dirname(generated),{recursive:true});
 const output=JSON.stringify(projects,null,2)+'\n';if(!fs.existsSync(generated)||fs.readFileSync(generated,'utf8')!==output)fs.writeFileSync(generated,output);
 return projects;
}
