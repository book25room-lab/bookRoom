import Link from "next/link";
import { Button } from "@shared/ui/button";

export default function BookNotFound() {
  return <main className="mx-auto max-w-lg space-y-4 px-4 py-16 text-center">
    <p className="text-sm text-muted-foreground">404</p>
    <h1 className="text-2xl font-bold">Книгу не знайдено</h1>
    <p className="text-muted-foreground">Ця книга недоступна для перегляду або більше не продається.</p>
    <Button asChild><Link href="/catalog">Перейти до каталогу</Link></Button>
  </main>;
}
