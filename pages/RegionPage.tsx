import React from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import { ArrowRight, MapPin, CheckCircle2, Phone, Stethoscope, HeartHandshake, Home, Sun, Clock } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import { PublicNav, PublicFooter, SmartImage, REGIONS, REGION_REDIRECTS } from "../components/public/PublicShell";

/* ------------------------------------------------------------------ */
/* Region content (bilingual)                                          */
/* ------------------------------------------------------------------ */
type RegionContent = {
  name: string;
  image: string;
  /** Stock photo shown until the Angels image is added at `image` (public/images/regions/). */
  imageFallback: string;
  towns: string[];
  status: "live" | "comingSoon";
  en: { tagline: string; intro: string; highlights: string[] };
  es: { tagline: string; intro: string; highlights: string[] };
};

const regionData: Record<string, RegionContent> = {
  almeria: {
    name: "Almería",
    image: "/images/regions/almeria.jpg",
    imageFallback: "https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&q=80&w=1400",
    towns: ["Almería", "Mojácar", "Roquetas de Mar", "Vera", "Garrucha", "Turre"],
    status: "live",
    en: {
      tagline: "Care at home in Almería",
      intro:
        "Quieter and sunnier than anywhere else in mainland Spain, the Almería coast attracts retirees who value peace and independence. Our team helps them keep both — with discreet, reliable support at home from Mojácar to Roquetas.",
      highlights: [
        "Discreet support for independent living",
        "Coverage from Vera and Mojácar to Roquetas de Mar",
        "Post-operative and companionship care",
        "Trusted local team with clinical back-up",
      ],
    },
    es: {
      tagline: "Cuidados a domicilio en Almería",
      intro:
        "Más tranquila y soleada que ninguna otra costa peninsular, Almería atrae a jubilados que valoran la paz y la independencia. Nuestro equipo les ayuda a conservar ambas.",
      highlights: [
        "Apoyo discreto para una vida independiente",
        "Cobertura de Vera y Mojácar a Roquetas de Mar",
        "Cuidados postoperatorios y de compañía",
        "Equipo local de confianza con respaldo clínico",
      ],
    },
  },
  murcia: {
    name: "Murcia",
    image: "/images/regions/murcia.jpg",
    imageFallback: "https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&q=80&w=1400",
    towns: ["Murcia", "Cartagena", "Mar Menor", "Los Alcázares", "Mazarrón", "Águilas"],
    status: "live",
    en: {
      tagline: "Care at home in Murcia",
      intro:
        "Around the warm waters of the Mar Menor, our Murcia team supports growing expat communities in Los Alcázares, Mazarrón and beyond — with the same standards our other regions rely on.",
      highlights: [
        "Growing team across Murcia and the Mar Menor",
        "Support at home after treatment in Murcia's hospitals",
        "Hourly, daily and live-in arrangements",
        "Bilingual coordinators who handle the paperwork",
      ],
    },
    es: {
      tagline: "Cuidados a domicilio en Murcia",
      intro:
        "En torno a las cálidas aguas del Mar Menor, nuestro equipo de Murcia apoya a comunidades crecientes en Los Alcázares, Mazarrón y más allá — con los mismos estándares que nuestras otras regiones.",
      highlights: [
        "Equipo en crecimiento en Murcia y el Mar Menor",
        "Apoyo en casa tras tratamiento en hospitales de Murcia",
        "Modalidades por horas, diarias e internas",
        "Coordinadores bilingües que gestionan el papeleo",
      ],
    },
  },
  alicante: {
    name: "Alicante",
    image: "/images/regions/alicante.jpg",
    imageFallback: "https://images.unsplash.com/photo-1548263514-07d0f98e6b9c?auto=format&fit=crop&q=80&w=1400",
    towns: ["Alicante", "Benidorm", "Torrevieja", "Jávea", "Dénia", "Calpe", "Altea"],
    status: "live",
    en: {
      tagline: "Care at home in Alicante",
      intro:
        "From Jávea to Torrevieja, the Alicante province is home to tens of thousands of British and northern European residents. Our local coordinators arrange care that fits coastal life — including support after treatment at Torrevieja and Dénia hospitals.",
      highlights: [
        "Established team from Dénia down to Torrevieja",
        "Experience with UK and Scandinavian insurance providers",
        "Dementia and respite care specialists",
        "Holiday care for visiting family members",
      ],
    },
    es: {
      tagline: "Cuidados a domicilio en Alicante",
      intro:
        "De Jávea a Torrevieja, la provincia de Alicante alberga a decenas de miles de residentes británicos y del norte de Europa. Nuestros coordinadores locales organizan cuidados adaptados a la vida costera.",
      highlights: [
        "Equipo consolidado de Dénia a Torrevieja",
        "Experiencia con aseguradoras británicas y escandinavas",
        "Especialistas en demencia y cuidados de respiro",
        "Cuidados vacacionales para familiares de visita",
      ],
    },
  },
  "costa-del-sol": {
    name: "Costa del Sol",
    image: "/images/regions/costa-del-sol.jpg",
    imageFallback: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1400",
    towns: ["Marbella", "Málaga", "Estepona", "Fuengirola", "Benalmádena", "Torremolinos", "Mijas"],
    status: "comingSoon",
    en: {
      tagline: "Care at home on the Costa del Sol — opening soon",
      intro:
        "We're building our Costa del Sol team now. Tell us a little about your situation and we'll be in touch as soon as we're ready to arrange care in Marbella, Málaga, Estepona and the surrounding area.",
      highlights: [
        "Opening soon — register your interest today",
        "The same standards as our Almería, Murcia and Alicante teams",
        "English-speaking, licensed and insured care professionals",
        "No assessment slots or bookings yet — we'll contact you when we open",
      ],
    },
    es: {
      tagline: "Cuidados a domicilio en la Costa del Sol — próxima apertura",
      intro:
        "Estamos formando nuestro equipo en la Costa del Sol. Cuéntanos tu situación y te contactaremos en cuanto podamos organizar cuidados en Marbella, Málaga, Estepona y alrededores.",
      highlights: [
        "Próxima apertura — regístrate ahora",
        "Los mismos estándares que nuestros equipos de Almería, Murcia y Alicante",
        "Profesionales con licencia, seguro y dominio del inglés",
        "Todavía sin horas de valoración ni reservas — te contactaremos al abrir",
      ],
    },
  },
  "costa-blanca-north": {
    name: "Costa Blanca North",
    image: "/images/regions/costa-blanca-north.jpg",
    imageFallback: "https://images.unsplash.com/photo-1548263514-07d0f98e6b9c?auto=format&fit=crop&q=80&w=1400",
    towns: ["Dénia", "Calpe"],
    status: "comingSoon",
    en: {
      tagline: "Care at home on the Costa Blanca North — opening soon",
      intro:
        "We're building our team for Dénia, Calpe and the surrounding coast. Tell us a little about your situation and we'll be in touch as soon as we're ready to arrange care here.",
      highlights: [
        "Opening soon — register your interest today",
        "The same standards as our Almería, Murcia and Alicante teams",
        "English-speaking, licensed and insured care professionals",
        "No assessment slots or bookings yet — we'll contact you when we open",
      ],
    },
    es: {
      tagline: "Cuidados a domicilio en la Costa Blanca Norte — próxima apertura",
      intro:
        "Estamos formando nuestro equipo para Dénia, Calpe y la costa de alrededor. Cuéntanos tu situación y te contactaremos en cuanto podamos organizar cuidados aquí.",
      highlights: [
        "Próxima apertura — regístrate ahora",
        "Los mismos estándares que nuestros equipos de Almería, Murcia y Alicante",
        "Profesionales con licencia, seguro y dominio del inglés",
        "Todavía sin horas de valoración ni reservas — te contactaremos al abrir",
      ],
    },
  },
};

