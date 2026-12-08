"use client";

import { useEffect, useState, type ReactNode } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { notFound } from "next/navigation";
import { db } from "@shared/firebase/clientApp";
import { Button } from "@shared/ui/button";
import { Spinner } from "@shared/ui/spinner";

type Availability = "checking" | "available" | "unavailable" | "error";

export function BookAvailabilityGuard({ bookId, children }: { bookId: string; children: ReactNode }) {
  const [availability, setAvailability] = useState<Availability>("checking");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // A prefetched/restored Next.js page may predate hiding the book. Do not
    // render its content until Firestore has confirmed the current server state.
    return onSnapshot(doc(db, "books", bookId), { includeMetadataChanges: true }, snapshot => {
      if (snapshot.metadata.fromCache) return;
      setAvailability(!snapshot.exists() || snapshot.data().isHidden === true
        ? "unavailable"
        : "available");
    }, error => {
      setAvailability(error.code === "permission-denied" ? "unavailable" : "error");
    });
  }, [bookId, attempt]);

  if (availability === "unavailable") notFound();
  if (availability === "error") return <div className="space-y-4 px-4 py-12 text-center" role="alert">
    <p>Не вдалося перевірити доступність книги. Перевірте з’єднання.</p>
    <Button variant="outline" onClick={() => { setAvailability("checking"); setAttempt(value => value + 1); }}>Спробувати ще раз</Button>
  </div>;
  if (availability === "checking") return <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Завантаження">
    <Spinner />
  </div>;
  return children;
}
