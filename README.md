This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

### Авторизація та дані покупця

- `/auth/login` — Google або email/пароль, відновлення пароля.
- `/auth/register` — реєстрація; `/login` також відкриває форму входу.
- Firebase Console → Authentication → Sign-in method: увімкніть **Google** та
  **Email/Password**. Додайте домен сайту в **Authorized domains**.
- Заповніть `NEXT_PUBLIC_FIREBASE_*` відповідно до
  `src/shared/firebase/lib/config.ts` і створіть Cloud Firestore.
- Опублікуйте правила: `firebase deploy --only firestore:rules --project book25-d8d0d` у потрібний
  Firebase-проєкт. Для студії потрібен custom claim `admin: true`, встановлений
  через довірений Admin SDK.

Документ `users/{uid}` містить профіль, `cart` (позиції кошика), `orders`
(ідентифікатори замовлень), а після покупки — `customer` та `delivery`.
Замовлення зберігаються в `orders/{orderId}` з `userId`; запис замовлення,
додавання його ID до профілю та очищення кошика виконуються одним batch.
Паролі обробляє Firebase Authentication; у Firestore вони не записуються.
Гостьовий кошик додається до кошика акаунта при вході; при виході локальні
кошик і контакти очищуються. Зміни кошика з іншого пристрою завантажуються
при наступному вході або оновленні сторінки.

Google Pay / Apple Pay потребують окремої платіжної інтеграції; наразі
оформлення доступне з оплатою при отриманні. Суми перераховуються з каталогу
в клієнті. Для реального приймання платежів розрахунок і створення замовлення
потрібно перенести на довірений сервер: клієнтський розрахунок не захищає
ціну від підміни модифікованим клієнтом.

### Налаштування входу за email

У Firebase Authentication увімкніть **Email/Password** та **Google**.
Додайте домени сайту й розробки в **Authorized domains**. SMS-білінг для цих
способів входу не потрібен. Сторінка реєстрації перевіряє повтор пароля,
а сторінка входу дозволяє надіслати лист для відновлення пароля.
Телефон залишається контактним полем при оформленні замовлення.
Підтвердження email наразі не є обов’язковим і не блокує оформлення.

У Firebase Console → Firestore Database → Rules опублікуйте весь файл
`firestore.rules` цього репозиторію, або використайте наведену вище команду.
Правила лише для `books` та `orders` не дозволяють читати чи створювати
`users/{uid}`, через що ініціалізація профілю отримує permission-denied.
Firebase Authentication і профіль Firestore — окремі записи: після успішної
реєстрації AuthProvider автоматично створює профіль із тим самим UID.

### Діагностика Firestore 403

У `.firebaserc` default-проєкт — **book25-staging**, а запит до
**book25-d8d0d** використовує production. Команда deploy без явного
`--project book25-d8d0d` оновлює правила staging, а не production.

1. У Network відкрийте Response: потрібні `error.message`, `error.status`
   та `error.details`. У Payload поле `documents` показує, який документ
   заборонено читати. Не публікуйте Authorization / ID tokens.
2. Перевірте, що всі `NEXT_PUBLIC_FIREBASE_*` належать одному проєкту.
3. Для `Missing or insufficient permissions` перевірте **опубліковані**
   правила production. Профіль `users/{uid}` доступний лише його власнику
   після входу або адміністратору. UID має збігатися з ID документа.
4. Для `API_KEY_SERVICE_BLOCKED` перевірте allowlist API-ключа в Google Cloud
   Credentials: він має дозволяти Cloud Firestore API. Для `SERVICE_DISABLED`
   увімкніть відповідний API.
5. Якщо увімкнено App Check enforcement, клієнт також має бути налаштований
   для App Check. Загальнодоступні записи в правилах не вирішують обмеження
   API-ключа або App Check.

Довідка:
- https://firebase.google.com/docs/auth/web/phone-auth
- https://firebase.google.com/docs/auth/faq-and-troubleshooting
- https://firebase.google.com/docs/projects/api-keys

