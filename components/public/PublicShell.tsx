import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Heart, Menu, X, Phone, Mail, MapPin, ArrowRight } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";

/* ------------------------------------------------------------------ */
/* Brand constants — single source for contact details                 */
/* ------------------------------------------------------------------ */
export const BRAND = {
  phone1: "+34 711 080 462",
  phone1Href: "tel:+34711080462",
  phone2: "+34 850 993 849",
  phone2Href: "tel:+34850993849",
  email: "info@angelsnursingcare.com",
  emailHref: "mailto:info@angelsnursingcare.com",
  logo: "/brand/angels-logo-horizontal.svg",
  logoWhite: "/brand/angels-logo-horizontal-white.svg",
};

/* ------------------------------------------------------------------ */
/* Bilingual copy for the shared shell                                 */
/* ------------------------------------------------------------------ */
const shellCopy = {
  en: {
    services: "Nursing & Homecare",
    areas: "Care Areas",
    careers: "Careers",
    contact: "Contact",
    theApp: "The app",
    askAngels: "Ask Angels",
    getPrices: "Get prices",
    login: "Log in",
    requestCare: "Request Care",
    topbar: "Lifestyle Supported Living · Almería · Murcia · Alicante",
    footerTag:
      "Nursing and home care for English-speaking families across southern Spain. Licensed, insured and always personal.",
    footerCare: "Care",
    footerCompany: "Company",
    footerAreas: "Care Areas",
    footerLegal:
      "© {year} Angels Nursing Care · Andalucia Nursing Care, S.L.U. · CIF B09987256 · Avenida la Luz (CC El Zoco) 16, 04638 Mojácar, Almería · RGPD/GDPR compliant",
    footerLinks: {
      personal: "Home Help & Personal Care",
      nursing: "Private Nursing",
      dementia: "Dementia Care",
      livein: "Live-in Care",
      respite: "Respite Care",
      welfare: "Welfare Calls",
      about: "How it works",
      careers: "Work with us",
      contact: "Contact",
      login: "Client & Staff Login",
      privacy: "Privacy",
      terms: "Terms",
      cookies: "Cookies",
      theApp: "The app",
      askAngels: "Ask Angels",
    },
  },
  es: {
    services: "Enfermería y Cuidados",
    areas: "Zonas",
    careers: "Empleo",
    contact: "Contacto",
    theApp: "La app",
    askAngels: "Ask Angels",
    getPrices: "Ver precios",
    login: "Acceder",
    requestCare: "Solicitar Cuidados",
    topbar: "Lifestyle Supported Living · Almería · Murcia · Alicante",
    footerTag:
      "Enfermería y cuidados a domicilio para familias en el sur de España. Con licencia, asegurados y siempre cercanos.",
    footerCare: "Cuidados",
    footerCompany: "Empresa",
    footerAreas: "Zonas",
    footerLegal:
      "© {year} Angels Nursing Care · Andalucia Nursing Care, S.L.U. · CIF B09987256 · Avenida la Luz (CC El Zoco) 16, 04638 Mojácar, Almería · Cumplimiento RGPD",
    footerLinks: {
      personal: "Ayuda en Casa y Cuidado Personal",
      nursing: "Enfermería Privada",
      dementia: "Cuidado de Demencia",
      livein: "Cuidador Interno",
      respite: "Respiro y Vacaciones",
      welfare: "Llamadas de Bienestar",
      about: "Cómo funciona",
      careers: "Trabaja con nosotros",
      contact: "Contacto",
      login: "Acceso Clientes y Personal",
      privacy: "Privacidad",
      terms: "Condiciones",
      cookies: "Cookies",
      theApp: "La app",
      askAngels: "Ask Angels",
    },
  },
};

export const REGIONS = [
  { slug: "almeria", name: "Almería", towns: "Almería · Mojácar · Roquetas de Mar", status: "live" as const },
  { slug: "murcia", name: "Murcia", towns: "Murcia · Cartagena · Mar Menor", status: "live" as const },
  { slug: "alicante", name: "Alicante", towns: "Alicante · Benidorm · Torrevieja · Jávea", status: "live" as const },
  { slug: "costa-del-sol", name: "Costa del Sol", towns: "Marbella · Málaga · Estepona · Fuengirola", status: "comingSoon" as const },
  { slug: "costa-blanca-north", name: "Costa Blanca North", towns: "Dénia · Calpe", status: "comingSoon" as const },
];

/** Old region slugs still linked from emails/bookmarks → current slug. */
export const REGION_REDIRECTS: Record<string, string> = {
  "costa-blanca": "alicante",
  "costa-almeria": "almeria",
  "costa-calida": "murcia",
};

