# Project Context — Priya Raagaalee – A Jamming Session

> **Note:** The resume prompt referenced a "master context below" that was not included in the message. This file captures the verified context directly from the codebase so any future agent or account can continue immediately. Paste any additional original master-context notes into the section at the bottom if needed.

## Event Overview
- **Title (Telugu):** `ప్రియ రాగాలే`
- **Title (English):** `Priya Raagaalee – A Jamming Session`
- **Tagline:** `Sing • Connect • Feel`
- **Description:** A musical evening filled with timeless melodies, good vibes and togetherness.
- **Dates:** `15 – 17 Jan 2027`
- **Location:** `Kakinada` (override via `NEXT_PUBLIC_EVENT_VENUE`)
- **Timing:** `Gates open 5:30 PM` (override via `NEXT_PUBLIC_EVENT_TIMING`)
- **Ticket Serial Prefix:** `PR2027-` (`PR2027-000001`, 6-digit zero-padded sequence)
- **Tiers & Pricing (single source of truth in `src/lib/config.ts`, calculation in `src/lib/pricing.ts`):**
  - `Standard` — ₹299 each (no pair deal)
  - `Premium` — ₹399 each, pair price ₹699 for every 2 Premium tickets
  - `VIP` — ₹499 each, pair price ₹899 for every 2 VIP tickets
  - **Platform fee:** ₹9 flat per order (not per ticket), always added once as `Platform fee`
  - **Pair rule:** within one order, group tickets by tier. For each tier with a `pairPrice`, `pairs = floor(count / 2)`, `tierTotal = pairs * pairPrice + (count % 2) * price`, `discount = count * price - tierTotal`. Pairs are never formed across different tiers. `total = sum(tierTotal) + platformFee`.
- **Max Attendees Per Order:** `10`
- **Featured Singer:** Thanmayee Pingali
- **Organising Team:** Vishali Nalluri, Kartheek Kinthada, Narendra Adabala, Niharika Yemmireddy

## Tech Stack
- **Framework:** Next.js `^15.3.0` (App Router, React `^19.0.0`, TypeScript `^5.7.3`)
- **Styling:** Tailwind CSS `^3.4.17` with custom maroon/gold/cream design tokens (`tailwind.config.ts`) and Google Fonts (`Cormorant_Garamond`, `Great_Vibes`, `Lato`, `Noto_Serif_Telugu` via `next/font/google`)
- **Forms & Validation:** `react-hook-form`, `@hookform/resolvers`, `zod` (`^3.24.2`)
- **Database, Auth & Storage:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`)
- **Payments:** Cashfree PG REST API + `@cashfreepayments/cashfree-js` (`sandbox` / `production`)
- **Tickets & Email:** `qrcode`, `pdf-lib`, `@pdf-lib/fontkit`, `resend`
- **Admin QR Scanning:** `html5-qrcode`
- **Icons:** `lucide-react`

## Design Tokens
- Midnight Black: `#0D0407` (`midnight` — deep base, shadows, body text at 85% opacity on ivory)
- Deep Wine: `#4A0914` (`wine` — main maroon, header/hero/footer gradients, headings on ivory, muted text at 70% opacity, meta `theme-color`)
- Crimson Rose: `#8E182A` (`rose` — primary buttons on light backgrounds, links, error text, selected emphasis)
- Warm Terracotta: `#C95E46` (`terracotta` — secondary accent, hover state on dark CTAs, nudge/badge highlights)
- Golden Amber: `#E09E3C` (`amber` — borders, icons, music notes, focus rings, primary CTA on dark backgrounds; `amber-soft` = `rgba(224, 158, 60, 0.15)`)
- Warm Ivory: `#FCEAD1` (`ivory` — light sections, cards, form background; `ivory-50` = `#FFF7EB` for inner card surfaces)
- Semantic Status (distinct from brand): Success `green-600`, Warning `amber-500`, Error `red-600`
- Gradients: `bg-hero-gradient` (`#0D0407 → #4A0914 55% → #8E182A`), `bg-footer-gradient` / `bg-page-gradient` (`#4A0914 → #0D0407`)

