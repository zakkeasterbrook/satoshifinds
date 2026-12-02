import { buildSearchIndex } from "../../lib/search-index";

// Hourly ISR so scheduled posts appear without a full rebuild.
export const revalidate = 3600;
export const dynamic = "force-static";

export async function GET() {
  const index = await buildSearchIndex();
  return Response.json(index, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
