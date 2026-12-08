import { getApp, getApps, initializeApp } from "firebase/app";
import { doc, getDocFromServer, getFirestore } from "firebase/firestore";
import { notFound } from "next/navigation";
import { firebaseConfig } from "@shared/firebase/lib/config";
import { BookAvailabilityGuard } from "@shared/components/bookInfo/BookAvailabilityGuard";
import { BookInfo } from "@shared/components/bookInfo/BookInfo";

export const dynamic = "force-dynamic";

export default async function Book({ params }: { params: Promise<{ bookId: string }> }) {
  const { bookId } = await params;
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const snapshot = await getDocFromServer(doc(getFirestore(app), "books", bookId));
  // Check on the server as well: direct URLs to hidden/deleted books return 404.
  if (!snapshot.exists() || snapshot.data().isHidden === true) notFound();
  return <main><BookAvailabilityGuard key={bookId} bookId={bookId}><BookInfo /></BookAvailabilityGuard></main>;
}