## Database Schema (`supabase/migrations/001_init.sql`, `002_pricing.sql`)
- `public.orders`: `id`, `buyer_name`, `buyer_email`, `buyer_phone`, `subtotal`, `discount`, `platform_fee`, `total_amount`, `status` (`pending` | `paid` | `failed`), `cashfree_order_id` (unique), `cashfree_payment_id`, `email_sent_at`, `created_at`
- `public.tickets`: `id`, `order_id` (FK cascade), `serial` (unique, nullable until paid), `tier` (`Standard` | `Premium` | `VIP`), `price`, `name`, `age` (5–100), `gender`, `contact`, `email`, `song_request`, `qr_token` (unique), `pdf_path`, `status` (`pending` | `valid` | `used`), `checked_in_at`, `checked_in_by`, `created_at`
- `public.admins`: `email` (PK)
- Sequence & Functions: `public.ticket_serial_seq`, `public.next_serial()`, `public.finalize_paid_order(p_order_id, p_cashfree_payment_id)` (atomic RPC to mark order paid, assign serials, and move tickets to `valid`)
- RLS: enabled on `orders`, `tickets`, `admins` with no public policies (all app DB access uses service role key on server)
- Storage: private bucket `tickets`

## Environment Variables (`.env.example`)
> Note: `.env.local` is **not** present in the repo.
- Public/App: `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_WHATSAPP_URL`, `NEXT_PUBLIC_INSTAGRAM_URL`, `NEXT_PUBLIC_EMAIL_URL`, `NEXT_PUBLIC_SPOTIFY_URL`, `NEXT_PUBLIC_EVENT_VENUE`, `NEXT_PUBLIC_EVENT_TIMING`
- Supabase: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SUPABASE_JWKS_URL`, `SUPABASE_TICKETS_BUCKET`
- Cashfree: `CASHFREE_ENV`, `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY`, `CASHFREE_WEBHOOK_SECRET`, `CASHFREE_API_VERSION`
- Resend: `RESEND_API_KEY`, `RESEND_FROM_EMAIL`
- *(Referenced in code but missing from `.env.example`):* `SITE_URL` (used as an override before `NEXT_PUBLIC_APP_URL` in `src/lib/tickets.ts` and `src/lib/email.ts`)

## Key Routes
### Pages
- `/` — Event landing page (`Header`, `Hero`, `SingerSection`, `TeamSection`, `RegisterCTA`, `Footer`)
- `/register` — Multi-attendee registration form (`RegistrationForm` → `POST /api/orders` → Cashfree checkout)
- `/payment/status?order_id=...` — Order payment status polling & paid ticket pass cards
- `/ticket/[token]` — Public shareable digital event pass with QR code and PDF download
- `/admin/login` — Supabase Auth email/password login checked against `public.admins`
- `/admin` — Protected ticket & check-in dashboard with metrics, search/filter, CSV export
- `/admin/scan` — Protected camera + manual token QR check-in scanner

### API Routes
- `POST /api/orders` — Validates attendees (Zod), prices server-side, creates pending order & tickets, persists `cashfree_order_id`, creates Cashfree session
- `GET /api/orders/[id]/status` — Looks up by UUID or `cashfree_order_id`; reconciles pending orders against Cashfree payment/order statuses and reveals tickets/QRs only when `status === 'paid'`
- `POST /api/cashfree/webhook` — Verifies HMAC-SHA256 signature & timestamp skew, checks amount, calls `fulfillPaidOrder()` (idempotent/retryable) or marks `failed`
- `POST /api/webhooks/cashfree` — Re-export alias of `/api/cashfree/webhook`
- `GET /api/tickets/[token]/pdf` — Serves stored ticket PDF or regenerates on the fly (403 while `pending`)
- `GET /api/admin/verify` — Verifies logged-in Supabase user is in `public.admins`
- `POST /api/admin/logout` — Signs out Supabase Auth session
- `GET /api/admin/tickets` — Admin-only stats + filtered ticket list
- `GET /api/admin/export` — Admin-only CSV download (formula-injection safe)
- `POST /api/admin/scan` — Admin-only atomic conditional check-in (`status: 'valid'` → `'used'`)

## Verified Health Status
- `npm run typecheck` (`tsc --noEmit`): **Passed (0 errors)**
- `npm run lint` (`next lint`): **Passed (No ESLint warnings or errors; deprecation notice for Next 16)**
- Git history: single commit `f2dc36b first commit`
- Images in `public/images/`: all 7 assets present (`hero_microphone.jpg`, `singer_thanmayee.jpg`, `team_group.jpg`, `avatar_vishali.jpg`, `avatar_kartheek.jpg`, `avatar_narendra.jpg`, `avatar_niharika.jpg`)
- `public/fonts/`: **absent** (PDF generator falls back cleanly to standard Latin fonts instead of Telugu font)

## Known Issues & Cleanups to Watch
1. **Missing `.env.local`:** Must be created locally (and configured in hosting) before testing Supabase, Cashfree, or Resend end-to-end.
2. **Unchecked Supabase update error in `POST /api/orders`:** `src/app/api/orders/route.ts` lines 93–96 do not check the returned `error` when updating `cashfree_order_id`. If that write fails, webhooks cannot match the order later.
3. **Debug log in client form:** `src/components/RegistrationForm.tsx` line 76 logs `Registration payload:` to the browser console on submit.
4. **Webhook skips retry if PDF/email failed previously:** `src/app/api/cashfree/webhook/route.ts` returns early when `order.status === "paid"`, so a failed initial email send or Storage upload won't retry on duplicate webhook delivery. (On-demand PDF regeneration still works via `/api/tickets/[token]/pdf`.)
5. **Non-atomic order + tickets insert in `POST /api/orders`:** Creates `orders` and `tickets` in two separate calls (mitigated by deleting the order if ticket insert fails).
6. **Unused / duplicate files:**
   - `src/components/HeroSection.tsx` is unused (`Hero.tsx` is rendered on `/`) and hardcodes copy/paths instead of using `HOME_COPY`.
   - `src/app/api/webhooks/cashfree/route.ts` is a 1-line re-export of `src/app/api/cashfree/webhook/route.ts` (`cashfree.ts` sends `notify_url` to `/api/cashfree/webhook`).
   - `src/lib/config.ts` is a pure re-export barrel of `src/lib/constants.ts` (imports are mixed between the two).
   - `src/lib/supabase/browser.ts` is a 1-line re-export of `src/lib/supabase/client.ts`.
   - `src/lib/supabase/server.ts` also re-exports admin helpers from `src/lib/supabase/admin.ts`.
7. **`SITE_URL` vs `NEXT_PUBLIC_APP_URL`:** `tickets.ts` and `email.ts` check `process.env.SITE_URL` before `getAppUrl()`, while `cashfree.ts` uses `getAppUrl()` only, and `.env.example` does not document `SITE_URL`.
8. **Missing Telugu PDF font:** `src/lib/pdf.ts` looks for `public/fonts/NotoSerifTelugu-Bold.ttf`; absent, so PDFs render Latin `"Priya Raagaalee"` fallback.
9. **Social fallback URLs:** `SOCIAL_LINKS` default to generic roots (`https://chat.whatsapp.com/`, etc.) until env vars are set.
10. **Cashfree timestamp skew guard:** `verifyCashfreeWebhookSignature()` skips the 10-minute skew check if `x-webhook-timestamp` is non-numeric.