const pageCopy = {
  en: {
    eyebrow: "Care area",
    comingSoonBadge: "Opening soon",
    townsTitle: "Towns we cover",
    servicesTitle: "Available in this region",
    services: ["Personal care at home", "Private nursing", "Dementia care", "Live-in care", "Post-operative recovery", "Respite & holiday care"],
    cta: "Book a free assessment",
    ctaComingSoon: "Register your interest",
    cta2: "Contact the local team",
    servicesTitleSoon: "Available now",
    liveInLive: "Live-in care is also available anywhere in Spain, with extra costs outside our areas.",
    liveInSoon: (name: string) => `Live-in care is available in ${name} now, with extra costs while we build our local team.`,
    liveInLink: "Get live-in prices",
    otherTitle: "Other care areas",
    backHome: "All services",
  },
  es: {
    eyebrow: "Zona de cuidados",
    comingSoonBadge: "Próxima apertura",
    townsTitle: "Municipios que cubrimos",
    servicesTitle: "Disponible en esta región",
    services: ["Cuidado personal en casa", "Enfermería privada", "Cuidado de demencia", "Cuidador interno", "Recuperación postoperatoria", "Respiro y vacaciones"],
    cta: "Solicitar valoración gratuita",
    ctaComingSoon: "Registrar mi interés",
    cta2: "Contactar con el equipo local",
    servicesTitleSoon: "Disponible ahora",
    liveInLive: "El cuidado interno también está disponible en cualquier lugar de España, con costes adicionales fuera de nuestras zonas.",
    liveInSoon: (name: string) => `El cuidado interno ya está disponible en ${name}, con costes adicionales mientras formamos nuestro equipo local.`,
    liveInLink: "Ver precios de cuidado interno",
    otherTitle: "Otras zonas",
    backHome: "Todos los servicios",
  },
};

