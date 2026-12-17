import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Coffee, Heart, MapPin, Phone } from "lucide-react";
import { bookstore } from "@shared/config/bookstore";

export const metadata: Metadata = {
  title: "Про нас — Книжкова кімната",
  description: "Книжкова кімната — книгарня з 2009 року та книгарня-кав’ярня в Сумах. Наша історія, контакти та адреса: вул. М. Лушпи, 15.",
};

export default function AboutPage() {
  return (
    <main className="bg-[#fffdf9] text-[#432e22]">
      <section className="mx-auto max-w-7xl px-4 pb-14 pt-8 sm:px-6 sm:pb-20 lg:px-8">
        <nav aria-label="Навігаційний ланцюжок" className="mb-8 flex gap-2 text-sm text-[#806b58]">
          <Link href="/" className="hover:underline">Головна</Link><span aria-hidden="true">/</span><span aria-current="page">Про нас</span>
        </nav>
        <div className="grid items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div>
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.22em] text-[#9a663e]">Книжкова кімната · з 2009 року</p>
            <h1 className="font-serif text-5xl leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">Місце, де<br />живуть <span className="italic text-[#9a663e]">книги</span><br />та любов до читання</h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-[#786451]"><strong className="font-medium text-[#432e22]">«Книжкова кімната» — це книгарня, яка вже з 2009 року об’єднує людей навколо любові до читання.</strong></p>
            <a href="#visit" className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#513624] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#725035]">Завітайте до нас <ArrowRight aria-hidden="true" className="h-4 w-4" /></a>
          </div>
          <div className="relative overflow-hidden rounded-t-[10rem] rounded-b-3xl bg-[#f6e6d1] px-8 pb-10 pt-10 sm:px-12">
            <Image src="/images/brand/book-room.svg" alt="Ілюстрація затишної книжкової кімнати з полицями, лампою та чашкою кави" width={480} height={480} priority className="mx-auto h-auto w-full max-w-md" />
            <p className="mt-5 text-center font-serif text-2xl italic text-[#785334]">Для книг. Для розмов. Для вас.</p>
          </div>
        </div>
      </section>

      <section className="border-y border-[#eadfce] bg-[#f8f1e6]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6 lg:px-8">
          {[
            { icon: BookOpen, title: "Для кожного читача", text: "Від перших дитячих історій до улюбленої класики." },
            { icon: Coffee, title: "Книги та кава", text: "Простір для зустрічей, спілкування й відпочинку." },
            { icon: Heart, title: "З любов’ю до Сум", text: "Створюємо місце тепла, спокою та натхнення." },
          ].map(({ icon: Icon, title, text }) => <div key={title} className="flex gap-4"><Icon aria-hidden="true" className="mt-1 h-6 w-6 shrink-0 text-[#9a663e]" /><div><h2 className="font-semibold">{title}</h2><p className="mt-2 text-sm leading-6 text-[#786451]">{text}</p></div></div>)}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20 lg:px-8">
        <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9a663e]">Наша історія</p><h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">Більше, ніж<br />книгарня</h2></div>
        <div className="space-y-6 text-base leading-8 text-[#786451]">
          <p>У нас ви знайдете широкий асортимент літератури для читачів будь-якого віку та вподобань: від дитячих і шкільних видань до художньої класики, сучасної прози та популярної літератури. Ми прагнемо, щоб кожен міг знайти саме ту книгу, яка надихне, зацікавить, допоможе відкрити щось нове або просто подарує приємні години читання.</p>
          <p>Навіть у часи великих випробувань ми продовжуємо вірити в силу книг і важливість затишних місць, де люди можуть зустрічатися, спілкуватися та відпочивати.</p>
          <p>Саме тому під час повномасштабної війни ми наважилися відкрити книгарню-кав’ярню в прифронтових Сумах. Це наш спосіб створювати простір тепла, спокою та натхнення для мешканців і гостей міста.</p>
          <div className="rounded-3xl border border-[#eadfce] bg-[#f8f1e6] p-7 sm:p-9"><p className="font-serif text-2xl leading-relaxed text-[#513624]"><strong className="font-normal">Ми віримо, що хороша книга завжди знаходить свого читача, а затишна атмосфера робить цю зустріч ще приємнішою.</strong></p></div>
          <p>Будемо раді бачити вас у «Книжковій кімнаті» — місці, де живуть книги, ідеї та любов до читання!</p>
        </div>
      </section>

      <section id="visit" className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] border border-[#eadfce] bg-white lg:grid lg:grid-cols-[0.8fr_1.2fr]">
          <div className="p-7 sm:p-10 lg:p-12">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9a663e]">Контакти</p>
            <h2 className="mt-4 font-serif text-4xl">Чекаємо на вас</h2>
            <address className="mt-7 flex items-start gap-3 text-base not-italic leading-7"><MapPin aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-[#9a663e]" />{bookstore.address}</address>
            <ul className="mt-7 space-y-5">{bookstore.contacts.map(contact => <li key={contact.href}><a href={contact.href} className="inline-flex items-center gap-3 underline-offset-4 hover:underline"><Phone aria-hidden="true" className="h-5 w-5 text-[#9a663e]" /><span className="font-medium">{contact.phone}<span className="mt-1 block text-sm font-normal text-[#786451]">{contact.name}</span></span></a></li>)}</ul>
            <a href={bookstore.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4">Відкрити магазин у Google Maps <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></a>
          </div>
          <iframe title="Книжкова кімната на карті Сум" src={bookstore.mapEmbedUrl} width="640" height="480" loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" className="h-[360px] w-full border-0 bg-[#f8f1e6] sm:h-[440px] lg:h-full lg:min-h-[480px]" />
        </div>
      </section>
    </main>
  );
}