## Prompt Progress Checklist
> Prompts 1–4 are marked done per the resume note. Code for later features (webhook, fulfillment, PDF/QR/email, payment status, ticket pass, admin portal & scanner) is **already present in the repo** from `f2dc36b`, so upcoming prompts should audit, fix, configure, and verify them rather than rebuilding from scratch.

- [x] **Prompt 1:** Project setup + Supabase migration (`001_init.sql`, Tailwind tokens, fonts, types, Supabase clients)
- [x] **Prompt 2:** Home page (`/`, `Hero`, `SingerSection`, `TeamSection`, `RegisterCTA`, `Header`, `Footer`, images)
- [x] **Prompt 3:** Registration form (`/register`, `RegistrationForm`, Zod validation, dynamic multi-attendee rows, tier selection, live order summary)
- [x] **Prompt 4:** Orders + Cashfree payment session (`POST /api/orders`, `src/lib/cashfree.ts`, `@cashfreepayments/cashfree-js` redirect checkout)
- [x] **Prompt 5:** Post-payment fulfilment — already implemented and verified against requirements (`POST /api/cashfree/webhook`, `finalize_paid_order()` RPC, `src/lib/fulfillment.ts`, `src/lib/qr.ts`, `src/lib/tickets.ts`, `src/lib/pdf.ts`, `src/lib/email.ts`, `src/lib/cashfree.ts`, `GET /api/tickets/[token]/pdf`). No code changes needed.
- [x] **Prompt 6:** Payment status & public ticket pages — already implemented; updated polling cap in `PaymentStatusClient.tsx` from 1 min (`polls < 20`) to 2 min (`polls < 40`).
- [x] **Prompt 7:** Admin area — kept existing `/admin/login`, `/admin`, and `/api/admin/export`; added `src/middleware.ts` protecting `/admin/*` & `/api/admin/*` against `public.admins`, added `POST /api/admin/orders/[id]/resend` + Resend button per row, added pagination to `GET /api/admin/tickets` & `AdminDashboard.tsx`, and filtered default table/CSV export to paid tickets.
- [x] **Prompt 8:** QR scanner (`/admin/scan`, `POST /api/admin/scan`) — kept existing `html5-qrcode` rear-camera scanner, URL token extraction, atomic check-in update, and result banners; added manual serial lookup (`PR2027-XXXXXX`) fallback.
- [x] **Final Audit & Hardening:**
  - [x] Added `src/lib/env.ts` (Zod server env validation) and documented `SITE_URL` in `.env.example`
  - [x] Fixed unchecked `cashfree_order_id` update error in `src/app/api/orders/route.ts`
  - [x] Removed debug `console.log` in `src/components/RegistrationForm.tsx`
  - [x] Fixed `next build` `runtime` re-export warning in `src/app/api/webhooks/cashfree/route.ts`
  - [x] Tightened `verifyCashfreeWebhookSignature()` timestamp check in `src/lib/cashfree.ts`
  - [x] Added `scripts/simulate-webhook.ts` and `npm run simulate:webhook` (uses `npx tsx`)
  - [ ] Create `.env.local`, apply `001_init.sql`, add `public.admins` row, optionally add `public/fonts/NotoSerifTelugu-Bold.ttf`
  - [ ] Run `npm install && npm run build` and live Cashfree sandbox E2E test in an online environment
  - [ ] Deploy & configure production env vars and Cashfree webhook URL

