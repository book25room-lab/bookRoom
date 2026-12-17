import { CATEGORIES, categoryCount, childrenOf, selectedPath, SEPARATOR } from "@shared/catalog/categories.mjs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@shared/ui/select";
import type { CreatedBook } from "@shared/firebase/addBook";

interface Props { value: string; books: CreatedBook[]; onChange: (value: string) => void; }
export function CategoryFilters({ value, books, onChange }: Props) {
  const path = selectedPath(value);
  const labels = CATEGORIES.find(c => c.path === path)?.labels ?? [];
  const root = labels[0] ?? '';
  const sub = labels.slice(0, 2).join(SEPARATOR);
  const children = root ? childrenOf(root) : [];
  const grandchildren = labels.length > 1 ? childrenOf(sub) : [];
  // Keep old or ambiguous tags discoverable without guessing a new precise category.
  const legacy = [...new Set(books.flatMap(b => b.genres ?? []).filter(g => !CATEGORIES.some(c => c.path === g)))];
  if (value && !path && !legacy.includes(value)) legacy.push(value);
  return <div className="space-y-3">
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <CategorySelect label="Основна категорія" value={root || "all"} onChange={v => onChange(v === "all" ? "" : v)} allValue="all" allLabel="Усі категорії" categories={childrenOf()} books={books} />
      {children.length > 0 && <CategorySelect label="Підкатегорія" value={labels.length > 1 ? sub : root} onChange={onChange} allValue={root} allLabel="Увесь розділ" categories={children} books={books} />}
      {grandchildren.length > 0 && <CategorySelect label="Тип видання" value={labels.length > 2 ? path : sub} onChange={onChange} allValue={sub} allLabel="Усі типи видань" categories={grandchildren} books={books} />}
    </div>
    {value && <div className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground" aria-label="Обрана категорія">
      <button type="button" className="rounded px-1 py-1 underline hover:text-foreground" onClick={() => onChange('')}>Усі книги</button>
      {(labels.length ? labels : [value]).map((label, i) => <span key={i} className="flex items-center gap-1"><span aria-hidden="true">›</span><button type="button" className="rounded px-1 py-1 hover:text-foreground" onClick={() => onChange(labels.length ? labels.slice(0, i + 1).join(SEPARATOR) : value)}>{label}</button></span>)}
    </div>}
    {legacy.length > 0 && <details className="text-xs text-muted-foreground"><summary className="cursor-pointer py-1">Жанри попереднього каталогу</summary><div className="mt-2 flex flex-wrap gap-2">{legacy.sort((a,b) => a.localeCompare(b, 'uk')).map(g => <button type="button" key={g} aria-pressed={value === g} onClick={() => onChange(g)} className={`rounded-full border px-3 py-2 ${value === g ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'}`}>{g} ({categoryCount(books, g)})</button>)}</div></details>}
    <p className="text-xs text-muted-foreground">Основний розділ включає всі його підкатегорії. У дужках — кількість книг у каталозі до застосування пошуку та ціни.</p>
  </div>;
}


function CategorySelect({ label, value, onChange, allValue, allLabel, categories, books }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  allValue: string;
  allLabel: string;
  categories: ReturnType<typeof childrenOf>;
  books: CreatedBook[];
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <span className="block text-xs text-muted-foreground">{label}</span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label} className="w-full min-w-0 rounded-xl px-3 data-[size=default]:h-11 [&_[data-slot=select-value]]:min-w-0 [&_[data-slot=select-value]]:truncate">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" align="start" className="max-w-[calc(100vw-2rem)]">
          <SelectItem value={allValue}>{allLabel}</SelectItem>
          {categories.map(category => (
            <SelectItem key={category.path} value={category.path}>
              {category.label} ({categoryCount(books, category.path)})
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
