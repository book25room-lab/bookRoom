"use client";

import { useEffect, useState } from "react";
import { Banknote, BookOpen, RefreshCw, ShoppingBag, Wallet } from "lucide-react";
import { Button } from "@shared/ui/button";
import { Input } from "@shared/ui/input";
import { Label } from "@shared/ui/label";
import { Spinner } from "@shared/ui/spinner";
import { getSalesStatistics } from "@shared/firebase/orders/statistics";
import { presetRange, validDate } from "./model.mjs";
import { RevenueChart, StatusChart } from "./Charts";

type StatisticsData = Awaited<ReturnType<typeof getSalesStatistics>>;
const presets = [{id:"day",label:"День"}, {id:"week",label:"Тиждень"}, {id:"month",label:"Місяць"}, {id:"year",label:"Рік"}];
const money = (value: number) => `${value.toLocaleString("uk-UA", {maximumFractionDigits:2})} ₴`;

export function Statistics() {
  const [period, setPeriod] = useState("month");
  const [range, setRange] = useState(() => presetRange("month"));
  const [draft, setDraft] = useState(range);
  const [result, setResult] = useState<{key: string; data: StatisticsData} | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const key = `${range.start}/${range.end}/${revision}`;
  useEffect(() => {
    let cancelled = false;
    getSalesStatistics(range.start, range.end).then(data => {
      if (!cancelled) {setResult({key, data});setError(null);}
    }).catch(() => {
      if (!cancelled) {setResult(null);setError("Не вдалося завантажити статистику. Перевірте з’єднання та доступ до замовлень.");}
    });
    return () => { cancelled = true; };
  }, [range.start, range.end, key]);
  const data = result?.key === key ? result.data : null;
  const invalid = !validDate(draft.start) || !validDate(draft.end) || draft.start > draft.end || Number(draft.end.slice(0,4)) - Number(draft.start.slice(0,4)) > 10;
  function choosePeriod(id: string) {
    const next = presetRange(id);
    setPeriod(id);setRange(next);setDraft(next);setError(null);
  }
  function refresh() {
    if (period !== "custom") { const next = presetRange(period);setRange(next);setDraft(next); }
    setError(null);setRevision(value => value + 1);
  }
  return <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6">
    <header className="flex flex-wrap items-start justify-between gap-4"><div><h1 className="text-3xl font-bold tracking-tight">Статистика продажів</h1><p className="mt-2 text-sm text-muted-foreground">Виручка, популярні книги та динаміка замовлень.</p></div><Button variant="outline" onClick={refresh}><RefreshCw className="h-4 w-4" /> Оновити</Button></header>
    <section aria-label="Період статистики" className="space-y-5 rounded-2xl border bg-card p-5">
      <div className="flex flex-wrap gap-2">{presets.map(item => <Button key={item.id} size="sm" variant={period === item.id ? "default" : "outline"} aria-pressed={period === item.id} onClick={() => choosePeriod(item.id)}>{item.label}</Button>)}<Button size="sm" variant={period === "custom" ? "default" : "outline"} aria-pressed={period === "custom"} onClick={() => setPeriod("custom")}>Власний період</Button></div>
      {period === "custom" && <form className="flex flex-wrap items-end gap-3" onSubmit={event => {event.preventDefault();if (!invalid) {setRange({...draft});setError(null);setRevision(v => v + 1);}}}>
        <div className="space-y-2"><Label htmlFor="stats-start">Від</Label><Input id="stats-start" type="date" required value={draft.start} onChange={event => setDraft({...draft,start:event.target.value})} /></div>
        <div className="space-y-2"><Label htmlFor="stats-end">До (включно)</Label><Input id="stats-end" type="date" required value={draft.end} onChange={event => setDraft({...draft,end:event.target.value})} /></div>
        <Button disabled={invalid}>Застосувати</Button>{invalid && <p className="w-full text-sm text-destructive" role="status">Оберіть коректні дати: початок не пізніше кінця, період до 10 років.</p>}
      </form>}
      <p className="text-sm text-muted-foreground">{range.start} — {range.end} · Часовий пояс: Київ. День — сьогодні, тиждень — останні 7 днів, місяць і рік — від їх початку.</p>
    </section>
    <p className="text-sm leading-6 text-muted-foreground">Продажі рахуються лише за замовленнями зі статусом «Виконано», створеними в обраний період. Виручка — сума після знижок, без доставки. Це сума виконаних замовлень, а не звіт про фактичні платежі; повернені та скасовані виключені.</p>
    {error ? <div role="alert" className="space-y-3 rounded-2xl border p-6"><p>{error}</p><Button variant="outline" onClick={refresh}>Спробувати ще раз</Button></div>
      : !data ? <div role="status" aria-label="Завантаження статистики" className="flex justify-center py-16"><Spinner /></div>
      : <>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[
          {label:"Виручка",value:money(data.revenue),icon:Banknote},
          {label:"Виконано замовлень",value:data.completed.toLocaleString("uk-UA"),icon:ShoppingBag},
          {label:"Продано книг",value:data.units.toLocaleString("uk-UA"),icon:BookOpen},
          {label:"Середній чек",value:money(data.average),icon:Wallet},
        ].map(({label,value,icon:Icon}) => <section key={label} className="rounded-2xl border bg-card p-5"><div className="flex items-center justify-between text-sm text-muted-foreground"><h2>{label}</h2><Icon className="h-5 w-5" /></div><p className="mt-4 text-2xl font-bold tabular-nums">{value}</p></section>)}</div>
        {data.count === 0 && <p role="status" className="rounded-xl border border-dashed p-5 text-center text-muted-foreground">За цей період замовлень ще немає. Спробуйте обрати інші дати.</p>}
        <div className="grid gap-6 lg:grid-cols-2"><section className="min-w-0 rounded-2xl border bg-card p-5"><h2 className="text-lg font-semibold">Динаміка виручки</h2><p className="mb-5 mt-1 text-sm text-muted-foreground">{data.monthly ? "За місяцями" : "За днями"} · виконані замовлення</p><RevenueChart points={data.timeline} monthly={data.monthly} /></section>
          <section className="rounded-2xl border bg-card p-5"><h2 className="text-lg font-semibold">Статуси замовлень</h2><p className="mb-6 mt-1 text-sm text-muted-foreground">Усі замовлення, створені за обраний період</p><StatusChart statuses={data.statuses} /></section></div>
        <section className="overflow-hidden rounded-2xl border bg-card"><div className="p-5"><h2 className="text-lg font-semibold">Найпопулярніші книги</h2><p className="mt-1 text-sm text-muted-foreground">Топ-10 за кількістю проданих примірників у виконаних замовленнях.</p></div>
          {data.topBooks.length ? <div className="overflow-x-auto"><table className="w-full min-w-[500px] text-sm"><thead className="border-y bg-muted/40 text-left text-muted-foreground"><tr><th scope="col" className="p-4">№</th><th scope="col" className="p-4">Книга</th><th scope="col" className="p-4 text-right">Продано, шт.</th><th scope="col" className="p-4 text-right">Виручка</th></tr></thead><tbody>{data.topBooks.slice(0,10).map((book,index) => <tr key={book.id || `${book.title}-${book.author}`} className="border-b last:border-0"><td className="p-4 text-muted-foreground">{index + 1}</td><td className="p-4"><p className="font-medium">{book.title || "Без назви"}</p><p className="mt-1 text-muted-foreground">{book.author}</p></td><td className="p-4 text-right tabular-nums">{book.quantity}</td><td className="p-4 text-right font-medium tabular-nums">{money(book.revenue)}</td></tr>)}</tbody></table></div> : <p className="px-5 pb-8 text-sm text-muted-foreground">Виконаних продажів книг за цей період немає.</p>}
        </section>
      </>}
  </main>;
}
