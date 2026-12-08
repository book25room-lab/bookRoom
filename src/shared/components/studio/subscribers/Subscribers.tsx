"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query, Timestamp } from "firebase/firestore";
import { db } from "@shared/firebase/clientApp";
import { Input } from "@shared/ui/input";
import { Button } from "@shared/ui/button";
import { Spinner } from "@shared/ui/spinner";
import { useUserStore } from "@entities/user";

type Subscriber = { id: string; email: string; consentAt: Date | null };

export function Subscribers() {
  const isAdmin = useUserStore(s => s.user?.isAdmin === true);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!isAdmin) return;
    return onSnapshot(query(collection(db, "newsletterSubscribers"), orderBy("consentAt", "desc")), snapshot => {
      setSubscribers(snapshot.docs.map(doc => {
        const data = doc.data();
        return { id: doc.id, email: String(data.email ?? ""), consentAt: data.consentAt instanceof Timestamp ? data.consentAt.toDate() : null };
      }));
      setLoading(false);
      setError(false);
    }, () => { setLoading(false); setError(true); });
  }, [isAdmin, retry]);

  if (!isAdmin) return null;
  const filtered = subscribers.filter(s => s.email.includes(search.trim().toLowerCase()));

  return <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-8">
    <div>
      <h1 className="text-3xl font-bold">Підписники</h1>
      <p className="mt-2 text-muted-foreground">Адреси, залишені зі згодою на новини та пропозиції. Листи поки не надсилаються.</p>
      <p className="mt-2 text-sm text-muted-foreground">Володіння email ще не підтверджено. Дата — останнє надання згоди через форму.</p>
    </div>
    {loading ? <div role="status" aria-label="Завантаження"><Spinner /></div> : error ?
      <div role="alert" className="space-y-3"><p>Не вдалося завантажити підписників. Перевірте з’єднання та права доступу.</p><Button onClick={() => { setLoading(true); setError(false); setRetry(v => v + 1); }}>Спробувати ще раз</Button></div> : <>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-medium">Усього: {subscribers.length}</p>
          <Input aria-label="Пошук за email" placeholder="Пошук за email" value={search} onChange={e => setSearch(e.target.value)} className="sm:max-w-sm" />
        </div>
        {!filtered.length ? <p className="rounded-xl border p-8 text-center text-muted-foreground">{subscribers.length ? "За вашим запитом нікого не знайдено." : "Підписників поки немає."}</p> :
          <div className="overflow-x-auto rounded-xl border"><table className="w-full text-left text-sm">
            <thead className="bg-muted"><tr><th className="p-4">Email</th><th className="p-4">Згода на розсилку</th><th className="p-4">Дата згоди</th></tr></thead>
            <tbody>{filtered.map(s => <tr key={s.id} className="border-t"><td className="p-4 break-all">{s.email}</td><td className="p-4">Надана через форму</td><td className="whitespace-nowrap p-4">{s.consentAt?.toLocaleString("uk-UA", { timeZone: "Europe/Kyiv" }) ?? "—"}</td></tr>)}</tbody>
          </table></div>}
      </>}
  </main>;
}
