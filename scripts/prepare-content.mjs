import './prepare-archive-data.mjs';
import './prepare-pikachu-archive.mjs';
import {prepareProjects} from './project-content.mjs';
try{const projects=prepareProjects();console.log(`Research folders ready: ${projects.length} published projects, ${projects.reduce((n,p)=>n+p.cards.length,0)} object records. Drafts are excluded.`)}catch(e){console.error('\nContent needs attention:\n'+e.message+'\n');process.exit(1)}
