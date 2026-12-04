import { notFound } from "next/navigation";
import BookReferencePage, { bookReferenceMetadata } from "../../../../../components/BookReferencePage";
import { onePieceReferences } from "../../../../../lib/book-references";

type Params = { slug: string; number: string };
const slug = "1999-bandai-one-piece";
export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return onePieceReferences.map(page => ({ slug, number: String(page.number) }));
}

function referenceFor(params: Params) {
  if (params.slug !== slug) notFound();
  const page = onePieceReferences.find(item => String(item.number) === params.number);
  if (!page) notFound();
  return page;
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  return bookReferenceMetadata(referenceFor(await params));
}

export default async function OnePieceBookPage({ params }: { params: Promise<Params> }) {
  return <BookReferencePage page={referenceFor(await params)} />;
}
