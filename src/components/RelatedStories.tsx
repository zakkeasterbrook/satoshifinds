import { reportsForObject } from "../lib/reports";
import ReportCards from "./ReportCards";
export default function RelatedStories({object}:{object:string}){const reports=reportsForObject(object);if(!reports.length)return null;return <section className="section"><div className="section-head"><div><p className="kicker">FROM THE RESEARCH DESK</p><h2>Stories behind this object.</h2></div></div><ReportCards reports={reports}/></section>}
