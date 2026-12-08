import Link from "next/link";
import { ArrowUpRight, BookOpen, Sparkles, Tag, TrendingUp } from "lucide-react";

const quickCategories = [
  { title: "Новинки", subtitle: "Щойно на наших полицях", href: "/catalog?sort=new", icon: Sparkles, color: "bg-amber-100 text-amber-800" },
  { title: "Бестселери", subtitle: "Історії, які обирають", href: "/catalog?sort=bestsellers", icon: TrendingUp, color: "bg-emerald-100 text-emerald-800" },
  { title: "Акції", subtitle: "Більше книг за менше", href: "/catalog?sort=sale", icon: Tag, color: "bg-rose-100 text-rose-800" },
  { title: "До 300 ₴", subtitle: "Маленькі книжкові радощі", href: "/catalog?priceTo=300", icon: BookOpen, color: "bg-sky-100 text-sky-800" },
];

export function HomeQuickCategories() {
  return <section aria-label="Книжкові добірки" className="py-8 sm:py-12">
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {quickCategories.map(({ icon: Icon, ...item }) => <Link key={item.title} href={item.href} className="group rounded-2xl border bg-card p-4 transition duration-200 hover:-translate-y-1 hover:border-stone-400 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5">
        <div className="mb-5 flex items-center justify-between"><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}><Icon className="h-5 w-5" /></span><ArrowUpRight className="h-4 w-4 text-muted-foreground transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></div>
        <p className="font-semibold">{item.title}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{item.subtitle}</p>
      </Link>)}
    </div>
  </section>;
}
