#!/usr/bin/env node
/**
 * Audits the prerendered site in .next/ after `npm run build`, without
 * starting a server: SEO tags, headings, structured data, internal links and
 * the sitemap. Exits with code 1 on errors; warnings are only reported.
 *
 *   npm run build && npm run audit
 */
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";

const APP = ".next/server/app";
const ORIGIN = "https://qalviro.vercel.app";
const SUFFIX = " | Qalviro";
const TITLE_MAX = 70;
/** Google shows about 60 characters; only the brand suffix may be cut. */
const TITLE_WARN = 60;
const DESC_MIN = 70;
const DESC_MAX = 160;

if (!existsSync(APP)) {
  console.error("No build found. Run `npm run build` first.");
  process.exit(1);
}

const errors = [];
const warnings = [];
const error = (route, msg) => errors.push(`${route}: ${msg}`);
const warn = (route, msg) => warnings.push(`${route}: ${msg}`);

/** All prerendered pages, keyed by route ("/", "/finance/emi-calculator"). */
function collectPages(dir, out = new Map()) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) collectPages(path, out);
    else if (entry.name.endsWith(".html")) {
      const rel = relative(APP, path).split(sep).join("/");
      if (rel.includes("[")) continue; // fallback shells for unknown params
      // Framework shell; app/global-error.tsx renders in the browser only.
      if (rel === "_global-error.html") continue;
      const route =
        rel === "index.html" ? "/" : `/${rel.replace(/\.html$/, "")}`;
      out.set(route, readFileSync(path, "utf8"));
    }
  }
  return out;
}

const decode = (s) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

const attr = (tag, name) =>
  decode(tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] ?? "");

function meta(html, key, value) {
  const tag = html.match(
    new RegExp(`<meta[^>]*\\s${key}="${value}"[^>]*>`),
  )?.[0];
  return tag ? attr(tag, "content") : null;
}

/** The document head only, so body text cannot produce false matches. */
const headOf = (html) => html.slice(0, html.indexOf("</head>"));
/** The main content, before any streamed RSC payload scripts. */
const bodyOf = (html) => html.slice(html.indexOf("<body"));

const pages = collectPages(APP);
const special = new Set(["/_not-found"]);
const titles = new Map();
const descriptions = new Map();
const indexable = new Set();

// Non-page routes that links may legitimately point to.
const otherRoutes = new Set(
  readdirSync(APP)
    .filter((f) => f.endsWith(".body"))
    .map((f) => `/${f.replace(/\.body$/, "")}`),
);

for (const [route, html] of pages) {
  const head = headOf(html);
  const body = bodyOf(html);

  if (!/<html[^>]*\slang="en"/.test(html))
    error(route, 'missing <html lang="en">');

  const h1s = body.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1s !== 1) error(route, `has ${h1s} <h1> elements (expected 1)`);

  for (const img of body.match(/<img\b[^>]*>/g) ?? []) {
    if (!/\salt="/.test(img))
      error(route, `image without alt: ${img.slice(0, 80)}`);
  }

  if (special.has(route)) continue;

  const robots = meta(head, "name", "robots") ?? "";
  const noindex = robots.includes("noindex");
  if (!noindex) indexable.add(route);

  const title = decode(head.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
  if (!title) error(route, "missing <title>");
  else {
    if (title.length > TITLE_MAX)
      error(route, `title is ${title.length} chars: "${title}"`);
    else if (title.replace(SUFFIX, "").length > TITLE_WARN)
      warn(route, `title is ${title.length} chars; its words may be cut off`);
    if (titles.has(title))
      error(route, `duplicate title (also ${titles.get(title)}): "${title}"`);
    titles.set(title, route);
  }

  const description = meta(head, "name", "description");
  if (!description) error(route, "missing meta description");
  else {
    if (description.length > DESC_MAX || description.length < DESC_MIN)
      warn(route, `description is ${description.length} chars`);
    if (descriptions.has(description))
      error(
        route,
        `duplicate description (also ${descriptions.get(description)})`,
      );
    descriptions.set(description, route);
  }

  const canonicalTag = head.match(/<link[^>]*rel="canonical"[^>]*>/)?.[0];
  const canonical = canonicalTag ? attr(canonicalTag, "href") : null;
  const expected = route === "/" ? ORIGIN : `${ORIGIN}${route}`;
  if (canonical !== expected)
    error(
      route,
      `canonical is ${canonical ?? "missing"}, expected ${expected}`,
    );

  for (const [key, value] of [
    ["property", "og:title"],
    ["property", "og:url"],
    ["property", "og:image"],
    ["name", "twitter:card"],
  ]) {
    if (!meta(head, key, value)) error(route, `missing ${value}`);
  }

  for (const [, json] of html.matchAll(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
  )) {
    try {
      const data = JSON.parse(json);
      if (data["@context"] !== "https://schema.org")
        error(route, "JSON-LD without schema.org context");
      for (const item of data.itemListElement ?? []) {
        if (!String(item.item).startsWith(ORIGIN))
          error(route, `breadcrumb URL is not absolute: ${item.item}`);
      }
    } catch {
      error(route, "JSON-LD does not parse");
    }
  }

  if (!/<meta name="viewport" content="width=device-width/.test(head))
    error(route, "missing responsive viewport meta tag");

  // Calculator pages (/category/slug) need the content the spec requires.
  if (/^\/[^/]+\/[^/]+$/.test(route)) {
    for (const [id, what] of [
      ["about-heading", "description"],
      ["formula-heading", "formula explanation"],
      ["example-heading", "worked example"],
      ["faq-heading", "FAQ"],
      ["related-heading", "related calculators"],
    ]) {
      if (!body.includes(`id="${id}"`)) error(route, `missing ${what} section`);
    }
    if (!body.includes('aria-label="Breadcrumb"'))
      error(route, "missing breadcrumb navigation");
  }

  // Internal links must point at a page that exists.
  for (const [, href] of body.matchAll(/<a\b[^>]*\shref="(\/[^"#]*)[^"]*"/g)) {
    const path = decode(href).split("?")[0].replace(/\/$/, "") || "/";
    if (!pages.has(path) && !otherRoutes.has(path))
      error(route, `broken link to ${href}`);
  }
}

// The sitemap must list exactly the indexable pages.
const sitemap = readFileSync(join(APP, "sitemap.xml.body"), "utf8");
const listed = new Set(
  [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    ([, loc]) => loc.replace(ORIGIN, "").replace(/\/$/, "") || "/",
  ),
);
for (const route of listed)
  if (!indexable.has(route))
    error("sitemap.xml", `lists ${route}, which is not an indexable page`);
for (const route of indexable)
  if (!listed.has(route)) error("sitemap.xml", `is missing ${route}`);

const robotsTxt = readFileSync(join(APP, "robots.txt.body"), "utf8");
if (!robotsTxt.includes(`Sitemap: ${ORIGIN}/sitemap.xml`))
  error("robots.txt", "does not point to the sitemap");

console.log(
  `Audited ${pages.size} pages (${indexable.size} indexable, ${listed.size} in sitemap).`,
);
if (warnings.length) {
  console.log(`\n${warnings.length} warning(s):`);
  for (const w of warnings) console.log(`  ⚠ ${w}`);
}
if (errors.length) {
  console.error(`\n${errors.length} error(s):`);
  for (const e of errors) console.error(`  ✖ ${e}`);
  process.exit(1);
}
console.log("\nNo errors.");