## Landing Redesign — Stitch Project `13953019234349251612`

### Stitch Screen → Section Map
| Section | Desktop Screen | Mobile Screen | Notes |
| --- | --- | --- | --- |
| Header | `Priya Raagaalee Hero (Desktop)` (`node_9442030911350662122`) | `Priya Raagaalee Hero (Mobile)` (`node_590252725609852998`) | Sticky header inside Hero screens |
| Hero | `Priya Raagaalee Hero (Desktop)` (`node_9442030911350662122`) | `Priya Raagaalee Hero (Mobile)` (`node_590252725609852998`) | Uses `/images/hero-logo.webp` + live countdown to 16 Jan 2027 |
| Singer | `Priya Raagaalee Singer (Desktop)` (`node_12748180970364363802`) | `Priya Raagaalee Singer (Mobile)` (`node_8805212543319458655`) | Standalone screen |
| Tickets | `Priya Raagaalee Tickets (Desktop)` (`node_7424730878210252493`) | `Priya Raagaalee Tickets (Mobile)` (`node_6156822107642450798`) | Standalone screen |
| Team | `Priya Raagaalee Organising Team (Desktop)` (`node_14767058635646968839`) | `Priya Raagaalee Organising Team (Mobile)` (`node_17780311705975568609`) | Standalone screen |
| Sponsors | `Priya Raagaalee Sponsors (Desktop)` (`node_17053134289169445425`) | `Priya Raagaalee Sponsors (Mobile)` (`node_4766169672104107937`) | Standalone screen |
| Venue | `Priya Raagaalee Venue & Footer (Desktop)` (`node_17886142229475828973`) | `Priya Raagaalee Venue & Footer (Mobile)` (`node_974013549122703269`) | Top section of Venue & Footer screen |
| Final CTA | `Priya Raagaalee Venue & Footer (Desktop)` (`node_17886142229475828973`) | `Priya Raagaalee Venue & Footer (Mobile)` (`node_974013549122703269`) | Included as banner inside Venue & Footer screen |
| Footer | `Priya Raagaalee Venue & Footer (Desktop)` (`node_17886142229475828973`) | `Priya Raagaalee Venue & Footer (Mobile)` (`node_974013549122703269`) | Bottom section of Venue & Footer screen |

