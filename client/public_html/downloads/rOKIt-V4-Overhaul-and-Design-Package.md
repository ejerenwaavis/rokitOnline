# rOKIt V4 Overhaul — Status Breakdown, Backend Roadmap & Design System Package

> **Environment Separation Status (Verified Live)**
> - **Main Production (`https://rokitonline.com`)**: Restored to stable **V3** (`main` branch / commit `b33e299`). Safe and live for customers.
> - **V4 Staging (`https://v4.rokitonline.com`)**: Running **V4** (`redesign/new-look` branch / commit `7aa81f3`). Isolated for ongoing integration and QA.

---

# Part 1: Project Update & Overhaul Roadmap

## 1. What We Were Trying To Do
1. **Replace the V3 visual identity** with the 1:1 Lovable V7 editorial/architectural design system ("We Make Ideas RocK.") — zero visual, typographic, or animation deviation on the public frontend.
2. **Preserve and connect every live backend capability** (Authentication + Admin MFA, OIDC SSO, Client Portal, Job Orders, Stripe deposits, Quotations/Enquiries, Design Briefs, Portfolio/Made by rOKIt, Ideas/Tutorials, Services, Media Bridge, Photo Enhancer, and Admin Panel).
3. **Recover from and harden against the botnet attack** (which injected ~150+ fake users, ~205 spam quotations, and ~185 spam contact messages) by adding Admin bulk-cleanup tools and sitewide anti-bot middleware.
4. **Stage safely on `v4.rokitonline.com`** until every database connection, profile page, and theme adaptation is approved — then cut over to `rokitonline.com`.

---