const serviceIcons = [HeartHandshake, Stethoscope, Sun, Home, CheckCircle2, Phone];

export default function RegionPage() {
  const { slug } = useParams();
  const { language } = useLanguage();

  if (slug && REGION_REDIRECTS[slug]) {
    return <Navigate to={`/regions/${REGION_REDIRECTS[slug]}`} replace />;
  }

  const region = slug ? regionData[slug] : undefined;
  if (!region) return <Navigate to="/" replace />;

  const rc = region[language];
  const c = pageCopy[language];
  const others = REGIONS.filter((r) => r.slug !== slug);
  const soon = region.status === "comingSoon";
  const shownServices = soon ? [c.services[3]] : c.services;

  return (
    <div className="min-h-screen bg-white text-ink">
      <PublicNav />

      {/* HERO */}
      <section className="relative">
        <SmartImage src={region.image} fallbackSrc={region.imageFallback} alt={region.name} className="h-[420px] w-full sm:h-[480px]" />
        <div className="absolute inset-0 bg-gradient-to-t from-char/85 via-char/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center gap-2">
              <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-white backdrop-blur">
                <MapPin className="h-3.5 w-3.5 text-red" /> {c.eyebrow}
              </p>
              {region.status === "comingSoon" && (
                <p className="inline-flex items-center gap-2 rounded-full bg-red-dark px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-white">
                  <Clock className="h-3.5 w-3.5" /> {c.comingSoonBadge}
                </p>
              )}
            </div>
            <h1 className="mt-4 text-4xl font-extrabold tracking-[-0.02em] text-white sm:text-6xl">{rc.tagline}</h1>
          </div>
        </div>
      </section>

      {/* BODY */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-14 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
          <div>
            <p className="text-lg leading-relaxed text-ink-soft">{rc.intro}</p>

            <div className="mt-10 space-y-4">
              {rc.highlights.map((h) => (
                <div key={h} className="flex items-start gap-3.5 rounded-2xl border border-line bg-white p-5 shadow-soft">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-red" />
                  <p className="font-medium text-ink-soft">{h}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                to="/appointment-request"
                className="group inline-flex items-center gap-2.5 rounded-full bg-red-dark px-7 py-3.5 text-base font-semibold text-white shadow-red transition-all hover:-translate-y-0.5 hover:bg-red-deep"
              >
                {region.status === "comingSoon" ? c.ctaComingSoon : c.cta}
                <ArrowRight className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href="/#contact"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-7 py-3.5 text-base font-semibold text-ink transition-colors hover:border-red-tint hover:text-red-dark"
              >
                {c.cta2}
              </a>
            </div>
            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-ink-soft">
              {soon ? c.liveInSoon(region.name) : c.liveInLive}{" "}
              <Link to="/get-prices" className="font-bold text-red-dark hover:text-red-deep">{c.liveInLink}</Link>
            </p>
          </div>

          <div className="space-y-8">
            <div className="rounded-3xl border border-line bg-white p-8 shadow-soft">
              <h2 className="text-xl font-bold tracking-tight">{c.townsTitle}</h2>
              <div className="mt-5 flex flex-wrap gap-2">
                {region.towns.map((t) => (
                  <span key={t} className="rounded-full bg-page px-4 py-1.5 text-sm font-medium text-ink-soft">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-line bg-white p-8 shadow-soft">
              <h2 className="text-xl font-bold tracking-tight">{soon ? c.servicesTitleSoon : c.servicesTitle}</h2>
              <ul className="mt-5 space-y-3.5">
                {shownServices.map((s, i) => {
                  const Icon = soon ? Home : serviceIcons[i % serviceIcons.length];
                  return (
                    <li key={s} className="flex items-center gap-3 text-[15px] font-medium text-ink-soft">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-soft">
                        <Icon className="h-4 w-4 text-red" />
                      </span>
                      {s}
                    </li>
                  );
                })}
              </ul>
              <Link to="/" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-red-dark hover:text-red-dark">
                {c.backHome} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* OTHER REGIONS */}
      <section className="border-t border-line bg-page py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold tracking-[-0.02em]">{c.otherTitle}</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {others.map((r) => (
              <Link
                key={r.slug}
                to={`/regions/${r.slug}`}
                className="group flex items-center justify-between rounded-2xl border border-line bg-white p-6 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift"
              >
                <div>
                  <p className="text-lg font-bold">{r.name}</p>
                  <p className="mt-1 text-sm text-ink-mute">{r.towns}</p>
                </div>
                <ArrowRight className="h-5 w-5 flex-none text-red transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