> Note: Screenshots in Stitch MCP returned `{}` (empty); screen HTML files were downloaded directly as the source of truth. Every section has a matching Desktop + Mobile design.

### Progress Checklist
- [x] **Step 1:** List & map all Stitch screens to sections + create checklist notes
- [x] **Step 2:** Shared pieces (`SectionHeader`, `GlassCard`, `PillButton`, `ScrollReveal`, `MusicStaffDivider`, `MarqueeBanner`)
- [x] **Step 3:** Header + Hero (with `/images/hero-logo.webp`, live countdown to 16 Jan 2027, sticky blurred wine header, mobile menu)
- [x] **Step 4:** Singer section (`SingerSection.tsx`, using `/images/singer.webp`)
- [x] **Step 5:** Tickets section (`TicketsSection.tsx`, prices/fee from `src/lib/config.ts`, `/register?tier=` preselection wired)
- [x] **Step 6:** Team section (`TeamSection.tsx` + `TeamMemberCards.tsx`, using `/images/team.webp`, `vishali.webp`, `kartheek.webp`, `Narendra.webp`, `niharika.webp`; TODO: replace placeholder `"Organiser"` roles in `src/config/team.ts`)
- [x] **Step 7:** Sponsors section (`SponsorsSection.tsx` + `src/config/sponsors.ts`, added `Delizoo.webp` and `reelsoul.webp` under `partner`)
- [x] **Step 8:** Venue + Final CTA + Footer sections (`VenueSection.tsx`, `VenueMapCard.tsx`, `Footer.tsx`, `src/config/venue.ts`, removed old `RegisterCTA.tsx` and unused `YouTubeIcon`/`SpotifyIcon`)

### Pending Placeholders to Replace
- **Team member roles** (`src/config/team.ts`): all 4 members currently use `"Organiser"`.
- **Sponsor names, tiers & URLs** (`src/config/sponsors.ts`): `Delizoo.webp` and `reelsoul.webp` are currently under `partner` with no URL.
- **Venue details** (`src/config/venue.ts`): venue name (`"Venue Name Placeholder"`), address, `mapEmbedUrl`, `directionsUrl`, and day-wise `schedule` (event is 15–17 Jan 2027; currently defaulted to `16 Jan 2027`, `6:00 PM Onwards`).
- **Footer contact env vars** (`src/config/content.ts`): `NEXT_PUBLIC_INSTAGRAM_URL`, `NEXT_PUBLIC_WHATSAPP_URL`, `NEXT_PUBLIC_CONTACT_EMAIL`.

## Original Master Context (Paste Here If Needed)
*(Not provided in the resume message — paste any additional requirements, prompt numbering, or deployment notes here.)*
