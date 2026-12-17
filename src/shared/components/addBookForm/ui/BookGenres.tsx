"use client";
import { useState } from "react";
import { X, Search } from "lucide-react";
import { Card, CardContent } from "@shared/ui/card";
import { Input } from "@shared/ui/input";
import { CATEGORY_TREE, CATEGORIES, SEPARATOR } from "@shared/catalog/categories.mjs";

interface Props { value: string[]; onToggle: (genre: string) => void; }
type Branch = { label: string; children: Branch[] };

export function BookGenres({ value, onToggle }: Props) {
  const [search, setSearch] = useState('');
  const query = search.trim().toLocaleLowerCase('uk');
  const legacy = value.filter(v => !CATEGORIES.some(c => c.path === v));
  function checkbox(path: string, label: string) {
    return <label className="flex cursor-pointer items-start gap-3 rounded-lg px-3 py-2 text-sm hover:bg-muted">
      <input type="checkbox" checked={value.includes(path)} onChange={() => onToggle(path)} className="mt-1 h-4 w-4 shrink-0 accent-amber-800" />
      <span>{label}</span>
    </label>;
  }
  function branch(n: Branch, parent = ''): React.ReactNode {
    const path = parent ? parent + SEPARATOR + n.label : n.label;
    if (!n.children.length) return <div key={path}>{checkbox(path, n.label)}</div>;
    return <details key={path} open={value.some(v => v === path || v.startsWith(path + SEPARATOR)) || undefined} className="rounded-xl border bg-background p-2">
      <summary className="cursor-pointer rounded-lg px-2 py-2 text-sm font-semibold">{n.label}</summary>
      {checkbox(path, `Увесь розділ «${n.label}»`)}
      <div className="ml-3 space-y-1 border-l pl-2">{n.children.map(child => branch(child, path))}</div>
    </details>;
  }
  return <Card className="rounded-3xl border-neutral-200 shadow-sm"><CardContent className="p-5 md:p-6">
    <h2 className="text-base font-semibold">Категорії та жанри</h2>
    <p className="mt-2 text-sm leading-6 text-muted-foreground">Розгорніть розділ і оберіть потрібні підкатегорії. Можна вибрати декілька. Батьківські розділи враховуються у фільтрах автоматично — додавати їх окремо не потрібно.</p>
    {value.length > 0 && <div className="my-4 flex flex-wrap gap-2">{value.map(v => <button type="button" key={v} onClick={() => onToggle(v)} aria-label={`Прибрати категорію ${v}`} className="inline-flex items-center gap-2 rounded-xl border bg-muted px-3 py-2 text-left text-xs">{v}<X className="h-3.5 w-3.5 shrink-0" /></button>)}</div>}
    {legacy.length > 0 && <p className="my-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Збережені раніше жанри залишено. За потреби замініть їх точними категоріями з дерева нижче.</p>}
    <div className="relative my-4"><Search aria-hidden="true" className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><Input aria-label="Пошук категорій" placeholder="Знайти категорію, наприклад підручники" className="pl-9" value={search} onChange={e => setSearch(e.target.value)} /></div>
    <div className="max-h-[480px] space-y-2 overflow-y-auto pr-1">{query ? CATEGORIES.filter(c => c.path.toLocaleLowerCase('uk').includes(query)).map(c => <div key={c.path}>{checkbox(c.path, c.path)}</div>) : CATEGORY_TREE.map(n => branch(n))}</div>
    {query && !CATEGORIES.some(c => c.path.toLocaleLowerCase('uk').includes(query)) && <p className="py-3 text-sm text-muted-foreground">Категорій не знайдено.</p>}
  </CardContent></Card>;
}
