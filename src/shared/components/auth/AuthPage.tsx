"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FirebaseError } from "firebase/app";
import {
  GoogleAuthProvider, createUserWithEmailAndPassword,
  sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup,
} from "firebase/auth";
import { auth } from "@shared/firebase/clientApp";
import { useUserStore } from "@entities/user";
import { Button } from "@shared/ui/button";
import { Input } from "@shared/ui/input";
import { Label } from "@shared/ui/label";

function authError(error: unknown) {
  const code = error instanceof FirebaseError ? error.code : "";
  const messages: Record<string, string> = {
    "auth/email-already-in-use": "Цей email вже зареєстровано. Увійдіть у свій акаунт.",
    "auth/invalid-email": "Введіть коректний email.",
    "auth/invalid-credential": "Невірний email або пароль.",
    "auth/user-not-found": "Невірний email або пароль.",
    "auth/wrong-password": "Невірний email або пароль.",
    "auth/weak-password": "Пароль має містити щонайменше 6 символів та відповідати політиці Firebase.",
    "auth/password-does-not-meet-requirements": "Пароль не відповідає політиці безпеки. Спробуйте довший пароль із великими та малими літерами, цифрами й символами.",
    "auth/user-disabled": "Цей акаунт вимкнено. Зверніться до адміністратора.",
    "auth/too-many-requests": "Забагато спроб. Спробуйте пізніше.",
    "auth/operation-not-allowed": "Увімкніть цей спосіб входу в Firebase Authentication.",
    "auth/unauthorized-domain": "Додайте домен сайту в Authorized domains у Firebase Authentication.",
    "auth/popup-closed-by-user": "Вікно входу закрито. Спробуйте ще раз.",
    "auth/popup-blocked": "Браузер заблокував вікно Google. Дозвольте спливаючі вікна для сайту.",
    "auth/account-exists-with-different-credential": "Для цього email вже є акаунт з іншим способом входу. Скористайтеся ним.",
    "auth/network-request-failed": "Перевірте з’єднання з інтернетом.",
  };
  return messages[code] ?? `Не вдалося виконати дію. Спробуйте ще раз.${code ? ` (${code})` : ""}`;
}

export function AuthPage({ register = false }: { register?: boolean }) {
  const router = useRouter();
  const user = useUserStore(s => s.user);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const inFlight = useRef(false);

  useEffect(() => { if (user) router.replace("/"); }, [user, router]);

  async function perform(action: () => Promise<unknown>) {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true); setMessage("");
    try { await action(); }
    catch (error) { setMessage(authError(error)); }
    finally { inFlight.current = false; setBusy(false); }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (register && password !== passwordConfirmation) {
      setMessage("Паролі не збігаються.");
      return;
    }
    void perform(async () => {
      if (register) await createUserWithEmailAndPassword(auth, email.trim(), password);
      else await signInWithEmailAndPassword(auth, email.trim(), password);
      // AuthProvider creates/loads the Firestore profile before redirecting.
    });
  }

  function resetPassword() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setMessage("Спочатку введіть коректний email у полі вище.");
      return;
    }
    void perform(async () => {
      try { await sendPasswordResetEmail(auth, email.trim()); }
      catch (error) {
        if (!(error instanceof FirebaseError) || error.code !== "auth/user-not-found") throw error;
      }
      setMessage("Якщо акаунт існує, лист для відновлення пароля надіслано. Перевірте також папку «Спам».");
    });
  }

  return <main className="mx-auto w-full max-w-md px-4 py-12">
    <div className="space-y-6 rounded-3xl border bg-card p-6 sm:p-8">
      <div><h1 className="text-2xl font-bold">{register ? "Створити акаунт" : "Вхід до акаунта"}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Зберігайте кошик та оформлюйте замовлення у своєму акаунті.</p></div>
      <Button className="w-full" variant="outline" disabled={busy} onClick={() => void perform(() => signInWithPopup(auth, new GoogleAuthProvider()))}>Продовжити з Google</Button>
      <p className="text-center text-sm text-muted-foreground">або за допомогою email</p>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="email" required disabled={busy} value={email} onChange={e => setEmail(e.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="password">Пароль</Label><Input id="password" type="password" autoComplete={register ? "new-password" : "current-password"} minLength={register ? 6 : undefined} required disabled={busy} value={password} onChange={e => setPassword(e.target.value)} />{register && <p className="text-xs text-muted-foreground">Щонайменше 6 символів.</p>}</div>
        {register && <div className="space-y-2"><Label htmlFor="password-confirmation">Повторіть пароль</Label><Input id="password-confirmation" type="password" autoComplete="new-password" minLength={6} required disabled={busy} value={passwordConfirmation} onChange={e => setPasswordConfirmation(e.target.value)} /></div>}
        <Button className="w-full" disabled={busy}>{busy ? "Зачекайте…" : register ? "Зареєструватися" : "Увійти"}</Button>
      </form>
      {!register && <Button variant="link" disabled={busy} onClick={resetPassword}>Забули пароль?</Button>}
      {message && <p role="status" aria-live="polite" className="text-sm">{message}</p>}
      <p className="text-sm">{register ? "Вже є акаунт? " : "Ще немає акаунта? "}<Link className="underline" href={register ? "/auth/login" : "/auth/register"}>{register ? "Увійти" : "Зареєструватися"}</Link></p>
    </div>
  </main>;
}
