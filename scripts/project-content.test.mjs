import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {readProjects,prepareProjects} from './project-content.mjs';
function fixture(t){const root=fs.mkdtempSync(path.join(os.tmpdir(),'satoshi-project-test-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));const folder=path.join(root,'content/projects/test-report');fs.mkdirSync(path.join(folder,'assets'),{recursive:true});const data={schemaVersion:1,draft:false,title:'An original report',excerpt:'A portable research project.',date:'2026-10-07',category:'Collectibles',topics:['Objects'],cover:'assets/Front.png',parts:[{id:'part-1',title:'Part 1'}],sources:[]};fs.writeFileSync(path.join(folder,'project.json'),JSON.stringify(data));fs.writeFileSync(path.join(folder,'report.md'),'Real report text.\n\n![Original](assets/Front.png)\n');fs.writeFileSync(path.join(folder,'assets/Front.png'),'original-image-bytes');fs.writeFileSync(path.join(folder,'assets/Back.png'),'back-image-bytes');const cards=[{id:'001',title:'An object',part:'part-1',front:'assets/Front.png',back:'assets/Back.png'}];fs.writeFileSync(path.join(folder,'cards.json'),JSON.stringify(cards));return {root,folder,data,cards,write(){fs.writeFileSync(path.join(folder,'project.json'),JSON.stringify(data));fs.writeFileSync(path.join(folder,'cards.json'),JSON.stringify(cards))}}}
test('one folder generates metadata, resolved assets, parts and object records',t=>{const f=fixture(t);const p=prepareProjects(f.root);assert.equal(p.length,1);assert.equal(p[0].cards[0].front,'/_projects/test-report/assets/Front.png');assert.equal(p[0].parts[0].title,'Part 1');assert.equal(fs.readFileSync(path.join(f.root,'public/_projects/test-report/assets/Front.png'),'utf8'),'original-image-bytes');assert.equal(JSON.parse(fs.readFileSync(path.join(f.root,'src/data/projects.generated.json'))).length,1)});
test('drafts are absent from both generated data and public assets',t=>{const f=fixture(t);f.data.draft=true;f.write();assert.deepEqual(prepareProjects(f.root),[]);assert.ok(!fs.existsSync(path.join(f.root,'public/_projects/test-report')))});
test('unpublishing cleans former public assets',t=>{const f=fixture(t);prepareProjects(f.root);f.data.draft=true;f.write();prepareProjects(f.root);assert.ok(!fs.existsSync(path.join(f.root,'public/_projects/test-report')))});
test('failed validation preserves the last valid generated output',t=>{const f=fixture(t);prepareProjects(f.root);f.cards[0].front='assets/missing.png';f.write();assert.throws(()=>prepareProjects(f.root),/missing file/);assert.ok(fs.existsSync(path.join(f.root,'public/_projects/test-report/assets/Front.png')))});
test('duplicate object IDs and unknown parts fail before publish',t=>{const f=fixture(t);f.cards.push({...f.cards[0]});f.write();assert.throws(()=>readProjects(f.root),/duplicate card IDs/);f.cards.pop();f.cards[0].part='part-2';f.write();assert.throws(()=>readProjects(f.root),/part must match/)});
test('Windows case mistakes and path escapes are rejected',t=>{const f=fixture(t);f.cards[0].front='assets/front.png';f.write();assert.throws(()=>readProjects(f.root),/capitalization/);f.cards[0].front='assets/../../secrets.txt';f.write();assert.throws(()=>readProjects(f.root),/escape/)});
test('Markdown reference images are checked as well as catalog images',t=>{const f=fixture(t);fs.writeFileSync(path.join(f.folder,'report.md'),'![Scan][original]\n\n[original]: assets/missing.png\n');assert.throws(()=>readProjects(f.root),/report line 3/)});
test('invalid dates and dangerous URL schemes do not publish',t=>{const f=fixture(t);f.data.date='2026-02-31';f.write();assert.throws(()=>readProjects(f.root),/real YYYY-MM-DD/);f.data.date='2026-10-07';f.data.sources=[{title:'Bad link',url:'javascript:alert(1)'}];f.write();assert.throws(()=>readProjects(f.root),/assets folder/)});
test('book pages, per-object writing, and relative sources stay inside the project',t=>{const f=fixture(t);fs.writeFileSync(path.join(f.folder,'pages.json'),JSON.stringify([{title:'Chapter one',image:'assets/Front.png',text:'Searchable original page text'}]));fs.writeFileSync(path.join(f.folder,'object.md'),'Object-specific research.');f.data.book={pages:'pages.json'};f.data.sources=[{title:'A scan',url:'assets/Back.png'}];f.cards[0].report='object.md';f.write();const p=readProjects(f.root)[0];assert.equal(p.book.pages[0].number,1);assert.equal(p.cards[0].content,'Object-specific research.');assert.equal(p.sources[0].url,'/_projects/test-report/assets/Back.png')});
test('removing a folder removes its generated routes and assets',t=>{const f=fixture(t);prepareProjects(f.root);fs.rmSync(f.folder,{recursive:true});assert.deepEqual(prepareProjects(f.root),[]);assert.ok(!fs.existsSync(path.join(f.root,'public/_projects/test-report')))});
test('project slugs cannot silently shadow existing published stories',t=>{const f=fixture(t);fs.mkdirSync(path.join(f.root,'content/reports'),{recursive:true});fs.writeFileSync(path.join(f.root,'content/reports/test-report.md'),'---\ntitle: Existing story\ndraft: false\n---\nExisting writing.');assert.throws(()=>readProjects(f.root),/already uses this slug/)});

test('text-only card records retain their documented evidence and omit missing scans', (t) => {
 const f = fixture(t);
 const card = f.cards[0];
 card.front = '';
 card.back = '';
 card.frontUnavailable = true;
 f.write();
 assert.throws(() => readProjects(f.root), /evidence note and sources/);
 card.note = 'The checklist documents this card. No front photograph is available.';
 card.sources = [{ title: 'Checklist', url: 'https://example.org/checklist' }];
 f.write();
 const [published] = readProjects(f.root)[0].cards;
 assert.equal(published.front, '');
 assert.equal(published.note, card.note);
 delete card.frontUnavailable;
 f.write();
 assert.throws(() => readProjects(f.root), /front: expected nonempty text/);
});
