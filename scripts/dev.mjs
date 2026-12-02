import fs from 'node:fs';
import path from 'node:path';
import {spawn,spawnSync} from 'node:child_process';
import {prepareProjects} from './project-content.mjs';
try{prepareProjects()}catch(e){console.error(e.message);process.exit(1)}
const check=spawnSync(process.execPath,['scripts/check-project.mjs'],{stdio:'inherit'});if(check.status!==0)process.exit(check.status||1);
// Preview runners commonly pass Vite-style flags; translate them for Next.
const devArgs=process.argv.slice(2).filter(arg=>arg!=='--strictPort').map(arg=>arg==='--host'?'--hostname':arg);
const next=spawn(process.execPath,['node_modules/next/dist/bin/next','dev',...devArgs],{stdio:'inherit'});
fs.mkdirSync('content/projects',{recursive:true});let timer;
const watcher=fs.watch(path.resolve('content/projects'),{recursive:true},()=>{clearTimeout(timer);timer=setTimeout(()=>{try{const p=prepareProjects();console.log(`Research refreshed: ${p.length} published projects.`)}catch(e){console.error('Research update needs attention: '+e.message)}},250)});
watcher.on('error',e=>console.error('Folder watcher stopped. Restart npm run dev after editing projects. '+e.message));
next.on('exit',code=>{watcher.close();clearTimeout(timer);process.exit(code||0)});
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{watcher.close();clearTimeout(timer);next.kill(signal)});
