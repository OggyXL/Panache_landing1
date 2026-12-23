# Qalviro

Qalviro (https://qalviro.vercel.app) is a fast, SEO-friendly collection of 200+ online calculators built with Next.js (App Router), TypeScript and Tailwind CSS. Every calculation runs in the browser; there is no API dependency for core maths.

The product spec and roadmap are in [`feture.txt`](./feture.txt).

## Getting started

```bash
cp .env.example .env.local   # optional: Search Console token, custom domain
npm install
npm run dev                  # http://localhost:3000
```

| Script             | What it does                                                            |
| ------------------ | ----------------------------------------------------------------------- |
| `npm run dev`      | Development server                                                      |
| `npm run build`    | Production build (every route is prerendered statically)                |
| `npm start`        | Serve the production build                                              |
| `npm run check`    | Typecheck + lint + unit tests                                           |
| `npm test`         | Vitest unit tests (formulas, validation, search, registry)              |
| `npm run test:e2e` | Playwright browser tests (first run: `npx playwright install chromium`) |
| `npm run format`   | Prettier (with Tailwind class sorting)                                  |

## Project structure

```
src/
  app/                          Routes (App Router)
    page.tsx                    Homepage: search, available calculators, categories
    [category]/page.tsx         Category page, e.g. /finance
    [category]/[calculator]/    Calculator page, e.g. /age/age-calculator
    about/, privacy/, terms/    Informational pages
    not-found.tsx, error.tsx    404 page and error boundary
    sitemap.ts, robots.ts, manifest.ts
    search-index.json/route.ts  Static search index, loaded lazily by the search box
  calculators/
    types.ts                    Calculator, category and result types
    categories.ts               The 16 categories
    catalogue.ts                Full roadmap of calculators ("planned" entries)
    registry.ts                 Implemented calculators + lookup helpers
    forms.tsx                   slug -> code-split form component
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
    calculator/                 Shared calculator form shell and result panel
  lib/                          format, validation (Zod), search, seo, site config
e2e/                            Playwright tests
```

## Adding a calculator

1. Create `src/calculators/<name>/` with `logic.ts`, `logic.test.ts`, `definition.ts` and `form.tsx`. Copy `age/` or `percentage/` as a template.
2. Use the slug of its catalogue entry in `catalogue.ts`, so the planned card becomes a live link.
3. Register the definition in `registry.ts` and the form in `forms.tsx`.
4. Run `npm run check`. The registry tests check for unique slugs, valid related links, SEO lengths and a registered form.

The page, metadata, canonical URL, breadcrumbs, sitemap entry, search entry and related links are then generated automatically.

## Rules (from the spec)

- **Calculations** are pure functions in `logic.ts`, each with unit tests covering zero, negative, decimal, large, invalid and boundary inputs.
- **Never use `eval()`** or `new Function()` on user input.
- **Validation** uses Zod (`src/lib/validation.ts`). Empty inputs are errors, never silently `0`.
- **Dates** are handled as `{ year, month, day }` calendar values, not local `Date` objects, so time zones and daylight saving cannot shift results.
- **Static generation**: the root layout sets `ensureStatic = "navigation"`, so a build fails if any route needs request-time rendering.
- **SEO**: only implemented calculators get pages and sitemap entries. Planned ones are listed as "Coming soon" to avoid thin content. Structured data is limited to genuine `BreadcrumbList` markup.
- **Privacy**: no calculation data leaves the browser.
- **Disclaimers**: health and finance categories show a notice on every calculator page (`categories.ts`).

## Brand, SEO and deployment

- Brand name, tagline, keywords and production URL live in `src/lib/site.ts`.
- The canonical origin is `https://qalviro.vercel.app`. Vercel preview deployments still use it for canonical URLs, so previews are never indexed as duplicates. Set `NEXT_PUBLIC_SITE_URL` only if you move to a custom domain.
- Generated assets: `icon.svg` (favicon), `apple-icon` (PNG), `opengraph-image` (1200×630 social card), `manifest.webmanifest`, `sitemap.xml`, `robots.txt`.
- Google Search Console: add the property `https://qalviro.vercel.app`, put the HTML-tag token in `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` in the Vercel project settings, redeploy, verify, then submit `https://qalviro.vercel.app/sitemap.xml`.

## Tech notes

- Next.js 16 with Cache Components and Partial Prefetching (the defaults for this version). Its bundled docs live in `node_modules/next/dist/docs/`. See `AGENTS.md`.
- Tailwind CSS v4. Design tokens (light/dark) are in `src/app/globals.css`, and dark mode is class-based.
- Theme preference is stored in `localStorage` and applied before first paint.
