#!/usr/bin/env node
/**
 * Generates public/sitemap.xml and public/robots.txt from the real route list.
 *
 * Runs as a prebuild step so the sitemap cannot drift from the routes. The region
 * slugs are parsed out of components/public/PublicShell.tsx rather than duplicated
 * here — one source of truth.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const ORIGIN = "https://angelsnursingcare.com";

/** Public, indexable routes. Authenticated app routes are deliberately excluded. */
const STATIC_ROUTES = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/appointment-request", priority: "0.9", changefreq: "monthly" },
  { path: "/careers/apply", priority: "0.7", changefreq: "monthly" },
  { path: "/privacy", priority: "0.3", changefreq: "yearly" },
];

const shell = readFileSync(join(root, "components/public/PublicShell.tsx"), "utf8");
const slugs = [...shell.matchAll(/slug:\s*"([a-z-]+)"/g)].map((m) => m[1]);
if (!slugs.length) throw new Error("gen-sitemap: found no region slugs in PublicShell.tsx");

const routes = [
  ...STATIC_ROUTES,
  ...slugs.map((s) => ({ path: `/regions/${s}`, priority: "0.8", changefreq: "monthly" })),
];

// Build date only — no time — so rebuilds on the same day produce identical output.
const today = new Date().toISOString().slice(0, 10);

const urls = routes
  .map(
    (r) => `  <url>
    <loc>${ORIGIN}${r.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
    <xhtml:link rel="alternate" hreflang="en" href="${ORIGIN}${r.path}"/>
    <xhtml:link rel="alternate" hreflang="es" href="${ORIGIN}${r.path}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}${r.path}"/>
  </url>`
  )
  .join("\n");

writeFileSync(
  join(root, "public/sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`
);

writeFileSync(
  join(root, "public/robots.txt"),
  `# Angels Nursing Care
User-agent: *
Allow: /

# Authenticated platform — not for indexing.
Disallow: /auth
Disallow: /dashboard
Disallow: /clients
Disallow: /hr-personnel
Disallow: /finance-roi
Disallow: /schedule
Disallow: /messages
Disallow: /documents
Disallow: /settings
Disallow: /ai-assistant
Disallow: /accountant
Disallow: /staff-portal
Disallow: /visit/
Disallow: /onboarding/
Disallow: /staff-onboarding/

Sitemap: ${ORIGIN}/sitemap.xml
`
);

console.log(`sitemap.xml: ${routes.length} public routes (${slugs.length} regions) · robots.txt written`);