### Особистий кабінет

`/profile` відкривається з меню акаунта → «Мій профіль». Сторінка показує
дані акаунта, контакти й останню адресу з профілю, а також історію замовлень.
Профіль і статуси замовлень оновлюються через Firestore onSnapshot.
Історія вибирається за `orders.userId == auth.uid`, тому правила мають
дозволяти власнику читання своїх замовлень (як у поточному firestore.rules).
Старі замовлення без `userId` автоматично не прив’язуються за email та не
відображаються в історії. Для гостя сторінка пропонує увійти.

### Приховування та видалення книг

У `/studio/bookStore` адміністратор (custom claim `admin: true`) може
приховати книгу, повернути її в продаж або видалити з підтвердженням.
Приховування зберігає `books/{id}.isHidden: true`; старі документи без цього
поля залишаються видимими. Вітрина, пошук і рекомендації відфільтровують
приховані книги; публічний `/book/{id}` перевіряє документ на сервері та
повертає not-found для прихованих і видалених книг. Після приховування
сторінка редагування в студії залишається доступною.

Оформлення повторно перевіряє книгу, тому застаріла позиція кошика не
оформляється. Видалення прибирає документ книги, але зберігає знімки товарів
у попередніх замовленнях і файл обкладинки. Перерахунок складських залишків
при зміні статусу замовлення пропускає видалені книги.

Правила доступу до книг залишаються попередніми: публічне читання,
запис і видалення лише адміністратором. Приховування прибирає товар із
магазину, але не робить дані документа конфіденційними для прямого Firestore API.

### Єдиний адміністратор та захист студії

Зарезервований UID Firebase Authentication:
`Z4KA2u48vHTJXviwF8b0fY62MF23`. ID документа Firestore має відповідати UID
цього самого акаунта в Authentication. Адміністратором визнається лише цей UID
із custom claim `admin: true`; поле документа `users.isAdmin` не надає прав.

Налаштування ролі виконується окремо від запуску сайту:

1. Налаштуйте Application Default Credentials або вкажіть
   `GOOGLE_APPLICATION_CREDENTIALS` — абсолютний шлях до service account JSON
   **поза репозиторієм** із правом керувати Firebase Authentication. Не додавайте
   ключ до git, `NEXT_PUBLIC_*` чи повідомлень у чаті.
2. Виконайте `npm run firebase:set-admin -- book25-d8d0d` для production.
   Скрипт спочатку перевіряє наявність UID в Authentication, знімає `admin`
   з інших акаунтів і відкликає їх refresh tokens, а потім призначає роль
   зарезервованому акаунту. Інші custom claims зберігаються.
3. Опублікуйте `firestore.rules` та `storage.rules` у відповідному проєкті:
   `firebase deploy --only firestore:rules,storage --project book25-d8d0d`.
   Також можна вручну опублікувати кожен файл у відповідній вкладці Rules.
4. Вийдіть та увійдіть знову, щоб отримати ID token із новим claim.

Серверний `proxy.ts` перевіряє підпис, issuer, audience, строк дії ID token,
UID та claim на **кожен** запит до `/studio/*` і `/admin/*`. Без доступу —
redirect на `/`. Серверний layout і клієнтський AdminGuard додають перевірку
при відображенні та виході з акаунта. API завантаження обкладинок також
перевіряє права до обробки файлу (403 для неадміністратора).
Підпис токена перевіряється Admin SDK за публічними ключами Firebase;
service account приватний ключ для цього не потрібен. Уже виданий ID token
діє до завершення свого строку (до години); UID-обмеження у правилах після
публікації виключає інших адміністраторів незалежно від їх старих claims.

Бокова навігація студії та її перемикач доступні лише адміністратору.
Верхня шапка з пошуком, кошиком і профілем доступна покупцям. `/cart`,
`/checkout` та `/profile` не включені до адміністративного matcher;
Firestore Rules дозволяють покупцю працювати зі своїм профілем і замовленнями.