/* ------------------------------------------------------------------ */
/* Image with graceful brand fallback                                  */
/* ------------------------------------------------------------------ */
export function SmartImage({
  src,
  fallbackSrc,
  alt,
  className = "",
  imgClassName = "",
}: {
  src: string;
  /** Tried if `src` fails to load. */
  fallbackSrc?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}) {
  const [current, setCurrent] = useState(src);
  const [failed, setFailed] = useState(false);
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-page via-white to-red-soft ${className}`}>
      {!failed && (
        <img
          src={current}
          alt={alt}
          loading="lazy"
          onError={() => { if (fallbackSrc && current !== fallbackSrc) setCurrent(fallbackSrc); else setFailed(true); }}
          className={`absolute inset-0 h-full w-full object-cover ${imgClassName}`}
        />
      )}
      {failed && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Heart className="h-10 w-10 text-red-tint" strokeWidth={1.2} />
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Language toggle                                                     */
/* ------------------------------------------------------------------ */
export function LangToggle({ dark = false }: { dark?: boolean }) {
  const { language, setLanguage } = useLanguage();
  return (
    <div
      className={`flex items-center rounded-full border p-0.5 text-[11px] font-semibold tracking-wide ${
        dark ? "border-white/25" : "border-line"
      }`}
    >
      {(["en", "es"] as const).map((lng) => (
        <button
          key={lng}
          onClick={() => setLanguage(lng)}
          className={`rounded-full px-2.5 py-1 uppercase transition-colors ${
            language === lng
              ? "bg-red-dark text-white"
              : dark
              ? "text-white/70 hover:text-white"
              : "text-ink-mute hover:text-ink"
          }`}
        >
          {lng}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Wordmark — real brand logo with graceful text fallback              */
/* ------------------------------------------------------------------ */
export function Wordmark({ dark = false }: { dark?: boolean }) {
  const [failed, setFailed] = useState(false);
  return (
    <Link to="/" className="flex items-center gap-2.5">
      {!failed ? (
        <img
          src={dark ? BRAND.logoWhite : BRAND.logo}
          alt="Angels Nursing Care"
          className="h-11 w-auto"
          onError={() => setFailed(true)}
        />
      ) : (
        <>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red shadow-soft">
            <Heart className="h-[18px] w-[18px] text-white" fill="currentColor" strokeWidth={0} />
          </span>
          <span className={`text-lg font-extrabold leading-none tracking-tight ${dark ? "text-white" : "text-ink"}`}>
            Angels
            <span className={`block text-[9px] font-semibold uppercase tracking-[0.24em] ${dark ? "text-white/60" : "text-ink-mute"}`}>
              Nursing Care
            </span>
          </span>
        </>
      )}
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */
export function PublicNav() {
  const { language } = useLanguage();
  const c = shellCopy[language];
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const onHome = location.pathname === "/";

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 12);
    fn();
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const anchor = (hash: string) => (onHome ? `#${hash}` : `/#${hash}`);

  const links: { label: string; href?: string; to?: string }[] = [
    { label: c.services, href: anchor("services") },
    { label: c.areas, href: anchor("areas") },
    { label: c.theApp, to: "/app" },
    { label: c.careers, to: "/careers" },
    { label: c.contact, href: anchor("contact") },
  ];

  return (
    <>
      {/* Charcoal utility top bar */}
      <div className="hidden bg-char px-4 py-2 text-xs font-medium text-white/80 md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-2 lg:px-4">
          <span>{c.topbar}</span>
          <a href={BRAND.phone1Href} className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-red">
            <Phone className="h-3 w-3" /> {BRAND.phone1}
          </a>
        </div>
      </div>

      <header
        className={`sticky top-0 z-40 border-b transition-all duration-300 ${
          scrolled ? "border-line bg-white/95 shadow-soft backdrop-blur-lg" : "border-line bg-white"
        }`}
      >
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Wordmark />

          <nav className="hidden items-center gap-8 lg:flex">
            {links.map((l) =>
              l.to ? (
                <Link key={l.label} to={l.to} className="text-[15px] font-semibold text-ink-soft transition-colors hover:text-red-dark">
                  {l.label}
                </Link>
              ) : (
                <a key={l.label} href={l.href} className="text-[15px] font-semibold text-ink-soft transition-colors hover:text-red-dark">
                  {l.label}
                </a>
              )
            )}
          </nav>

          <div className="hidden items-center gap-4 lg:flex">
            <LangToggle />
            <Link to="/ask-angels" className="text-[15px] font-bold text-red-dark hover:text-red-deep">
              {c.askAngels}
            </Link>
            <Link to="/get-prices" className="text-[15px] font-semibold text-red-dark hover:text-red-deep">
              {c.getPrices}
            </Link>
            <Link to="/auth" className="text-[15px] font-semibold text-ink-soft hover:text-red-dark">
              {c.login}
            </Link>
            <Link
              to="/appointment-request"
              className="group inline-flex items-center gap-2 rounded-xl bg-red-dark px-5 py-2.5 text-[14px] font-bold text-white shadow-red transition-all hover:-translate-y-0.5 hover:bg-red-deep"
            >
              {c.requestCare}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <button onClick={() => setOpen(!open)} className="rounded-lg p-2 text-ink lg:hidden" aria-label="Menu">
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="border-t border-line bg-white px-6 py-6 lg:hidden">
            <div className="flex flex-col gap-4">
              {links.map((l) =>
                l.to ? (
                  <Link key={l.label} to={l.to} onClick={() => setOpen(false)} className="text-base font-semibold text-ink">
                    {l.label}
                  </Link>
                ) : (
                  <a key={l.label} href={l.href} onClick={() => setOpen(false)} className="text-base font-semibold text-ink">
                    {l.label}
                  </a>
                )
              )}
              <a href={BRAND.phone1Href} className="inline-flex items-center gap-2 text-base font-semibold text-red-dark">
                <Phone className="h-4 w-4" /> {BRAND.phone1}
              </a>
              <Link to="/ask-angels" onClick={() => setOpen(false)} className="text-base font-bold text-red-dark">
                {c.askAngels}
              </Link>
              <Link to="/get-prices" onClick={() => setOpen(false)} className="text-base font-semibold text-red-dark">
                {c.getPrices}
              </Link>
              <div className="flex items-center justify-between border-t border-line pt-4">
                <Link to="/auth" onClick={() => setOpen(false)} className="font-semibold text-ink-soft">
                  {c.login}
                </Link>
                <LangToggle />
              </div>
              <Link
                to="/appointment-request"
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-dark px-5 py-3 font-bold text-white shadow-red"
              >
                {c.requestCare} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */
export function PublicFooter() {
  const { language } = useLanguage();
  const c = shellCopy[language];
  return (
    <footer className="bg-char text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Wordmark dark />
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-white/65">{c.footerTag}</p>
            <div className="mt-6 flex flex-col gap-2.5 text-sm text-white/80">
              <a href={BRAND.phone1Href} className="inline-flex items-center gap-2.5 hover:text-red">
                <Phone className="h-4 w-4 text-red" /> {BRAND.phone1}
              </a>
              <a href={BRAND.phone2Href} className="inline-flex items-center gap-2.5 hover:text-red">
                <Phone className="h-4 w-4 text-red" /> {BRAND.phone2}
              </a>
              <a href={BRAND.emailHref} className="inline-flex items-center gap-2.5 hover:text-red">
                <Mail className="h-4 w-4 text-red" /> {BRAND.email}
              </a>
              <span className="inline-flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-red" /> {REGIONS.map((r) => r.name).join(" · ")}
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-red">{c.footerCare}</h4>
            <ul className="mt-4 space-y-2.5 text-[15px] text-white/70">
              <li><Link to="/services/home-help" className="hover:text-white">{c.footerLinks.personal}</Link></li>
              <li><Link to="/services/nursing" className="hover:text-white">{c.footerLinks.nursing}</Link></li>
              <li><Link to="/services/dementia" className="hover:text-white">{c.footerLinks.dementia}</Link></li>
              <li><Link to="/services/live-in" className="hover:text-white">{c.footerLinks.livein}</Link></li>
              <li><Link to="/services/respite" className="hover:text-white">{c.footerLinks.respite}</Link></li>
              <li><Link to="/services/welfare-calls" className="hover:text-white">{c.footerLinks.welfare}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-red">{c.footerAreas}</h4>
            <ul className="mt-4 space-y-2.5 text-[15px] text-white/70">
              {REGIONS.map((r) => (
                <li key={r.slug}>
                  <Link to={`/regions/${r.slug}`} className="hover:text-white">{r.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-red">{c.footerCompany}</h4>
            <ul className="mt-4 space-y-2.5 text-[15px] text-white/70">
              <li><a href="/#how" className="hover:text-white">{c.footerLinks.about}</a></li>
              <li><Link to="/app" className="hover:text-white">{c.footerLinks.theApp}</Link></li>
              <li><Link to="/ask-angels" className="hover:text-white">{c.footerLinks.askAngels}</Link></li>
              <li><Link to="/careers" className="hover:text-white">{c.footerLinks.careers}</Link></li>
              <li><a href="/#contact" className="hover:text-white">{c.footerLinks.contact}</a></li>
              <li><Link to="/auth" className="hover:text-white">{c.footerLinks.login}</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-14 border-t border-white/10 pt-6 text-center text-[13px] text-white/45">
          <div className="mb-3 flex justify-center gap-5">
            <Link to="/legal/privacy" className="hover:text-white">{c.footerLinks.privacy}</Link>
            <Link to="/legal/terms" className="hover:text-white">{c.footerLinks.terms}</Link>
            <Link to="/legal/cookies" className="hover:text-white">{c.footerLinks.cookies}</Link>
          </div>
          {c.footerLegal.replace("{year}", String(new Date().getFullYear()))}
        </div>
      </div>
    </footer>
  );
}
