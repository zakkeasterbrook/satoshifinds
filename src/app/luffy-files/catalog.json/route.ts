import { records, recordUrl, researchDate } from "../../../lib/luffy";
import { siteOrigin } from "../../../lib/site";

export const dynamic = "force-static";
export function GET() {
  const origin = siteOrigin();
  return Response.json({
    title: "The Luffy Files", publisher: "Satoshi Finds", reviewed: researchDate, url: origin+"/luffy-files",
    scope: "Documented catalog records of physical Luffy cards. Each record identifies a product, source and language. Illustration-only appearances are recorded selectively. The archive is open to additions.",
    records: records().map(item=>({...item,url:origin+recordUrl(item)})),
  });
}
