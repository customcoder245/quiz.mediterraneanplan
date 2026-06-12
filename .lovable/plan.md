## Goal

Replace the static `pay.mediterraneanplan.com` links with Stripe Embedded Checkout in a modal, then create the user's account on a post-payment confirmation page, and route them into a member dashboard.

## Flow

```text
Offer page  ──►  select plan  ──►  modal opens (Embedded Checkout)
                                          │
                                  payment succeeds
                                          ▼
                              /upsell  (placeholder page, your own copy later)
                                          │
                                          ▼
                              /activate?session_id=cs_...
                              email pre-filled, user sets password
                                          │
                                          ▼
                                   /member  (dashboard stub)
                                          │
                                          ▼
                                "Manage subscription" → Stripe Customer Portal
```

## What I'll build

1. **DB migration** (Lovable Cloud)
   - `subscriptions` table: `user_id`, `stripe_customer_id`, `stripe_subscription_id`, `price_id`, `plan` (monthly/quarterly/six_month), `status`, `current_period_end`. RLS so each user sees only their own.
   - `pending_checkouts` table: `stripe_session_id`, `email`, `price_id`, `customer_id`, `subscription_id`, `claimed_at`. Used to look up payment info on the `/activate` page before the user has an auth account.

2. **Edge functions**
   - `create-checkout` — takes `priceId`, creates a Stripe Checkout Session in `ui_mode: 'embedded'` + `mode: 'subscription'`, returns `client_secret`.
   - `stripe-webhook` — handles `checkout.session.completed`: writes a row to `pending_checkouts` with the customer email + subscription IDs. Also handles `customer.subscription.updated`/`deleted` to keep `subscriptions` in sync after activation.
   - `activate-account` — called by `/activate` page: reads `pending_checkouts` by `session_id`, creates the auth user with the provided password, links the Stripe customer to the new `user_id` in `subscriptions`, marks the pending row claimed.
   - `customer-portal` — creates a Stripe Billing Portal session for the logged-in user, returns URL.

3. **Frontend**
   - `CheckoutModal.tsx` — Dialog wrapping `<EmbeddedCheckoutProvider>` + `<EmbeddedCheckout>` from `@stripe/react-stripe-js`. Takes a `priceId` and `onComplete` redirect target.
   - Update `OfferPage.tsx`, `ResultsOfferPage.tsx`, `PersonalizedPlan.tsx` — plan buttons open the modal instead of linking to the external pay page.
   - `/upsell` — minimal placeholder page with "Continue" → `/activate?session_id=...`. You'll fill in real upsell content later.
   - `/activate` — form: email (read-only, from session lookup), password, confirm password. Calls `activate-account`, then `supabase.auth.signInWithPassword`, then routes to `/member`.
   - `/member` — protected route. Shows "Welcome", current plan, renewal date, "Manage subscription" button (→ customer portal), and "Sign out".
   - Auth: `signInWithPassword` / `signOut` only — no public signup page (accounts are created exclusively via the activation flow).

4. **Config**
   - I'll add a small `src/config/stripe.ts` with the 3 `priceId`s — you paste them in (monthly / quarterly / 6-month) and the Stripe publishable key.
   - The connector already provides `STRIPE_SECRET_KEY` for edge functions.
   - I'll need you to register a webhook in Stripe pointing at the `stripe-webhook` function URL and paste the signing secret as `STRIPE_WEBHOOK_SECRET`.

## Known limitations (please confirm you accept these)

- **Customers are NOT logged in inside the modal.** They become a logged-in user only after they set a password on `/activate`. If they close the tab between payment and activation, their data still sits in `pending_checkouts` and they can recover by visiting `/activate?session_id=...` from their Stripe receipt — but a cleaner recovery would be a "claim your account" email link sent by the webhook (not in this build; can add later).
- **Cancellations / card updates / invoices** all happen in Stripe's hosted Customer Portal (one outbound redirect). No in-app cancel UI.
- **Auth emails** (password reset, email verify) will use Lovable's default templates until you ask me to set up branded email infrastructure.
- **Upsell page is a stub** — just a "Continue" button. You said you'll spec content later.
- **Member dashboard is a stub** — subscription status + manage button only.
- **Refunds and proration** are not exposed in-app; you handle those from the Stripe dashboard.
- **Existing quiz results** are stored in `sessionStorage` and are not yet tied to accounts. They will not appear in the member dashboard. We can wire that up in a follow-up.

## What I need from you after the plan is approved

1. Three Stripe **Price IDs** (`price_...`) for monthly / quarterly / 6-month.
2. Stripe **publishable key** (`pk_live_...` or `pk_test_...`).
3. After I deploy the webhook function, you'll register the endpoint in your Stripe dashboard and paste the **webhook signing secret** (`whsec_...`) when I prompt.

## Out of scope for this build

- Branded auth/transactional emails
- Real upsell content
- Real dashboard content (meal plans, quiz results, etc.)
- Per-user quiz result persistence
- Admin view of subscribers
