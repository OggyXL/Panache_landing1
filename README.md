# Qalviro

Qalviro (https://qalviro.vercel.app) is a fast, SEO-friendly collection of 200+ online calculators built with Next.js (App Router), TypeScript and Tailwind CSS. Every calculation runs in the browser; there is no API dependency for core maths.

The product spec and roadmap are in [`feture.txt`](./feture.txt).

## Roadmap status

- [x] **Phase 1, Foundation:** Next.js + TypeScript, design system, header/footer, category navigation, registry, SEO basics
- [x] **Phase 2, Core calculators:** standard, scientific, percentage, age, date difference and 15 unit converters
- [x] **Phase 3, Financial calculators:** EMI/loan (5 variants), interest (simple, compound), SIP, lumpsum, FD, RD, GST, income tax, old vs new regime, HRA, in-hand salary, salary converter
- [x] **Phase 4, Advanced calculators:** 75 geometry, statistics, health, travel, education and construction/electrical calculators (driving and walking distance stay "Coming soon": they need a routing service)
- [x] **Phase 5, Advanced functionality:** search page with category filters, calculation history, favorites and recently used, share links that reopen a calculation, print / save as PDF, keyboard shortcuts
- [x] **Full catalogue:** 223 of 226 calculators are live across all 16 categories. Currency converter (needs live exchange rates) and driving and walking distance (need a routing service) stay "Coming soon", because core calculations must not depend on an external API.
- [x] **Phase 6, Quality and optimisation:** coverage thresholds, WCAG 2.2 AA audits (axe) in both themes, SEO and link audit of the built site, per-calculator code splitting, security headers and CSP, CI workflow

## Getting started

```bash
cp .env.example .env.local   # optional: Search Console token, custom domain
npm install
npm run dev                  # http://localhost:3000
```

| Script                  | What it does                                                                                                                                                 |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run dev`           | Development server                                                                                                                                           |
| `npm run build`         | Production build (every route is prerendered statically)                                                                                                     |
| `npm start`             | Serve the production build                                                                                                                                   |
| `npm run check`         | Typecheck + lint + unit tests                                                                                                                                |
| `npm test`              | Vitest unit tests (formulas, validation, search, registry)                                                                                                   |
| `npm run test:coverage` | Unit tests with coverage; fails below the thresholds in `vitest.config.mts`                                                                                  |
| `npm run test:e2e`      | Playwright browser, accessibility (axe) and security-header tests (first run: `npx playwright install chromium`)                                             |
| `npm run audit`         | Audits the built site (run after `npm run build`): titles, descriptions, canonicals, one H1, required page sections, JSON-LD, broken internal links, sitemap |
| `npm run format`        | Prettier (with Tailwind class sorting)                                                                                                                       |

Git hooks (Husky, installed automatically by `npm install`): **pre-commit** runs ESLint `--fix` and Prettier on staged files via lint-staged; **pre-push** runs `npm run check`. Skip them in an emergency with `--no-verify`.

## Project structure

```
src/
  app/                          Routes (App Router)
    page.tsx                    Homepage: search, available calculators, categories
    [category]/page.tsx         Category page, e.g. /finance
    [category]/[calculator]/    Calculator page, e.g. /age/age-calculator
    search/                     Full search with category filters (?q=&category=)
    saved/                      Favorites, recently used and calculation history (local only)
    about/, privacy/, terms/    Informational pages
    not-found.tsx, error.tsx    404 page and error boundary
    sitemap.ts, robots.ts, manifest.ts
    search-index.json/route.ts  Static search index, loaded lazily by the search box
  calculators/
    types.ts                    Calculator, category and result types
    categories.ts               The 16 categories
    catalogue.ts                Full roadmap of calculators ("planned" entries)
    registry.ts                 Implemented calculators + lookup helpers
    forms.tsx                   slug -> which form to load, with its props (server)
    form-loader.tsx             loads that one form as its own chunk (client)
    <name>/                     One folder per implemented calculator:
      logic.ts                    pure calculation functions (no UI, no I/O)
      logic.test.ts               Vitest tests for the formulas
      definition.ts               title, SEO, formula text, example, FAQ, related
      form.tsx                    client component: inputs, Zod validation, result
  components/
    ui/                         Design-system primitives (Button, Field, Select, Card,
                                Badge, Notice, SegmentedControl, Container)
    layout/                     Header, category menu, footer, theme script and toggle
    category-nav.tsx            Category chips on category pages
    calculator/                 Shared form shell, result panel, number field, breakdown bar,
                                data table and useCalculatorForm hook
  lib/                          format, validation (Zod), search, seo, site config,
                                expression (safe parser), calendar, local-store, share, money (₹ formatting),
                                history (pure history/share-link helpers), user-data (localStorage stores),
                                shortcuts (keyboard shortcut list and events)
e2e/                            Playwright tests
```

## Adding a calculator

Most calculators don't need their own form. Describe the inputs, "solve for" modes and a pure `compute(numbers, strings, ctx)` function in a domain's `specs.ts` (see `src/calculators/formula/types.ts`), and the shared `FormulaForm` renders, validates and lays out results. Inputs can be numbers, selects, text (single or multi-line, e.g. fractions, matrices, IP addresses), dates, times or date-times. `ctx` provides `today`, `now` and a `random` source, so compute functions never touch the clock or `Math.random` and stay testable. Set `live: true` for countdowns that tick every second.

Every mode must include an `example` input. Each domain's `specs.test.ts` calls `describeSpecs()` (`formula/check-specs.ts`), which runs every example, tries every option of every select, and checks the results are well-formed. Write a dedicated form only for unusual UI (keypads, editable rows).

New domains: put `logic.ts`, `logic.test.ts`, `specs.ts`, `specs.test.ts`, `definitions.ts` and a three-line `form.tsx` in `src/calculators/<domain>/`, then add the form to `form-loader.tsx`, the specs to `forms.tsx` and the definitions to `registry.ts`.

For a calculator with its own form:

1. Create `src/calculators/<name>/` with `logic.ts`, `logic.test.ts`, `definition.ts` and `form.tsx`. Copy `age/` or `percentage/` as a template.
2. Use the slug of its catalogue entry in `catalogue.ts`, so the planned card becomes a live link.
3. Register the definition in `registry.ts` and the form in `forms.tsx` (add a new form component to `form-loader.tsx` first).
4. Run `npm run check`. The registry tests check for unique slugs, valid related links, SEO lengths and a registered form.

The page, metadata, canonical URL, breadcrumbs, sitemap entry, search entry and related links are then generated automatically.

To make a dedicated form shareable, wrap its calculate function with `useShareable` (or `useShareableForm` for `useCalculatorForm` forms) from `components/calculator/use-shareable.ts`, and pass the returned `inputs` to `ResultPanel`. That one step enables share links, reopening from history, Save and PDF. Formula calculators get it automatically.

## Rules (from the spec)

- **Calculations** are pure functions in `logic.ts`, each with unit tests covering zero, negative, decimal, large, invalid and boundary inputs.
- **Never use `eval()`** or `new Function()` on user input.
- **Validation** uses Zod (`src/lib/validation.ts`). Empty inputs are errors, never silently `0`.
- **Dates** are handled as `{ year, month, day }` calendar values, not local `Date` objects, so time zones and daylight saving cannot shift results.
- **Static generation**: the root layout sets `ensureStatic = "navigation"`, so a build fails if any route needs request-time rendering.
- **SEO**: only implemented calculators get pages and sitemap entries. Planned ones are listed as "Coming soon" to avoid thin content. Structured data is limited to genuine `BreadcrumbList` markup plus the homepage `WebSite` with a `SearchAction` for `/search`. `/search` and `/saved` are `noindex`.
- **Privacy**: no calculation data leaves the browser.
- **Disclaimers**: health and finance categories show a notice on every calculator page (`categories.ts`).
- **Sensitive inputs are not stored unnecessarily**: results are added to history automatically, except in categories marked `sensitive` (finance, health), which are stored only when the user presses Save. Inputs are never written to the address bar automatically; they go into a URL only when the user shares.

## Updating tax and GST rules (every year)

Indian tax rules live in one place so they cannot silently go stale:

- `src/calculators/income-tax/rules.ts`: financial year label and dates, slabs for both regimes, standard deduction, 87A rebate, surcharge, cess, deduction limits and HRA 50% cities. Currently **FY 2026-27** (Budget 2026 left the FY 2025-26 slabs unchanged).
- `src/calculators/gst/logic.ts`: GST rate presets (5%, 18% and 40% since 22 September 2025, plus 0%, 0.25% and 3%).
- `src/calculators/finance-more/rules.ts` (`lastReviewed`): PPF rate (set quarterly by the government), EPF interest rate (per FY) and wage ceiling (₹25,000 since 17 September 2026), gratuity and leave-encashment exemption limits, TDS sections, thresholds and rates for FY 2026-27 (Income-tax Act 2025 numbering alongside the old sections), and state professional tax slabs.
- `src/calculators/salary/logic.ts`: `EPF_WAGE_CEILING`, which must match the EPF rules above.

Rates that change are also editable inputs on the page, so users can override a default that has gone stale. Review `rules.ts` each quarter (PPF) and after each Budget.

After each Union Budget, update `rules.ts` (including `start`, `end` and `lastReviewed`) and the expected values in `income-tax/logic.test.ts`. Tax pages state the applicable year, and once `end` has passed they show a warning that the rules may be out of date.

## Quality checks

CI (`.github/workflows/ci.yml`) runs on every push to `main` and every pull request: formatting, types, lint, unit tests with coverage thresholds, a production build, `npm run audit`, then all Playwright tests on desktop and mobile Chromium. Run the same locally with:

```bash
npm run format:check && npm run check && npm run test:coverage
npm run build && npm run audit && PLAYWRIGHT_SKIP_BUILD=1 npm run test:e2e
```

- **Accessibility:** `e2e/accessibility.spec.ts` runs axe-core (WCAG 2.2 A/AA) on every page type in light and dark themes, with results, errors and the shortcuts dialog open. Automated checks find only part of the issues, so also try new UI with the keyboard alone and a screen reader. Buttons whose `aria-label` differs from their visible text must start with that text (e.g. "Ans, previous answer") so voice-control users can say what they see.
- **Performance:** all calculators share one route, and Next.js does not code-split `next/dynamic` imports made from Server Components, so forms are loaded through the client-side `form-loader.tsx`. A calculator page ships about 160–200 kB of compressed JavaScript (most of it the shared Next.js/React runtime); before this split, every page shipped every form. There are no layout shifts, and fonts are self-hosted by `next/font`.
- **Security:** `next.config.ts` sets a Content Security Policy (no third-party scripts, connections or framing), `nosniff`, `X-Frame-Options`, `Referrer-Policy` and `Permissions-Policy`. Prerendered pages cannot use CSP nonces, so inline scripts are allowed via `'unsafe-inline'`. Adding any third-party script (analytics, ads) means updating the CSP. `e2e/security.spec.ts` fails on any browser console error.

## Brand, SEO and deployment

- Brand name, tagline, keywords and production URL live in `src/lib/site.ts`.
- The canonical origin is `https://qalviro.vercel.app`. Vercel preview deployments still use it for canonical URLs, so previews are never indexed as duplicates. Set `NEXT_PUBLIC_SITE_URL` only if you move to a custom domain.
- Generated assets: `icon.svg` (favicon), `apple-icon` (PNG), `opengraph-image` (1200×630 social card), `manifest.webmanifest`, `sitemap.xml`, `robots.txt`.
- Deployment: import the GitHub repository in Vercel (framework preset Next.js, default build command, Node from `.nvmrc`). Every page is prerendered at build time and served from Vercel's CDN. Vercel serves HTTPS with HSTS on `*.vercel.app`; enable it on a custom domain too.
- Google Search Console: add the property `https://qalviro.vercel.app`, put the HTML-tag token in `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` in the Vercel project settings, redeploy, verify, then submit `https://qalviro.vercel.app/sitemap.xml`.

## Tech notes

- Next.js 16 with Cache Components and Partial Prefetching (the defaults for this version). Its bundled docs live in `node_modules/next/dist/docs/`. See `AGENTS.md`.
- Tailwind CSS v4. Design tokens (light/dark) are in `src/app/globals.css`, and dark mode is class-based.
- Theme preference is stored in `localStorage` and applied before first paint.
- Keyboard shortcuts are listed in `src/lib/shortcuts.ts` and shown with `?`. Single letters (F, C, L, S, P, H) only fire when focus is not in a field, and keypad calculators claim their own keys first.
- **Offline and install:** `public/sw.js` (registered in production by `components/layout/service-worker.tsx`) caches visited pages network-first and hashed assets cache-first, so calculators you have opened work offline, and the site can be installed as an app (manifest with 192/512 px and maskable icons). Bump `VERSION` in `sw.js` when changing its caching logic.
- **CSV:** any result table of plain text gets a CSV download (`lib/csv.ts`, with spreadsheet-formula injection guarded).
- "PDF" uses the browser's print dialog ("Save as PDF"), with print styles in `globals.css`, so no PDF library ships to users.
