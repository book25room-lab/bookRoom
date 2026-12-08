import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Sparkles } from "lucide-react";
import { Button } from "@shared/ui/button";

export function HomeHero() {
  return (
    <section className="relative isolate overflow-hidden rounded-[2rem] bg-[#201b16] text-white">
      <div className="relative h-64 sm:h-80 lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-3/5">
        <Image src="/images/home/reading-corner.jpg" alt="Книги та кава в затишному куточку для читання" fill priority sizes="(min-width: 1024px) 760px, 100vw" className="object-cover object-[70%_60%]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#201b16] via-transparent to-transparent lg:bg-gradient-to-r" />
      </div>
      <div className="relative px-6 pb-10 pt-2 sm:px-10 sm:pb-14 lg:max-w-[60%] lg:px-14 lg:py-20">
        <p className="mb-6 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-amber-200/90"><Sparkles className="h-4 w-4" /> Ваша наступна улюблена історія</p>
        <h1 className="text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">Книги, які<br /><span className="font-serif italic text-[#e8c9a3]">хочеться</span> читати.</h1>
        <p className="mt-6 max-w-sm text-sm leading-7 text-stone-300 sm:text-base">Залиште метушню за дверима. Обирайте історію, готуйте улюблений напій і знаходьте час для себе.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button asChild className="h-12 rounded-xl bg-[#e8c9a3] px-6 text-[#201b16] hover:bg-[#f3dabc]"><Link href="/catalog">Обрати книгу<ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
          <Button asChild variant="outline" className="h-12 rounded-xl border-white/25 bg-transparent px-6 text-white hover:bg-white/10 hover:text-white"><Link href="/catalog?sort=new">Переглянути новинки</Link></Button>
        </div>
        <div className="mt-9 flex items-center gap-3 border-t border-white/15 pt-5 text-xs text-stone-300"><BookOpen className="h-5 w-5 text-[#e8c9a3]" /><span>Великі пригоди починаються з першої сторінки.</span></div>
      </div>
    </section>
  );
}
