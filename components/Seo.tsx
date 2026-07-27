import { useEffect } from "react";
import { useLanguage } from "../contexts/LanguageContext";

/**
 * Per-route document head management.
 *
 * Deliberately dependency-free — no react-helmet — because CLAUDE.md keeps the
 * root package.json lean and this needs ~40 lines of DOM work. Runs on mount and
 * whenever the route or language changes.
 *
 * NOTE ON CRAWLERS: this is a client-rendered SPA, so these tags exist only after
 * JavaScript runs. Google renders JS and will see them; some crawlers and most
 * social-preview scrapers (WhatsApp, iMessage, LinkedIn) will not, and will fall
 * back to the static tags in index.html. Real per-route social previews need
 * prerendering or SSR — recorded in docs/AUDIT-REPORT.md as a known limit.
 */

/** Production origin — the domain Lee will point at Vercel. */
export const SITE_ORIGIN = "https://angelsnursingcare.com";

function upsertMeta(selector: string, attrs: Record<string, string>) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    document.head.appendChild(el);
  }
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
}

function upsertLink(rel: string, href: string, hreflang?: string) {
  const sel = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector<HTMLLinkElement>(sel);
  if (!el) {
    el = document.createElement("link");
    el.rel = rel;
    if (hreflang) el.hreflang = hreflang;
    document.head.appendChild(el);
  }
  el.href = href;
}

function upsertJsonLd(id: string, data: unknown) {
  let el = document.getElementById(id) as HTMLScriptElement | null;
  if (!el) {
    el = document.createElement("script");
    el.id = id;
    el.type = "application/ld+json";
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

export interface SeoProps {
  title: string;
  description: string;
  /** Route path, e.g. "/appointment-request". Used for canonical + hreflang. */
  path: string;
  /** Absolute URL of the social preview image. */
  image?: string;
  /** Extra JSON-LD to publish alongside the site-wide organisation block. */
  jsonLd?: Record<string, unknown>;
}

export default function Seo({ title, description, path, image, jsonLd }: SeoProps) {
  const { language } = useLanguage();

  useEffect(() => {
    const url = `${SITE_ORIGIN}${path}`;
    document.title = title;

    upsertMeta('meta[name="description"]', { name: "description", content: description });

    // Open Graph
    upsertMeta('meta[property="og:title"]', { property: "og:title", content: title });
    upsertMeta('meta[property="og:description"]', { property: "og:description", content: description });
    upsertMeta('meta[property="og:type"]', { property: "og:type", content: "website" });
    upsertMeta('meta[property="og:url"]', { property: "og:url", content: url });
    upsertMeta('meta[property="og:site_name"]', { property: "og:site_name", content: "Angels Nursing Care" });
    upsertMeta('meta[property="og:locale"]', {
      property: "og:locale",
      content: language === "es" ? "es_ES" : "en_GB",
    });
    if (image) upsertMeta('meta[property="og:image"]', { property: "og:image", content: image });

    // Twitter
    upsertMeta('meta[name="twitter:card"]', {
      name: "twitter:card",
      content: image ? "summary_large_image" : "summary",
    });
    upsertMeta('meta[name="twitter:title"]', { name: "twitter:title", content: title });
    upsertMeta('meta[name="twitter:description"]', { name: "twitter:description", content: description });
    if (image) upsertMeta('meta[name="twitter:image"]', { name: "twitter:image", content: image });

    // Canonical + hreflang. The site serves both languages on one URL (the toggle
    // is client-side), so both hreflang entries point at the same canonical URL
    // and x-default follows it.
    upsertLink("canonical", url);
    upsertLink("alternate", url, "en");
    upsertLink("alternate", url, "es");
    upsertLink("alternate", url, "x-default");

    if (jsonLd) upsertJsonLd("ld-page", jsonLd);
  }, [title, description, path, image, language, jsonLd]);

  return null;
}