## 2. What Has Been Completed
| Area | Completed Work |
|---|---|
| **Public V4 Frontend (1:1 Lovable V7)** | Upgraded `client/` to Tailwind CSS v4 (`@tailwindcss/vite`). Ported all 16 public routes (`/`, `/about`, `/what-we-do`, all 5 `/services/*` pages, `/work`, `/work/:slug`, `/ideas`, `/ideas/:slug`, `/tools`, `/lab`, `/shop`, `/start-a-project`), interactive canvases (`KineticHeroGrid`, `ThinkingSequence`, `ProblemNavigator`, `WorkReveal`, `PhysicalProductionStory`), and fixed the `1920×800` ROKIT footer/header logo canvas. |
| **Navbar Authentication Control** | Added an architectural `[ UserIcon | Sign in ]` / `[ UserIcon | Name ▾ ]` control inside [`rokit-site-header.tsx`](file:///c:/Users/ejere/Documents/Projects%20SSD/Web%20Development/Rokit%20online/client/src/components/rokit-site-header.tsx) matching the `Start a Project` box, with dropdown access to Client Portal, Admin Panel (for admins), and Sign Out. |
| **Auth Pages & API Proxy** | Restyled Login (including Admin MFA step), Register, Forgot Password, and Reset Password in V4 styling; normalized email login (`.toLowerCase().trim()`); routed frontend API calls through `/api`. |
| **Client Portal Dashboard** | Ported `/portal` ([`Dashboard.jsx`](file:///c:/Users/ejere/Documents/Projects%20SSD/Web%20Development/Rokit%20online/client/src/pages/portal/Dashboard.jsx)) to V4 dark theme and fixed the `+` Quick Actions button alignment. |
| **Admin Panel Contrast & Bulk Tools** | Fixed cream-on-white text contrast in [`AdminLayout.jsx`](file:///c:/Users/ejere/Documents/Projects%20SSD/Web%20Development/Rokit%20online/client/src/components/layout/AdminLayout.jsx). Built bulk-select, **Select Suspected Bots**, **Bulk Delete**, and **Bulk Status Update** across Customers ([`CustomersManager.jsx`](file:///c:/Users/ejere/Documents/Projects%20SSD/Web%20Development/Rokit%20online/client/src/pages/admin/CustomersManager.jsx)) and Job Orders / Quotations / Design Briefs / Contact Messages ([`OrdersManager.jsx`](file:///c:/Users/ejere/Documents/Projects%20SSD/Web%20Development/Rokit%20online/client/src/pages/admin/OrdersManager.jsx)), with backend protection preventing deletion of `admin` accounts. |
| **Sitewide Anti-Bot Protection** | Implemented [`server/src/middleware/antiBot.js`](file:///c:/Users/ejere/Documents/Projects%20SSD/Web%20Development/Rokit%20online/server/src/middleware/antiBot.js) (rate limiting, honeypot fields, sub-1.2s timing trap, dotted-Gmail & consonant-cluster/random-token heuristics) across `/api/auth/register`, `/api/auth/forgot-password`, `/api/quotes`, `/api/contact`, `/api/orders`, and `/api/designs`. |
| **Environment Separation** | Restored `rokitonline.com` to stable V3 (`b33e299`) while keeping `v4.rokitonline.com` isolated on `redesign/new-look`. |

---

## 3. What Is Left Before Full Launch on `rokitonline.com`

### A. Frontend-to-Backend Connections Needed
Right now, the V4 public pages look 1:1 like Lovable, **but several V4 public pages still render static TypeScript arrays instead of live MongoDB data**:

| V4 Page / Feature | Current Source | Required Backend Connection |
|---|---|---|
| **Made by rOKIt (`/work` & `/work/:slug`)** | Static [`work-projects.ts`](file:///c:/Users/ejere/Documents/Projects%20SSD/Web%20Development/Rokit%20online/client/src/lib/work-projects.ts) | Connect to `GET /api/portfolio` & `GET /api/portfolio/:idOrSlug` (with fallback to static seed projects until DB records are populated). |
| **Ideas (`/ideas` & `/ideas/:slug`)** | Static [`ideas-content.ts`](file:///c:/Users/ejere/Documents/Projects%20SSD/Web%20Development/Rokit%20online/client/src/lib/ideas-content.ts) | Connect to `GET /api/tutorials` & `GET /api/tutorials/:slug` so posts published in Admin `TutorialsManager` appear live under `/ideas`. |
| **Shop (`/shop`)** | Static [`shop-products.ts`](file:///c:/Users/ejere/Documents/Projects%20SSD/Web%20Development/Rokit%20online/client/src/lib/shop-products.ts) | Connect to a new `/api/shop` (or `Product`) endpoint + wire "Request / Order" CTA to pre-fill `/portal/orders/new` or `/start-a-project`. |
| **Start a Project (`/start-a-project`)** | Calls `POST /api/quotes` via [`enquiries.functions.ts`](file:///c:/Users/ejere/Documents/Projects%20SSD/Web%20Development/Rokit%20online/client/src/lib/enquiries.functions.ts) | **Critical Fix**: Handle actual file upload (`FormData` -> `multipart/form-data` Cloudinary upload) for Route 03 ("I already have a brief / ToR"), and align `serviceType` enum values (see Schema section below). |
| **Services (`/what-we-do`, `/services/*`)** | Static [`rokit-public-offerings.ts`](file:///c:/Users/ejere/Documents/Projects%20SSD/Web%20Development/Rokit%20online/client/src/lib/rokit-public-offerings.ts) | Optionally hydrate dynamic pricing/turnaround/featured items from `GET /api/services` while preserving the V4 editorial copy structure. |
| **Client Logos / Trust Strip** | Static SVG marks in [`organisation-marks.tsx`](file:///c:/Users/ejere/Documents/Projects%20SSD/Web%20Development/Rokit%20online/client/src/components/organisation-marks.tsx) | Optionally connect to `GET /api/clients` so Admin `ClientsManager` updates reflect on the site. |
| **Tools (`/tools`) & Photo Enhancer** | `/photo-enhancer` works via `POST /api/enhance-photo` | Link `/photo-enhancer` directly from the `/tools` page so users can launch live rOKIt tools seamlessly. |
| **Database Bot Cleanup (Live DB)** | Bulk tools are built on `v4` | Run one-click **Select Suspected Bots → Delete Selected** in `/admin/customers` and `/admin/orders` (Quotations & Messages tabs) to purge the existing ~540 spam records from MongoDB. |
| **Port Anti-Bot to Main (`b33e299`)?** | Currently active on `v4` only | If `rokitonline.com` stays on V3 for more than a day or two, cherry-pick `antiBot.js` onto `main` so bots cannot keep hitting the live V3 site during development. |

---

### B. MongoDB Schema Changes Needed

Below are the exact schema adjustments required in `server/src/models/` to cleanly support V4 without breaking V3 data:

1. **[`Quotation.js`](file:///c:/Users/ejere/Documents/Projects%20SSD/Web%20Development/Rokit%20online/server/src/models/Quotation.js) — *High Priority (Breaking mismatch right now)***
   - **Current issue**: `serviceType` has a strict V3 enum: `['large-format', 'graphic-design', 'branding', 'web-design', 'idea-creation', 'roll-up-banners', 'other']`, and `status` uses `['new', 'reviewing', 'quoted', 'accepted', 'declined']`.
   - **V4 sends**: `serviceType` values like `'know-what-i-need'`, `'build-my-brief'`, `'send-my-brief'`, `'Custom Brief'`, `'Discovery Session'`, `'Specification / ToR'`, and Admin uses `'pending'`, `'reviewed'`.
   - **Required change**:
     - Relax `serviceType` from strict `enum` to `{ type: String, required: true, trim: true }` (or expand the enum to include both V3 and V4 route types).
     - Add `organisation: { type: String, trim: true }` and `route: { type: String, enum: ['know-what-i-need', 'build-my-brief', 'send-my-brief', 'portal', 'legacy'], default: 'portal' }`.
     - Add `discoveryAnswers: { problem: String, people: String, change: String, existing: String, timing: String }` so Discovery submissions are structured rather than plain text.
     - Standardize `status` enum to `['new', 'pending', 'reviewing', 'reviewed', 'quoted', 'accepted', 'declined']`.

2. **[`Portfolio.js`](file:///c:/Users/ejere/Documents/Projects%20SSD/Web%20Development/Rokit%20online/server/src/models/Portfolio.js) — *For Live "Made by rOKIt" Case Studies***
   - **Current fields**: `title`, `category`, `description`, `projectCode`, `images[]`, `tags[]`, `client`, `completedDate`, `featured`, `displayOrder`, `milestones[]`, `obstacles[]`.
   - **Add V4 editorial fields**:
     - `slug: { type: String, unique: true, sparse: true }` (required for `/work/:slug` clean URLs)
     - `subtitle: String` / `summary: String` (short editorial deck)
     - `discipline: { type: String, enum: ['brand-identity', 'websites-digital', 'marketing-growth', 'communication-content', 'physical-production', 'multidisciplinary'] }`
     - `outcome: String` (what changed when the work launched)
     - `year: String` (e.g., `"2025"`)
     - `showOnHomepage: { type: Boolean, default: false }` (controls the 6-card editorial grid on `/`)

3. **[`Tutorial.js`](file:///c:/Users/ejere/Documents/Projects%20SSD/Web%20Development/Rokit%20online/server/src/models/Tutorial.js) — *For Live "Ideas" Articles***
   - **Current fields**: `title`, `slug`, `excerpt`, `content`, `thumbnail`, `category` (`['design-tips', 'printing', 'branding', 'web', 'general']`), `tags[]`, `author`, `status`, `views`, `publishedAt`.
   - **Add V4 editorial fields**:
     - Expand `category` (or remove strict enum) to include V4 Ideas categories: `'brand'`, `'digital'`, `'communication'`, `'production'`, `'strategy'`, `'thinking'`.
     - Add `readTime: String` (e.g., `"4 min read"`), `featured: { type: Boolean, default: false }`, and `keyTakeaways: [String]`.

4. **[`User.js`](file:///c:/Users/ejere/Documents/Projects%20SSD/Web%20Development/Rokit%20online/server/src/models/User.js) — *For Client Profile & Organisation Context***
   - **Current fields**: `name`, `email`, `password`, `phone`, `role`, `status`, `avatarUrl`, `resetPasswordToken`, `mfaOtpHash`.
   - **Add profile fields**:
     - `organisation: { type: String, trim: true }`
     - `jobTitle: { type: String, trim: true }`
     - `billingAddress: { street: String, city: String, country: String }`
     - `notificationPrefs: { emailUpdates: { type: Boolean, default: true }, orderAlerts: { type: Boolean, default: true } }`

5. **New Optional Schema: `ShopProduct.js` — *For Live `/shop` Catalog***
   - Fields: `name`, `slug`, `category`, `description`, `image { url, publicId }`, `minOrderQty`, `startingPrice`, `specs [String]`, `active`, `displayOrder`. (Allows Admin to manage `/shop` merchandise items without code deploys.)

---

### C. Color Scheme Reconciliation & Profile / Portal Adaptation Plan

Right now, the app has **three visual worlds** that need a deliberate strategy:

| Zone | Current Look | Recommended V4 Strategy |
|---|---|---|
| **1. Public Marketing Site (`/`, `/about`, `/work`, `/services/*`, `/ideas`, `/shop`, `/tools`, `/lab`, `/start-a-project`)** | **100% V4 Dark/Paper Editorial** (`--night` `#141414` + `--paper` `#F4F0E6` alternating bands + `--signal` `#F76B15` accent). | **Keep 100% untouched** — this is the gold standard. |
| **2. Client Portal & Action Pages (`/portal`, `/portal/orders/new`, `/portal/orders/:id`, `/portal/designs/new`, `/portal/quotes/new`, `/photo-enhancer`, `/terms`, `/privacy`, `/cookies`)** | **Mixed!** `/portal` and `/portal/quotes/new` are already V4 Dark (`V4Layout`), **but** `/portal/orders/new`, `/portal/orders/:id`, `/portal/designs/new`, `/solutions/ngo`, and `/solutions/sme` still render inside the legacy V3 `MainLayout` (old white navbar + cream/tan cards). | **Move all Client Portal & Profile routes into `V4Layout`** (using `RokitSiteHeader` + `RokitSiteFooter`), restyle `NewOrder`, `OrderDetail`, `NewDesign` to `--night` / `--surface` / `--paper` / `--signal`, and add a dedicated **`/portal/profile`** page where users can update their Name, Organisation, Phone, Password, and Notification Preferences. |
| **3. Admin Panel (`/admin/*`)** | **Light operational workspace** (`bg-gray-100` canvas, `#1A1A1A` dark sidebar, white tables, `#FF9729` orange accents). | **Keep light-mode readability for data-dense tables**, OR subtly align its accents to V4 (`#141414` sidebar, `#F4F0E6` subtle warm canvas, `#F76B15` signal orange highlights, `0px` sharp architectural borders) so it feels like the same brand family without sacrificing high-density table legibility. |

---
---

# Part 2: Exact rOKIt V4 Design Profile & Theme Package (Team Handoff Spec)

> Share this section directly with designers, frontend developers, and content creators so every new component, page, email, or asset matches the exact V4 identity.

## 1. Core Color System

All V4 tokens live in [`client/src/index.css`](file:///c:/Users/ejere/Documents/Projects%20SSD/Web%20Development/Rokit%20online/client/src/index.css) using OKLCH for perceptual consistency, with exact sRGB Hex equivalents below:

| Role | CSS Token | Tailwind Class | OKLCH Value | Hex Approx. | Usage |
|---|---|---|---|---|---|
| **Primary Dark Canvas** | `--night` / `--background` | `bg-night` / `text-night` | `oklch(0.192 0 0)` | **`#141414`** | Main page background, dark sections, button text on orange fills |
| **Elevated Dark Surface** | `--surface` | `bg-surface` | `oklch(0.254 0 0)` | **`#222222`** | Cards, portal stat tiles, auth panels, Tools/Lab bands, dark containers |
| **Editorial Paper (Light)** | `--paper` / `--foreground` | `bg-paper` / `text-paper` | `oklch(0.957 0.013 86.8)` | **`#F4F0E6`** | Primary text on dark backgrounds; alternating full-bleed light editorial sections (`bg-paper text-night`) |
| **Primary Signal Accent** | `--signal` / `--primary` | `bg-signal` / `text-signal` / `border-signal` | `oklch(0.704 0.192 47.1)` | **`#F76B15`** | Highlight words (`RocK.`), eyebrow rules, active states, primary CTAs, hover highlights, numbered indices (`01`, `02`), focus rings |
| **Muted Stone Neutral** | `--neutral` | `text-neutral` | `oklch(0.691 0.005 91.5)` | **`#9C9A94`** | Section eyebrow labels, secondary descriptions, metadata, inactive links |
| **Hairline Border (Dark)** | `--border` | `border-paper/15` or `border-paper/20` | `oklch(0.957 0.013 86.8 / 15%)` | **`rgba(244,240,230,0.15)`** | Structural grid lines, section dividers, input outlines (`border-paper/25`) |
| **Hairline Border (Light)** | — | `border-night/15` or `border-night/20` | `color-mix(in oklab, var(--night) 20%, transparent)` | **`rgba(20,20,20,0.20)`** | Dividers inside `bg-paper` sections |
| **Destructive / Error** | `--destructive` | `bg-destructive` / `text-destructive` | `oklch(0.577 0.245 27.325)` | **`#DC2626`** | Delete actions, bot warning badges, validation alerts |

### Legacy Admin / Utility Accent Tokens (Preserved for Admin Compatibility)
- `rokit-orange`: `#FF9729` (Hover: `#E6861A`)
- `rokit-green`: `#14AD7C` (Success / Completed states)
- `rokit-gold`: `#EC9E00` (Quotations / Pending accent)
- `rokit-dark`: `#1A1A1A` (Admin sidebar & primary dark text on white)

---

## 2. Typography Specification

Fonts are loaded via Google Fonts in [`client/index.html`](file:///c:/Users/ejere/Documents/Projects%20SSD/Web%20Development/Rokit%20online/client/index.html):
- **Display Font (`--font-display`)**: `"Libre Baskerville", Georgia, serif` — Weights loaded: `400` (Regular), `400 Italic`, `700` (Bold)
- **Body Font (`--font-body`)**: `"IBM Plex Sans", system-ui, sans-serif` — Weights loaded: `400` (Regular), `500` (Medium), `600` (SemiBold)

### Exact Heading & Text Scale

| Element | Font Family | Font Weight / Boldness | Size / Responsive Clamp | Line Height | Letter Spacing / Case | Color & Notes |
|---|---|---|---|---|---|---|
| **Hero `H1`** (Homepage) | **Libre Baskerville** (`font-display`) | **`400` (Regular — NOT bold)** | `clamp(3.6rem, 8.7vw, 8rem)` *(~58px → 128px)* | `0.94` (`leading-[0.94]`) | `0` / Title Case | `text-paper` (`#F4F0E6`), accent word in `text-signal` (`#F76B15`), `max-w-[10ch]`. Elegance comes from massive serif scale, not heavy bold weight. |
| **Page `H1`** (Interior pages: About, Services, Work, Ideas) | **Libre Baskerville** (`font-display`) | **`400` (Regular)** | `text-4xl` on mobile → `clamp(3.2rem, 8vw, 7rem)` *(~51px → 112px)* on desktop | `1.0` (`leading-none`) | `0` / Title Case | `text-paper` (`#F4F0E6`), `max-w-[15ch]`. |
| **Portal / Auth `H1`** | **Libre Baskerville** (`font-display`) | **`400` (Regular)** | `text-3xl md:text-5xl` *(30px → 48px)* | `1.15` | `0` / Title Case | `text-paper` (`#F4F0E6`). |
| **Section `H2`** | **Libre Baskerville** (`font-display`) | **`400` (Regular)** | `text-3xl md:text-5xl` *(30px → 48px)*; Closing CTA uses `clamp(3rem, 6vw, 5.75rem)` | `1.15` – `1.25` | `0` / Title Case | `text-paper` on dark; `text-night` on `bg-paper`. |
| **Card / Sub-section `H3`** | **Libre Baskerville** (`font-display`) | **`400` (Regular)** | `text-xl md:text-3xl` *(20px → 30px)* | `1.3` | `0` | Hover state transitions to `text-signal`. |
| **Body Copy (`body`, `p`)** | **IBM Plex Sans** (`font-body`) | **`400` (Regular)** | `16px` (`text-base`) lead / `14px` (`text-sm`) supporting / `18px` (`text-lg`) hero intro | `1.6` – `1.65` (`leading-relaxed`) | `0` | `text-paper/70` or `text-neutral` on dark; `text-night/70` on paper. Constrained to `max-w-[48ch]` – `max-w-[64ch]` for editorial readability. |
| **Eyebrow / Section Label (`.section-label`)** | **IBM Plex Sans** (`font-body`) | **`400` (Regular)** | `11px` (`0.6875rem`) | `1.4` | **UPPERCASE** | `text-neutral` (`#9C9A94`) preceded by a `32px × 1px` (`2rem × 1px`) `--signal` orange horizontal rule (`::before`). |
| **Action Links / Buttons (`.action-link`)** | **IBM Plex Sans** (`font-body`) | **`400`–`600`** (`font-semibold` on solid signal CTAs) | `12px` (`0.75rem`) | `1.2` | Normal or Uppercase | Inline-flex with `gap: 0.6rem`, `min-h-11` (`44px`) or `min-h-12` (`48px`) touch target. |

> [!IMPORTANT]
> **Key Typographic Rule of V4**: **Never apply `font-bold` (`700`) or `font-black` (`900`) to `H1` or `H2` headings on the V4 site.** Libre Baskerville at weight **`400` (Regular)** with tight leading (`0.94`–`1.05`) and dramatic scale is the signature editorial look of the new rOKIt brand. Bold (`600`) is reserved strictly for solid orange CTA buttons and UI micro-controls.

---

## 3. Structural & Architectural Design Rules

| Property | Exact V4 Rule |
|---|---|
| **Corner Radius (`--radius`)** | **`0rem` (`0px` — Strictly sharp architectural corners)** across all buttons, cards, inputs, and image frames. No rounded-xl cards on public/portal pages. |
| **Container & Grid** | Max width `--container-site: 82.5rem` (`1320px`), responsive horizontal gutter `--spacing-gutter: clamp(1.25rem, 4vw, 3.75rem)`, section vertical rhythm `--spacing-section: clamp(4rem, 8vw, 7.5rem)`, 12-column CSS grid (`grid-cols-12`). |
| **Surface Rhythm** | Alternating dark (`bg-night`), elevated dark (`bg-surface`), and warm light (`bg-paper text-night`) full-bleed bands separated by `1px` hairlines (`border-paper/15` or `border-night/20`) and `2px` `--signal` accent borders on key callouts/quotes (`border-l-2 border-signal`). |
| **Button Archetypes** | 1. **Primary Filled CTA**: `bg-signal text-night font-semibold min-h-12 px-6 hover:bg-paper` (sharp `0px` corners).<br>2. **Architectural Boxed CTA**: `min-h-11 border border-paper/25 px-4 text-paper hover:border-signal hover:text-signal` (used for `Sign in` and `Start a Project`).<br>3. **Editorial Underline Action**: `action-link min-h-11 border-b border-paper/25 text-paper hover:border-signal hover:text-signal` + `<ArrowRight />`. |
| **Form Inputs (`.form-field`)** | Transparent background (`bg-transparent`), `1px solid rgba(244,240,230,0.25)`, `min-height: 3rem`, `0px` radius, `color: var(--paper)`, focus border turns `--signal` (`#F76B15`), uppercase `text-neutral` label above. |
| **Motion & Easing** | Editorial cubic-bezier `cubic-bezier(.22, .61, .36, 1)`: `rise` (650ms upward fade), `image-reveal` (1000ms top-to-bottom clip-path reveal), `hero-thought-cycle` (25s 5-item loop), `KineticHeroGrid` interactive canvas, and full `prefers-reduced-motion: reduce` support. |

---

## 4. Recommended Team Execution Sequence for Launch

1. **Step 1 — Schema & API Wiring**: Update `Quotation.js`, `Portfolio.js`, `Tutorial.js`, and `User.js`; fix `/start-a-project` file upload to `multipart/form-data`.
2. **Step 2 — Connect Live Content**: Wire `/work` → `/api/portfolio` and `/ideas` → `/api/tutorials` (keeping static fallbacks if DB collection is empty).
3. **Step 3 — Complete Portal & Profile Overhaul**: Move `NewOrder`, `OrderDetail`, `NewDesign` into `V4Layout` + add `/portal/profile` styled with the V4 Design Package above.
4. **Step 4 — Bot Purge & Security**: Run Admin bulk-delete on `v4.rokitonline.com` to clear the ~540 existing spam records from MongoDB.
5. **Step 5 — Final QA on `v4.rokitonline.com` → Cutover to `rokitonline.com`**: Once approved by the team, merge `redesign/new-look` into `main` and deploy to `rokitonline.com`.
