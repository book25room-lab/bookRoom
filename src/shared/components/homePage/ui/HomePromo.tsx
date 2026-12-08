import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@shared/ui/button";

export function HomePromo() {
  return (
    <section className="mb-14 overflow-hidden rounded-[2rem] border border-stone-200 bg-[#f4eee5] text-[#30271e] sm:mb-20">
      <div className="grid lg:grid-cols-2">
        <div className="relative min-h-64 sm:min-h-80 lg:order-2 lg:min-h-[420px]">
          <Image src="/images/home/reading-moment.jpg" alt="Розгорнута книга, кава та сонячне світло на лляній скатертині" fill sizes="(min-width: 1024px) 640px, 100vw" className="object-cover" />
        </div>
        <div className="flex flex-col justify-center p-7 sm:p-10 lg:order-1 lg:p-14">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#816447]">Маленький подарунок собі</p>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Більше історій.<br /><span className="font-serif italic">Приємніші ціни.</span></h2>
          <p className="mt-5 max-w-md text-sm leading-7 text-[#6e6154]">Саме час поповнити домашню бібліотеку. Знаходьте книги зі знижками та залишайте більше місця для нових відкриттів.</p>
          <Button asChild className="mt-7 h-12 w-fit rounded-xl bg-[#30271e] px-6 text-white hover:bg-[#4b3b2b]"><Link href="/catalog?sort=sale">Знайти свою книгу<ArrowUpRight className="ml-2 h-4 w-4" /></Link></Button>
        </div>
      </div>
    </section>
  );
}
