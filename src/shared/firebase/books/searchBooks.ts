import { collection, getDocs } from "firebase/firestore";

import { db } from "@shared/firebase/clientApp";
import type { CreatedBook } from "@shared/firebase/addBook";

export async function searchBooks(search: string): Promise<CreatedBook[]> {
  const normalizedSearch = search.trim().toLowerCase();

  if (!normalizedSearch) {
    return [];
  }

  const snapshot = await getDocs(collection(db, "books"));

  const books = snapshot.docs.filter(document => document.data().isHidden !== true).map((document) => ({
    id: document.id,
    ...document.data(),
  })) as CreatedBook[];

  return books
    .filter((book) => {
      const title = book.title?.toLowerCase() ?? "";

      const author = book.author?.toLowerCase() ?? "";

      return (
        title.includes(normalizedSearch) || author.includes(normalizedSearch)
      );
    })
    .slice(0, 6);
}