Перевірки: `npm run typecheck`, `npm run test:access`. Для runtime потрібен
`NEXT_PUBLIC_FIREBASE_PROJECT_ID` того самого проєкту, що і Firebase Auth.

### Статистика продажів

`/studio/statistics` доступна лише адміністратору з меню студії.
Періоди: сьогодні, останні 7 календарних днів, поточний місяць, поточний рік
або власні дати (обидві включно). Межі Firestore-запиту розраховуються
в `Europe/Kyiv` із врахуванням переходів літнього часу. Запит використовує
лише діапазон `createdAt` і не потребує додаткового composite index.

Продажі — замовлення з поточним статусом `completed`, **створені** у вибраний
період; це не дата зміни статусу й не дата фактичного платежу. Виручка —
`order.total` після знижок, без вартості доставки; повернені та скасовані
замовлення виключені. Середній чек — виручка / кількість виконаних замовлень.
Топ книг використовує знімки позицій замовлень (ID, назва, автор, кількість,
історична ціна), тому видалення чи зміна ціни книги не переписує статистику.

Стовпчикова діаграма показує виручку за днями (за місяцями для періодів
понад 90 днів), кільцева — кількість усіх замовлень за статусами. Порожні
інтервали показуються нулями. Для оновлення даних є кнопка «Оновити».
Перевірки розрахунків: `npm run test:statistics`.

### Newsletter subscribers

`/studio/subscribers` lists newsletter consent submissions for the administrator, with email search and the latest consent date (Europe/Kyiv). The homepage form requires explicit consent and writes to `newsletterSubscribers/{normalizedEmail}`. Repeated submissions update the consent date without creating duplicates. Public clients can submit only the fixed consent schema; only the administrator can read the list. No email delivery, address verification, or marketing provider is configured. These are submitted addresses, not verified owners; confirmation and unsubscribe handling must be added before launching campaigns. Public submission currently has no bot protection or rate limiting.

Deploy the updated Firestore rules before using the form on production:

```sh
firebase deploy --only firestore:rules --project book25-d8d0d
```

The existing Firebase web configuration is sufficient; this feature does not require server service-account credentials or a Resend key.

### Online payments (prepared, disabled)

Checkout now offers cash on delivery and a single online option. LiqPay checkout, signed callbacks, payment status recovery, transactional stock reservations, customer result page and admin status checks are prepared. Online payments remain disabled until server credentials and an explicit feature flag are configured. Setup, scheduling and the mandatory sandbox activation checks are documented in [docs/LIQPAY.md](docs/LIQPAY.md). No real payments or provider account changes have been performed.

### Book categories

`src/shared/catalog/categories.mjs` is the shared source for the admin tree, catalog filters and homepage category links. New selections are stored as full Ukrainian paths in the existing `genres: string[]` field, e.g. `Шкільна література › Старша школа › Підручники`. Identical leaf labels in different branches are distinct selections. Parent filters include descendant tags, and a book matching several tags is counted once. Books tagged only with a parent are not guessed into a narrower child.

The catalog progressively shows the root, subcategory and publication-type controls, with counts across the visible catalog (before price/search filters), clickable breadcrumbs and shareable URL parameters. Existing tags and old `?genre=` links remain supported. Known singular names are mapped for filtering (`Детектив`, `Біографія`); broad legacy `Роман` and `Фантастика` contribute to fiction but are not assigned a precise new subgenre. Unknown and ambiguous old tags remain available under the previous-catalog tags. Editing a book preserves these old tags until the administrator explicitly removes/replaces them; no database migration or bulk writes are performed.

`Бізнес` is listed once. `Драматургія` exists under both fiction and nonfiction as requested. Run `npm run test:categories` for category ancestry, legacy compatibility, branch separation and counting checks. No new Firestore rules/indexes are required.
