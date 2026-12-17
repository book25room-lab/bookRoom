import Link from "next/link";
import { CATEGORY_TREE, categoryHref } from "@shared/catalog/categories.mjs";

export function HomeCategories() {
  return <nav aria-label="Основні категорії книг" className="flex gap-2 overflow-x-auto py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
    {CATEGORY_TREE.map(c => <Link key={c.label} href={categoryHref(c.label)} className="shrink-0 rounded-full border bg-background px-4 py-2 text-sm font-medium text-muted-foreground transition hover:border-foreground/30 hover:bg-muted hover:text-foreground">{c.label}</Link>)}
  </nav>;
}
