import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone, ArrowUpRight } from "lucide-react";
import { bookstore } from "@shared/config/bookstore";

export function HomeFooter() {
  return (
    <footer className="mt-auto border-t border-[#e7ded1] bg-[#faf6ef] text-[#513b2c]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.2fr_1fr_1fr] lg:px-8">
        <div>
          <Link href="/" className="inline-flex items-center gap-3 text-lg font-semibold">
            <Image src="/images/brand/book-room.svg" alt="" width={56} height={56} />
            {bookstore.name}
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-[#786451]">Книги, ідеї та любов до читання. Разом із вами з 2009 року.</p>
          <nav aria-label="Навігація внизу сторінки" className="mt-5 flex gap-5 text-sm font-medium">
            <Link href="/about" className="underline-offset-4 hover:underline">Про нас</Link>
            <Link href="/catalog" className="underline-offset-4 hover:underline">Каталог книг</Link>
          </nav>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-widest">Зв’яжіться з нами</h2>
          <ul className="mt-5 space-y-4">{bookstore.contacts.map(contact => (
            <li key={contact.href}>
              <a href={contact.href} className="inline-flex items-center gap-3 text-sm underline-offset-4 hover:underline">
                <Phone aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{contact.phone}<span className="ml-2 text-[#786451]">{contact.name}</span></span>
              </a>
            </li>
          ))}</ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-widest">Завітайте до книгарні</h2>
          <address className="mt-5 flex gap-3 text-sm not-italic leading-6">
            <MapPin aria-hidden="true" className="mt-1 h-4 w-4 shrink-0" />{bookstore.address}
          </address>
          <a href={bookstore.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4">Відкрити Google Maps <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></a>
        </div>
      </div>
      <div className="mx-auto max-w-7xl border-t border-[#e7ded1] px-4 py-5 text-xs text-[#786451] sm:px-6 lg:px-8">© {new Date().getFullYear()} {bookstore.name}. Усі права захищені.</div>
    </footer>
  );
}
