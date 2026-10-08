import { permanentRedirect } from "next/navigation";
export default async function JournalReport({params}:{params:Promise<{slug:string}>}) { permanentRedirect(`/stories/${(await params).slug}`); }
