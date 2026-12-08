# LiqPay integration and activation

Online checkout is disabled by default. No account or credentials are required to deploy the disabled UI; cash on delivery continues to use the existing flow. Do not enable live payments until the sandbox checklist below passes against your merchant account.

## Server environment (Vercel and local)

| Variable | Value |
| --- | --- |
| `LIQPAY_ENABLED` | `false` initially; `true` exposes checkout only if configuration is complete |
| `LIQPAY_MODE` | `sandbox` or `live` (no default) |
| `LIQPAY_PUBLIC_KEY` | Merchant public key; sandbox mode requires a `sandbox_` key |
| `LIQPAY_PRIVATE_KEY` | Matching private key |
| `PAYMENTS_SITE_URL` | Canonical HTTPS origin, e.g. `https://your-domain.example`, without path/query |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Complete service-account JSON in a server-only secret environment variable; never commit it |
| `GOOGLE_APPLICATION_CREDENTIALS` | Alternative for local use: absolute path to the service-account JSON outside this repository |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Existing Firebase project, matching the service account |
| `CRON_SECRET` | Random scheduler authentication secret |

None of the payment keys or service account credentials should use `NEXT_PUBLIC_`. Environment changes on Vercel require a new deployment. Credentials are initialized lazily, so a disabled deployment can build without them. Keep the callback public (no Vercel deployment protection challenge); it is authenticated by its signature. Preview domains require their own explicit configuration and sandbox credentials.

Publish the updated Firestore rules before enabling payments:

```sh
firebase deploy --only firestore:rules --project book25-d8d0d
```

Online orders are writable only through Firebase Admin SDK. Ordinary users cannot set their payment status or forge online orders. Admin UI status changes for these orders use the protected server endpoint. Existing cash-on-delivery orders retain their existing client flow and rules.

## Flow and stock

1. The signed-in user submits book IDs, quantities, contacts, address and a persistent per-attempt UUID. Server validates the request, reads current visible books and computes integer minor-unit totals. Prices and totals sent by the browser are ignored.
2. A Firestore transaction creates an immutable snapshot and deducts reserved stock. It serializes concurrent purchases and adds the order to the user's history. A repeated UUID returns the same order; reusing it with different content is rejected. Each user can have only one pending online order.
3. The server generates a signed LiqPay checkout form with a 30-minute expiry. The browser posts to the fixed official LiqPay checkout URL. Card details never pass through our application. The cart is deliberately retained (including on success); order history is the source of truth for existing attempts.
4. The callback verifies the exact signed data bytes, merchant key, order ID, UAH currency and exact amount. API v7 uses SHA3-256. A redirect alone never marks an order paid. Delayed pending/failed notifications do not downgrade successful payments.
5. Failed payments release reserved stock once. Test successes are labelled `test_paid`, cancel the fulfillment order and release stock, without increasing sales or allowing shipment. Live completed orders increase `soldQuantity` once; returns restore stock and reduce that counter once.
6. Refunds are currently initiated in the LiqPay merchant dashboard, not our UI. A confirmed full refund with an explicit matching `refund_amount` releases unshipped stock. Partial/ambiguous refunds are marked `review` and retain stock for manual reconciliation. Shipped/completed stock is returned only through the physical-return workflow. Financial refund and physical return are separate events.
7. A success arriving after a reservation was already released becomes `review` and is never automatically fulfilled. The administrator must resolve it with LiqPay/customer; there is intentionally no 'mark paid' browser override.

The payment result screen and profile provide access to the existing attempt; they never silently create a second payment. The admin order dialog offers a status recheck. Backend errors are sanitized; no key/card data is logged.

## Recovering abandoned payments

Configure an authenticated scheduler GET to `/api/payments/liqpay/sweep` with `Authorization: Bearer <CRON_SECRET>`. This endpoint is prepared but **no scheduler is deployed automatically**. It scans four online orders per invocation with a persisted cursor. Select a schedule compatible with your hosting plan and volume (e.g. every few minutes for a small store); increase processing capacity as order volume grows. Provider calls time out after 10 seconds and per-order checks are throttled for 15 seconds. Scheduler failures should be monitored.

Only a confirmed provider failure releases stock. For an order never submitted to LiqPay, an authenticated `payment_not_found` response can release it after the signed expiry plus a five-minute grace period. A timeout, invalid response, missing credentials or `processing` never releases stock merely because the local timer expired. An unresolved reservation requires another status check / investigation. Callbacks continue to work if `LIQPAY_ENABLED=false`, provided the old keys and mode remain configured. Do not rotate mode/keys while unresolved payments remain; old orders need their original merchant credentials.

## Before enabling real money

- Register/activate the merchant account; check current tariff and fiscalization with the bank/accountant. This integration does not issue fiscal receipts.
- Configure sandbox keys, server Firebase credentials and HTTPS origin. Use isolated staging data for sandbox testing.
- Check success, refusal, 3DS, closed checkout, browser refresh and a lost callback recovered by status API.
- Replay a callback and send an older processing event after success; verify stock and orders are not duplicated.
- Check wrong signature, amount/currency/order, owner access, simultaneous purchases of the last copy and reused request IDs.
- Confirm a sandbox success cannot become a fulfilled sale; confirm refund payload fields and full/partial refund handling with the merchant account.
- Configure the scheduler and verify abandoned reservations are released only with provider evidence.
- Switch to live keys/mode and run one controlled real purchase and refund before broad launch.

No live merchant/API exchange has been tested yet: credentials are not configured. Offline tests cover signatures, amount binding and state transitions; run `npm run test:payments`. Emulator and real sandbox integration tests remain part of activation.

Official references (checked 2026-12-08):
- https://www.liqpay.ua/doc/api/internet_acquiring/checkout?tab=1
- https://www.liqpay.ua/doc/api/callback
- https://www.liqpay.ua/doc/api/information/status_payment?tab=1
- https://www.liqpay.ua/doc/api/errors

The current parameter tables specify API v7 and SHA3-256, while some legacy examples on the same pages still show v3/SHA-1. This implementation explicitly uses v7/SHA3-256; validate that with the merchant sandbox before launch.
