import Link from "next/link";
import { ArrowUpRight, GraduationCap, BookOpen, Lightbulb, Gift } from "lucide-react";
import { CATEGORY_TREE, categoryHref, SEPARATOR } from "@shared/catalog/categories.mjs";

const styles = [
  { icon: GraduationCap, color: 'bg-sky-100 text-sky-900', text: 'Від перших уроків до підготовки до НМТ', picks: ['Початкова школа', 'Середня школа', 'Старша школа', 'Для вчителів'] },
  { icon: BookOpen, color: 'bg-rose-100 text-rose-900', text: 'Історії, у яких хочеться залишитися', picks: ['Дитячі книжки', 'Детективи', 'Фентезі', 'Любовні романи'] },
  { icon: Lightbulb, color: 'bg-emerald-100 text-emerald-900', text: 'Нові ідеї, знання та відкриття', picks: ['Психологія', 'Бізнес', 'Саморозвиток та мотивація', 'Історія та культура'] },
  { icon: Gift, color: 'bg-amber-100 text-amber-900', text: 'Особливі видання для дорогих людей', picks: [] },
];
export function HomeGenreCollections() {
  return <section aria-labelledby="genre-collections" className="pb-12 sm:pb-16">
    <div className="mb-6 flex items-end justify-between gap-4"><div><p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">Знайдіть своє</p><h2 id="genre-collections" className="text-2xl font-bold sm:text-3xl">Книжкові світи</h2></div><Link href="/catalog" className="shrink-0 text-sm underline underline-offset-4">Усі книги</Link></div>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{CATEGORY_TREE.map((c, index) => {
      const { icon: Icon, color, text, picks } = styles[index];
      return <div key={c.label} className="flex flex-col rounded-3xl border bg-card p-5 sm:p-6">
        <Link href={categoryHref(c.label)} className="group block"><div className="mb-5 flex items-center justify-between"><span className={`rounded-2xl p-3 ${color}`}><Icon aria-hidden="true" className="h-6 w-6" /></span><ArrowUpRight aria-hidden="true" className="h-5 w-5 text-muted-foreground transition group-hover:-translate-y-1 group-hover:translate-x-1" /></div><h3 className="text-lg font-semibold group-hover:underline">{c.label}</h3><p className="mb-5 mt-2 text-sm leading-6 text-muted-foreground">{text}</p></Link>
        {picks.length > 0 && <ul className="mt-auto space-y-2 border-t pt-4">{picks.map(pick => <li key={pick}><Link href={categoryHref(c.label + SEPARATOR + pick)} className="text-sm text-muted-foreground hover:text-foreground hover:underline">{pick}</Link></li>)}</ul>}
        {!picks.length && <Link href={categoryHref(c.label)} className="mt-auto border-t pt-4 text-sm font-medium hover:underline">Обрати подарунок →</Link>}
      </div>;
    })}</div>
  </section>;
}
