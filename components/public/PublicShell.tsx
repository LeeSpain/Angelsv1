import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Heart, Menu, X, Phone, Mail, MapPin, ArrowRight } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";
import { LOGO } from "../../config/assets";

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
  /* Logos live in config/assets.ts — see the DNS cutover warning there. */
  logo: LOGO.colour,
  logoWhite: LOGO.white,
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
    login: "Log in",
    requestCare: "Request Care",
    topbar: "Lifestyle Supported Living · Costa del Sol to Costa Cálida",
    skipToContent: "Skip to main content",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    langLabel: "Language",
    footerTag:
      "Nursing and home care for English-speaking families across southern Spain. Licensed, insured and always personal.",
    footerCare: "Care",
    footerCompany: "Company",
    footerAreas: "Care Areas",
    footerLegal: "© {year} Angels Nursing Care S.L. · RGPD/GDPR compliant",
    footerLinks: {
      personal: "Home Help & Personal Care",
      nursing: "Private Nursing",
      dementia: "Dementia Care",
      livein: "Live-in Care",
      about: "Our Standards",
      careers: "Work with us",
      contact: "Contact",
      login: "Client & Staff Login",
      privacy: "Privacy policy",
    },
  },
  es: {
    services: "Enfermería y Cuidados",
    areas: "Zonas",
    careers: "Empleo",
    contact: "Contacto",
    login: "Acceder",
    requestCare: "Solicitar Cuidados",
    topbar: "Lifestyle Supported Living · De la Costa del Sol a la Costa Cálida",
    skipToContent: "Saltar al contenido principal",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    langLabel: "Idioma",
    footerTag:
      "Enfermería y cuidados a domicilio para familias en el sur de España. Con licencia, asegurados y siempre cercanos.",
    footerCare: "Cuidados",
    footerCompany: "Empresa",
    footerAreas: "Zonas",
    footerLegal: "© {year} Angels Nursing Care S.L. · Cumplimiento RGPD",
    footerLinks: {
      personal: "Ayuda en Casa y Cuidado Personal",
      nursing: "Enfermería Privada",
      dementia: "Cuidado de Demencia",
      livein: "Cuidador Interno",
      about: "Nuestros Estándares",
      careers: "Trabaja con nosotros",
      contact: "Contacto",
      login: "Acceso Clientes y Personal",
      privacy: "Política de privacidad",
    },
  },
};

export const REGIONS = [
  { slug: "costa-del-sol", name: "Costa del Sol", towns: "Marbella · Málaga · Estepona · Fuengirola" },
  { slug: "costa-blanca", name: "Costa Blanca", towns: "Alicante · Benidorm · Torrevieja · Jávea" },
  { slug: "costa-almeria", name: "Costa Almería", towns: "Almería · Mojácar · Roquetas de Mar" },
  { slug: "costa-calida", name: "Costa Cálida", towns: "Murcia · Cartagena · Mar Menor" },
];

