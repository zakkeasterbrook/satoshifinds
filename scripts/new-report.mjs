import fs from 'node:fs';
import path from 'node:path';
const slug=process.argv[2];
if(!slug||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)){console.error('Usage: npm run new-story -- my-report-title');process.exit(1)}
const directory=path.join(process.cwd(),'content','reports');fs.mkdirSync(directory,{recursive:true});
const destination=path.join(directory,`${slug}.md`);
if(fs.existsSync(destination)){console.error('That report already exists.');process.exit(1)}
const date=new Intl.DateTimeFormat('en-CA',{timeZone:'UTC',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
fs.writeFileSync(destination,`---\ntitle: "Your report title"\nexcerpt: "A short description for the homepage and search results."\ndate: "${date}"\ncategory: "Your category"\ntopics: ["Your topic"]\nkind: "Report"\ndraft: true\n# image: "/reports/your-image.jpg"\n# imageAlt: "Describe the actual photograph"\n# pdf: "https://your-hosted-report.pdf"\n# affiliate: true\n# Optional links to object records, e.g. ["carddass:025"] or ["pikachu:P006"]\nobjects: []\n# Add object scans with optional backs. Other kinds of collectibles work too.\nscans: []\n# Finished research graphics go here when you choose to publish them.\nvisuals: []\n# Source links with an optional evidence note.\nsources: []\n---\n\nWrite your introduction here.\n\n## The evidence\n\nAdd the research, images, and source links.\n\n## Sources\n\n- [Source title](https://example.com)\n`);
console.log(`Created ${destination}. Change draft to false when ready to publish.`);
