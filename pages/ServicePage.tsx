import React, { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, Clock3, Home, Stethoscope, Brain, BedDouble, Sun, PhoneCall } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import { PublicNav, PublicFooter, BRAND } from "../components/public/PublicShell";
import { getService, SERVICE_NAMES, ServiceSlug } from "../config/services";
import NotFound from "./NotFound";

/** Real photos, added as Lee supplies them. Others show the placeholder. */
const SERVICE_PHOTOS: Partial<Record<ServiceSlug, { en: string; es: string }>> = {
  "home-help": {
    en: "A carer holding the hand of a smiling older woman on a sunny whitewashed terrace above the sea",
    es: "Una cuidadora sostiene la mano de una mujer mayor sonriente en una terraza encalada y soleada sobre el mar",
  },
};

const SERVICE_ICONS: Record<ServiceSlug, React.ComponentType<{ className?: string }>> = {
  "home-help": Home,
  nursing: Stethoscope,
  dementia: Brain,
  "live-in": BedDouble,
  respite: Sun,
  "welfare-calls": PhoneCall,
};

const copy = {
  en: {
    home: "Home",
    services: "Services",
    callCta: (phone: string) => `Call ${phone}`,
    includedTitle: "What's included",
    includedText: "Your care plan is built around you, so you choose what you need from this list and more.",
    whoForTitle: "Who it's for",
    howTitle: "How it works",
    standards: [
      { title: "Led by a nurse", text: "Every care plan is written and reviewed by the lead nurse for your area." },
      { title: "A small, steady team", text: "The same familiar faces, who get to know your routine." },
      { title: "English and Spanish", text: "Care, paperwork and conversations in the language you prefer." },
      { title: "Clear and fair", text: "Your price is in your contract, with one invoice a week." },
    ],
    faqTitle: "Common questions",
    faqText: "Something else? Call",
    orEmail: "or email",
    otherTitle: "Other care we offer",
    readMore: "Read more",
    comingSoonBadge: "Coming soon",
    photoPlaceholder: (name: string) => `[Real Angels photo: ${name.toLowerCase()}]`,
  },
  es: {
    home: "Inicio",
    services: "Servicios",
    callCta: (phone: string) => `Llamar al ${phone}`,
    includedTitle: "Qué incluye",
    includedText: "Tu plan de cuidados se construye alrededor de ti, así eliges lo que necesitas de esta lista y más.",
    whoForTitle: "Para quién es",
    howTitle: "Cómo funciona",
    standards: [
      { title: "Liderado por una enfermera", text: "Cada plan de cuidados lo escribe y revisa la enfermera referente de tu zona." },
      { title: "Un equipo pequeño y estable", text: "Las mismas caras conocidas, que llegan a conocer tu rutina." },
      { title: "Inglés y español", text: "Cuidados, papeleo y conversaciones en el idioma que prefieras." },
      { title: "Claro y justo", text: "Tu precio está en tu contrato, con una factura a la semana." },
    ],
    faqTitle: "Preguntas frecuentes",
    faqText: "¿Algo más? Llama al",
    orEmail: "o escribe a",
    otherTitle: "Otros cuidados que ofrecemos",
    readMore: "Más información",
    comingSoonBadge: "Próximamente",
    photoPlaceholder: (name: string) => `[Foto real de Angels: ${name.toLowerCase()}]`,
  },
};