/* ------------------------------------------------------------------ */
/* Image with graceful brand fallback                                  */
/* ------------------------------------------------------------------ */
export function SmartImage({
  src,
  alt,
  className = "",
  imgClassName = "",
  width = 800,
  height = 800,
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  /** Intrinsic size. Set so the browser reserves space and CLS stays at zero. */
  width?: number;
  height?: number;
  /** True for the LCP image only — eager + high fetchpriority, never lazy. */
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-page via-white to-red-soft ${className}`}>
      {!failed && (
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          {...(priority ? { fetchPriority: "high" as const } : {})}
          onError={() => setFailed(true)}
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
      role="group"
      aria-label={shellCopy[language].langLabel}
      className={`flex items-center rounded-full border p-0.5 text-[11px] font-semibold tracking-wide ${
        dark ? "border-white/25" : "border-line"
      }`}
    >
      {(["en", "es"] as const).map((lng) => (
        <button
          key={lng}
          onClick={() => setLanguage(lng)}
          aria-pressed={language === lng}
          lang={lng}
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
          width={180}
          height={44}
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

  const links = [
    { label: c.services, href: anchor("services") },
    { label: c.areas, href: anchor("areas") },
    { label: c.careers, href: anchor("careers") },
    { label: c.contact, href: anchor("contact") },
  ];

  return (
    <>
      {/* Skip-to-content: first thing a keyboard or screen-reader user meets. */}
      <a href="#main" className="skip-link">
        {c.skipToContent}
      </a>

      <header
        className={`sticky top-0 z-40 border-b transition-all duration-300 ${
          scrolled ? "border-line bg-white/95 shadow-soft backdrop-blur-lg" : "border-line bg-white"
        }`}
      >
        {/* Charcoal utility top bar — inside <header> so it lives in a landmark */}
        <div className="hidden bg-char px-4 py-2 text-xs font-medium text-white/80 md:block">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-2 lg:px-4">
            <span>{c.topbar}</span>
            <a href={BRAND.phone1Href} className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-red-tint">
              <Phone className="h-3 w-3" aria-hidden="true" /> {BRAND.phone1}
            </a>
          </div>
        </div>

        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Wordmark />

          <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
            {links.map((l) => (
              <a key={l.label} href={l.href} className="text-[15px] font-semibold text-ink-soft transition-colors hover:text-red-dark">
                {l.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-4 lg:flex">
            <LangToggle />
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

          <button
            onClick={() => setOpen(!open)}
            className="rounded-lg p-3 text-ink lg:hidden"
            aria-label={open ? c.closeMenu : c.openMenu}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <div id="mobile-menu" className="border-t border-line bg-white px-6 py-6 lg:hidden">
            <div className="flex flex-col gap-4">
              {links.map((l) => (
                <a key={l.label} href={l.href} onClick={() => setOpen(false)} className="text-base font-semibold text-ink">
                  {l.label}
                </a>
              ))}
              <a href={BRAND.phone1Href} className="inline-flex items-center gap-2 text-base font-semibold text-red-dark">
                <Phone className="h-4 w-4" /> {BRAND.phone1}
              </a>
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
              <a href={BRAND.phone1Href} className="inline-flex items-center gap-2.5 hover:text-red-tint">
                <Phone className="h-4 w-4 text-red" /> {BRAND.phone1}
              </a>
              <a href={BRAND.phone2Href} className="inline-flex items-center gap-2.5 hover:text-red-tint">
                <Phone className="h-4 w-4 text-red" /> {BRAND.phone2}
              </a>
              <a href={BRAND.emailHref} className="inline-flex items-center gap-2.5 hover:text-red-tint">
                <Mail className="h-4 w-4 text-red" /> {BRAND.email}
              </a>
              <span className="inline-flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-red" /> Costa del Sol · Costa Blanca · Costa Almería · Costa Cálida
              </span>
            </div>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-red-tint">{c.footerCare}</h2>
            <ul className="mt-4 space-y-2.5 text-[15px] text-white/70">
              <li><a href="/#services" className="hover:text-white">{c.footerLinks.personal}</a></li>
              <li><a href="/#services" className="hover:text-white">{c.footerLinks.nursing}</a></li>
              <li><a href="/#services" className="hover:text-white">{c.footerLinks.dementia}</a></li>
              <li><a href="/#services" className="hover:text-white">{c.footerLinks.livein}</a></li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-red-tint">{c.footerAreas}</h2>
            <ul className="mt-4 space-y-2.5 text-[15px] text-white/70">
              {REGIONS.map((r) => (
                <li key={r.slug}>
                  <Link to={`/regions/${r.slug}`} className="hover:text-white">{r.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-red-tint">{c.footerCompany}</h2>
            <ul className="mt-4 space-y-2.5 text-[15px] text-white/70">
              <li><a href="/#standards" className="hover:text-white">{c.footerLinks.about}</a></li>
              <li><a href="/#careers" className="hover:text-white">{c.footerLinks.careers}</a></li>
              <li><a href="/#contact" className="hover:text-white">{c.footerLinks.contact}</a></li>
              <li><Link to="/auth" className="hover:text-white">{c.footerLinks.login}</Link></li>
              <li><Link to="/privacy" className="hover:text-white">{c.footerLinks.privacy}</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-14 border-t border-white/10 pt-6 text-center text-[13px] text-white/60">
          {c.footerLegal.replace("{year}", String(new Date().getFullYear()))}
        </div>
      </div>
    </footer>
  );
}
