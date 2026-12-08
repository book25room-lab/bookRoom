"use client";

import { useRef, useState } from "react";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useUserStore } from "@entities/user";
import type { CreatedBook } from "@shared/firebase/addBook";
import { deleteBook, setBookHidden } from "@shared/firebase/addBook/service";
import { Button } from "@shared/ui/button";

export function BookActions({ book, onChanged }: { book: CreatedBook; onChanged: () => void }) {
  const isAdmin = useUserStore(s => s.user?.isAdmin === true);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  if (!isAdmin) return null;

  async function perform(remove: boolean) {
    if (inFlight.current) return;
    if (remove && !window.confirm(`Видалити книгу «${book.title}» назавжди? Історія замовлень збережеться. Щоб тимчасово прибрати книгу з продажу, оберіть «Приховати».`)) return;
    inFlight.current = true;
    setBusy(true);
    try {
      if (remove) await deleteBook(book.id);
      else await setBookHidden(book.id, !book.isHidden);
      toast.success(remove ? "Книгу видалено" : book.isHidden ? "Книгу повернуто в продаж" : "Книгу приховано з продажу");
      onChanged();
    } catch {
      toast.error("Не вдалося зберегти зміни. Перевірте з’єднання та права адміністратора.");
    } finally { inFlight.current = false; setBusy(false); }
  }
  return <>
    <Button size="sm" variant="outline" disabled={busy} onClick={() => void perform(false)}>
      {book.isHidden ? <Eye /> : <EyeOff />}{book.isHidden ? "Повернути в продаж" : "Приховати"}
    </Button>
    <Button size="sm" variant="destructive" disabled={busy} onClick={() => void perform(true)}><Trash2 /> Видалити</Button>
  </>;
}
