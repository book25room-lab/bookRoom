import Image from "next/image";

export function HomeFooter() {
  return (
    <footer className="border-t border-neutral-100">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-center gap-2 font-semibold text-black">
          <Image src="/images/brand/book-room.svg" alt="" width={48} height={48} />
          Книжкова кімната
        </div>

        <p>© 2026 Книжкова кімната. Усі права захищені.</p>
      </div>
    </footer>
  );
}
