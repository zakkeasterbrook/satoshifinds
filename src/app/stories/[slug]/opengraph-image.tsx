import { notFound } from "next/navigation";

import { getReport } from "../../../lib/reports";
import { ogContentType, ogImageResponse, ogSize } from "../../../lib/og-image";

export const alt = "Story from Satoshi Finds";
export const size = ogSize;
export const contentType = ogContentType;
export const runtime = "nodejs";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const report = getReport((await params).slug);
  if (!report) notFound();
  return ogImageResponse({
    title: report.title,
    label: `${report.category} / ${report.kind}`,
    description: report.excerpt,
    image: report.image || report.scans[0]?.front,
  });
}
