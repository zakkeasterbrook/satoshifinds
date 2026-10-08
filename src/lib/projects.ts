import fs from "node:fs";
import path from "node:path";
import records from "../data/projects.generated.json";
export type ProjectSource={title:string;url:string;note:string};
export type ProjectCard={id:string;title:string;number:string;part:string;front:string;back:string;frontRotation:number;backRotation:number;note:string;tags:string[];sources:ProjectSource[];content:string};
export type ProjectFigure={title:string;src:string;thumbnail:string;alt:string;caption:string;part:string;download:string};
export type ProjectBook={title:string;pdf:string;pages:{number:number;title:string;image:string;text:string}[]};
export type ResearchProject={slug:string;title:string;excerpt:string;date:string;updated:string;category:string;topics:string[];kind:string;version:string;cover:string;coverAlt:string;content:string;parts:{id:string;title:string;description:string}[];cards:ProjectCard[];setImages:ProjectFigure[];visuals:ProjectFigure[];sources:ProjectSource[];downloads:{title:string;url:string}[];timeline:{date:string;title:string;text:string}[];book:ProjectBook|null;affiliate:boolean};
export function getProjects():ResearchProject[]{return process.env.NODE_ENV === "development" ? JSON.parse(fs.readFileSync(path.join(process.cwd(),"src/data/projects.generated.json"),"utf8")) as ResearchProject[] : records as ResearchProject[]}
export function getProject(slug:string){return getProjects().find(p=>p.slug===slug)}
export function projectAssetUrl(slug:string,url:string){if(url.startsWith('assets/')||url.startsWith('./assets/'))return `/_projects/${slug}/`+url.replace(/^\.\//,'').split('/').map(encodeURIComponent).join('/');return url}
