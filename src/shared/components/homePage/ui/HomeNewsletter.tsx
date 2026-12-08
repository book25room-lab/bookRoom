"use client";

import { useRef, useState, type FormEvent } from "react";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "@shared/firebase/clientApp";
import { Button } from "@shared/ui/button";
import { Input } from "@shared/ui/input";

export function HomeNewsletter() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const inFlight = useRef(false);

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || !consent) return;
    const normalized = email.trim().toLowerCase();
    if (!/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(normalized) || normalized.length > 254) {
      setMessage("Введіть коректну email-адресу.");
      return;
    }
    inFlight.current = true;
    setBusy(true);
    setMessage("");
    try {
      await setDoc(doc(db, "newsletterSubscribers", normalized), {
        email: normalized, consent: true, consentVersion: "newsletter-v1", source: "home", consentAt: serverTimestamp(),
      });
      setMessage("Дякуємо! Ваш email та згоду збережено.");
      setEmail("");
      setConsent(false);
    } catch {
      setMessage("Не вдалося зберегти підписку. Спробуйте ще раз пізніше.");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }
  return (
    <section className="mb-14 rounded-[2rem] bg-black px-6 py-10 text-white sm:mb-20 sm:px-10 sm:py-14">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-2xl font-bold sm:text-3xl">
          Не пропускайте новинки
        </h2>

        <p className="mt-3 text-sm leading-6 text-neutral-400">
          Слідкуйте за новими книгами, знижками та спеціальними пропозиціями.
        </p>

        <form onSubmit={subscribe} className="mx-auto mt-6 max-w-md">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            type="email"
            aria-label="Ваш email"
            required
            maxLength={254}
            autoComplete="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            disabled={busy}
            placeholder="Ваш email"
            className="h-11 rounded-xl border-white/10 bg-white/10 text-white placeholder:text-neutral-500"
          />

          <Button
            type="submit"
            disabled={busy || !consent}
            className="h-11 rounded-xl bg-white px-6 text-black hover:bg-neutral-200"
          >
            {busy ? "Зберігаємо…" : "Підписатися"}
          </Button>
        </div>
        <label className="mt-4 flex items-start gap-2 text-left text-sm text-neutral-300">
          <input type="checkbox" required checked={consent} disabled={busy} onChange={e => setConsent(e.target.checked)} className="mt-1 shrink-0" />
          Я погоджуюся на зберігання мого email для отримання новин, знижок та спеціальних пропозицій від «Книжкової кімнати».
        </label>
        <p role="status" className="mt-3 text-sm text-neutral-200">{message}</p>
        </form>
      </div>
    </section>
  );
}
