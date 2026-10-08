import Markdown,{defaultUrlTransform} from "react-markdown";
import remarkGfm from "remark-gfm";
import { projectAssetUrl } from "../lib/projects";
export default function ProjectMarkdown({content,slug}:{content:string;slug:string}){return <div className="article-body"><Markdown remarkPlugins={[remarkGfm]} urlTransform={url=>defaultUrlTransform(projectAssetUrl(slug,url))} components={{a:({href,children})=><a href={href} {...(href?.startsWith("http")?{target:"_blank",rel:"noopener noreferrer"}:{})}>{children}</a>,table:({children})=><div className="table-scroll"><table>{children}</table></div>}}>{content}</Markdown></div>}
