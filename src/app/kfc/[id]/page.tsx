import {permanentRedirect,notFound} from "next/navigation";
import {getProject} from "../../../lib/projects";
export function generateStaticParams(){return (getProject("1998-kfc-pokemon")?.cards||[]).map(c=>({id:c.id}))}
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;if(!getProject("1998-kfc-pokemon")?.cards.some(c=>c.id===id))notFound();permanentRedirect(`/research/1998-kfc-pokemon/cards/${id}`)}
