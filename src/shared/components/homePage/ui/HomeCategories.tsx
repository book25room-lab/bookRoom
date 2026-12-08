import Link from "next/link";

interface Props {
  categories: string[];
}

export function HomeCategories({ categories }: Props) {
  if (categories.length === 0) {
    return null;
  }

  return (
    <div className="flex gap-2 overflow-x-auto py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {categories.map((category) => (
        <Link
          key={category}
          href={`/catalog?genre=${encodeURIComponent(category)}`}
          className="shrink-0 rounded-full border bg-background px-4 py-2 text-sm font-medium text-muted-foreground transition hover:border-foreground/30 hover:bg-muted hover:text-foreground"
        >
          {category}
        </Link>
      ))}
    </div>
  );
}