export default function ServicePage() {
  const { slug } = useParams();
  const { language } = useLanguage();
  const c = copy[language];
  const service = getService(slug);

  useEffect(() => {
    if (!service) return;
    const sc = service[language];
    document.title = sc.metaTitle;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", sc.metaDescription);
  }, [service, language]);

  if (!service) return <NotFound />;

  const sc = service[language];

  return (
    <div className="min-h-screen bg-white text-ink">
      <PublicNav />

      {/* HERO */}
      <section className="bg-warm py-14 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="flex flex-col items-start gap-5">
            <nav aria-label="Breadcrumb" className="text-sm text-ink-soft">
              <Link to="/" className="hover:text-red-dark">
                {c.home}
              </Link>{" "}
              <span aria-hidden="true">›</span>{" "}
              <span className="font-semibold text-ink">{SERVICE_NAMES[service.slug][language]}</span>
            </nav>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-red-soft px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-red-dark">
                {sc.eyebrow}
              </span>
              {service.comingSoon && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-char px-3.5 py-1.5 text-xs font-bold text-white">
                  <Clock3 className="h-3.5 w-3.5" /> {c.comingSoonBadge}
                </span>
              )}
            </div>
            <h1 className="text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] sm:text-5xl">
              {sc.titleBefore} <em className="font-display font-medium italic text-red">{sc.titleAccent}</em> {sc.titleAfter}
            </h1>
            <p className="max-w-lg text-lg leading-relaxed text-ink-soft">{sc.intro}</p>
            <div className="flex flex-wrap gap-3">
              <Link to="/get-prices" className="inline-flex min-h-[56px] items-center rounded-2xl bg-red-dark px-7 text-[17px] font-semibold text-white shadow-red transition-all hover:-translate-y-0.5 hover:bg-red-deep">
                {sc.ctaLabel}
              </Link>
              <a href={BRAND.phone1Href} className="inline-flex min-h-[56px] items-center rounded-2xl border-[1.5px] border-ink-mute px-7 text-[17px] font-semibold text-ink">
                {c.callCta(BRAND.phone1)}
              </a>
            </div>
          </div>
          {SERVICE_PHOTOS[service.slug] ? (
            <img
              src={`/images/services/${service.slug}.jpg`}
              alt={SERVICE_PHOTOS[service.slug]![language]}
              className="aspect-[5/4] w-full rounded-[26px] object-cover object-[52%_50%] shadow-soft"
              loading="eager"
            />
          ) : (
            <div
              role="img"
              aria-label="Photo placeholder"
              className="flex aspect-[5/4] items-center justify-center rounded-[26px] bg-red-tint p-8 text-center"
            >
              <span className="max-w-xs text-[15px] font-semibold text-red-deep">{c.photoPlaceholder(SERVICE_NAMES[service.slug][language])}</span>
            </div>
          )}
        </div>
      </section>

      {/* WHAT'S INCLUDED */}
      <section className="bg-white py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.3fr] lg:px-8">
          <div className="flex flex-col gap-3.5">
            <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.includedTitle}</h2>
            <p className="text-lg leading-relaxed text-ink-soft">{c.includedText}</p>
          </div>
          <ul className="flex flex-col gap-3.5">
            {sc.included.map((item) => (
              <li key={item} className="flex items-start gap-3 text-[17px] leading-relaxed text-ink">
                <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-red-dark" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* WHO IT'S FOR */}
      <section className="bg-page py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.whoForTitle}</h2>
          <div className="grid gap-6 sm:grid-cols-3">
            {sc.whoFor.map((w) => (
              <div key={w.title} className="flex flex-col gap-2.5 rounded-2xl bg-white p-6 shadow-soft">
                <h3 className="text-xl font-bold">{w.title}</h3>
                <p className="text-[15px] leading-relaxed text-ink-soft">{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-white py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-9 px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.howTitle}</h2>
          <ol className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {sc.howItWorks.map((step, i) => (
              <li key={step} className="flex flex-col gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-red text-lg font-bold text-white">{i + 1}</span>
                <p className="text-[15px] leading-relaxed text-ink">{step}</p>
              </li>
            ))}
          </ol>
          <div className="grid gap-7 rounded-[26px] bg-char p-8 sm:grid-cols-2 lg:grid-cols-4 lg:p-11">
            {c.standards.map((s) => (
              <div key={s.title} className="flex flex-col gap-2">
                <span className="text-lg font-bold text-white">{s.title}</span>
                <span className="text-[15px] leading-relaxed text-white/70">{s.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-warm py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.3fr] lg:px-8">
          <div className="flex flex-col gap-3.5">
            <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.faqTitle}</h2>
            <p className="text-lg leading-relaxed text-ink-soft">
              {c.faqText}{" "}
              <a href={BRAND.phone1Href} className="font-bold text-red-dark">
                {BRAND.phone1}
              </a>{" "}
              {c.orEmail}{" "}
              <a href={BRAND.emailHref} className="font-bold text-red-dark">
                {BRAND.email}
              </a>
              .
            </p>
          </div>
          <div className="flex flex-col">
            {sc.faq.map((item, i) => (
              <details key={item.q} className="border-b border-line py-1" open={i === 0}>
                <summary className="cursor-pointer list-outside py-4 text-lg font-semibold text-ink">{item.q}</summary>
                <p className="pb-5 text-[15px] leading-relaxed text-ink-soft">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA + OTHER SERVICES */}
      <section className="bg-white py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-9 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-[26px] bg-red-soft p-8 lg:p-11">
            <div className="flex max-w-xl flex-col gap-2">
              <h2 className="text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl">{sc.ctaTitle}</h2>
              <p className="text-[17px] leading-relaxed text-ink">{sc.ctaText}</p>
            </div>
            <Link to="/get-prices" className="inline-flex min-h-[56px] items-center rounded-2xl bg-red-dark px-7 text-[17px] font-semibold text-white shadow-red transition-all hover:bg-red-deep">
              {sc.ctaLabel}
            </Link>
          </div>

          <h2 className="text-2xl font-bold tracking-[-0.02em]">{c.otherTitle}</h2>
          <div className="grid gap-5 sm:grid-cols-3">
            {service.related.map((relSlug) => {
              const RelIcon = SERVICE_ICONS[relSlug];
              return (
                <Link
                  key={relSlug}
                  to={`/services/${relSlug}`}
                  className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-6 transition-colors hover:border-red-tint"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-soft">
                    <RelIcon className="h-6 w-6 text-red-dark" />
                  </span>
                  <span className="text-lg font-bold">{SERVICE_NAMES[relSlug][language]}</span>
                  <span className="text-sm font-semibold text-red-dark">{c.readMore}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
