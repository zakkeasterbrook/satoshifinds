import BookReferencePage, { bookReferenceMetadata } from "../../../../components/BookReferencePage";
import { pikachuIdentification } from "../../../../lib/book-references";

export const metadata = bookReferenceMetadata(pikachuIdentification);

export default function PikachuBookPage() {
  return <BookReferencePage page={pikachuIdentification} />;
}
