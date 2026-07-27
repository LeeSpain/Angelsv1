import React from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import { ArrowRight, MapPin, CheckCircle2, Phone, Stethoscope, HeartHandshake, Home, Sun } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import Seo from "../components/Seo";
import { PublicNav, PublicFooter, SmartImage, REGIONS } from "../components/public/PublicShell";

/* ------------------------------------------------------------------ */
/* Region content (bilingual)                                          */
/* ------------------------------------------------------------------ */
type RegionContent = {
  name: string;
  image: string;
  towns: string[];
  en: { tagline: string; intro: string; highlights: string[] };
  es: { tagline: string; intro: string; highlights: string[] };
};

const regionData: Record<string, RegionContent> = {
  "costa-del-sol": {
    name: "Costa del Sol",
    image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1400",
    towns: ["Marbella", "Málaga", "Estepona", "Fuengirola", "Benalmádena", "Torremolinos", "Mijas"],
    en: {
      tagline: "Care at home on the Costa del Sol",
      intro:
        "From Marbella's villas to Málaga's city apartments, our largest local team supports one of Europe's biggest expat communities. We work alongside the coast's leading private hospitals and know every clinic from Estepona to Torremolinos.",
      highlights: [
        "Our largest team of English-speaking nurses and carers",
        "Close links with Costa del Sol private hospitals and clinics",
        "Rapid response across Marbella, Málaga and Estepona",
        "Live-in, hourly and post-operative care available",
      ],
    },
    es: {
      tagline: "Cuidados a domicilio en la Costa del Sol",
      intro:
        "De las villas de Marbella a los pisos de Málaga, nuestro mayor equipo local apoya a una de las mayores comunidades de expatriados de Europa. Colaboramos con los principales hospitales privados de la costa.",
      highlights: [
        "Nuestro mayor equipo de enfermeras y cuidadores bilingües",
        "Estrecha relación con hospitales privados de la Costa del Sol",
        "Respuesta rápida en Marbella, Málaga y Estepona",
        "Cuidador interno, por horas y postoperatorio disponibles",
      ],
    },
  },
  "costa-blanca": {
    name: "Costa Blanca",
    image: "https://images.unsplash.com/photo-1548263514-07d0f98e6b9c?auto=format&fit=crop&q=80&w=1400",
    towns: ["Alicante", "Benidorm", "Torrevieja", "Jávea", "Dénia", "Calpe", "Altea"],
    en: {
      tagline: "Care at home on the Costa Blanca",
      intro:
        "From Jávea to Torrevieja, the Costa Blanca is home to tens of thousands of British and northern European residents. Our local coordinators arrange care that fits coastal life — including support after treatment at Torrevieja and Dénia hospitals.",
      highlights: [
        "Established team from Dénia down to Torrevieja",
        "Experience with UK and Scandinavian insurance providers",
        "Dementia and respite care specialists",
        "Holiday care for visiting family members",
      ],
    },
    es: {
      tagline: "Cuidados a domicilio en la Costa Blanca",
      intro:
        "De Jávea a Torrevieja, la Costa Blanca alberga a decenas de miles de residentes británicos y del norte de Europa. Nuestros coordinadores locales organizan cuidados adaptados a la vida costera.",
      highlights: [
        "Equipo consolidado de Dénia a Torrevieja",
        "Experiencia con aseguradoras británicas y escandinavas",
        "Especialistas en demencia y cuidados de respiro",
        "Cuidados vacacionales para familiares de visita",
      ],
    },
  },
  "costa-almeria": {
    name: "Costa Almería",
    image: "https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&q=80&w=1400",
    towns: ["Almería", "Mojácar", "Roquetas de Mar", "Vera", "Garrucha", "Turre"],
    en: {
      tagline: "Care at home on the Costa Almería",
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
      tagline: "Cuidados a domicilio en la Costa de Almería",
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
  "costa-calida": {
    name: "Costa Cálida",
    image: "https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&q=80&w=1400",
    towns: ["Murcia", "Cartagena", "Mar Menor", "Los Alcázares", "Mazarrón", "Águilas"],
    en: {
      tagline: "Care at home on the Costa Cálida",
      intro:
        "Around the warm waters of the Mar Menor, our Murcia team supports growing expat communities in Los Alcázares, Mazarrón and beyond — with the same standards our Costa del Sol families rely on.",
      highlights: [
        "Growing team across Murcia and the Mar Menor",
        "Support at home after treatment in Murcia's hospitals",
        "Hourly, daily and live-in arrangements",
        "Bilingual coordinators who handle the paperwork",
      ],
    },
    es: {
      tagline: "Cuidados a domicilio en la Costa Cálida",
      intro:
        "En torno a las cálidas aguas del Mar Menor, nuestro equipo de Murcia apoya a comunidades crecientes en Los Alcázares, Mazarrón y más allá — con los mismos estándares que las familias de la Costa del Sol.",
      highlights: [
        "Equipo en crecimiento en Murcia y el Mar Menor",
        "Apoyo en casa tras tratamiento en hospitales de Murcia",
        "Modalidades por horas, diarias e internas",
        "Coordinadores bilingües que gestionan el papeleo",
      ],
    },
  },
};

const pageCopy = {
  en: {
    eyebrow: "Care area",
    townsTitle: "Towns we cover",
    servicesTitle: "Available in this region",
    services: ["Personal care at home", "Private nursing", "Dementia care", "Live-in care", "Post-operative recovery", "Respite & holiday care"],
    cta: "Book a free assessment",
    cta2: "Contact the local team",
    otherTitle: "Other care areas",
    backHome: "All services",
  },
  es: {
    eyebrow: "Zona de cuidados",
    townsTitle: "Municipios que cubrimos",
    servicesTitle: "Disponible en esta región",
    services: ["Cuidado personal en casa", "Enfermería privada", "Cuidado de demencia", "Cuidador interno", "Recuperación postoperatoria", "Respiro y vacaciones"],
    cta: "Solicitar valoración gratuita",
    cta2: "Contactar con el equipo local",
    otherTitle: "Otras zonas",
    backHome: "Todos los servicios",
  },
};

const serviceIcons = [HeartHandshake, Stethoscope, Sun, Home, CheckCircle2, Phone];

export default function RegionPage() {
  const { slug } = useParams();
  const { language } = useLanguage();
  const region = slug ? regionData[slug] : undefined;
  if (!region) return <Navigate to="/" replace />;

  const rc = region[language];
  const c = pageCopy[language];
  const others = REGIONS.filter((r) => r.slug !== slug);

  return (
    <div className="min-h-screen bg-white text-ink">
      <PublicNav />
      <Seo
        title={
          language === "es"
            ? `Cuidados a domicilio en ${region.name} | Angels Nursing Care`
            : `Home care & private nursing in ${region.name} | Angels Nursing Care`
        }
        description={rc.intro.slice(0, 155)}
        path={`/regions/${slug}`}
        image={region.image}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "MedicalBusiness",
          name: `Angels Nursing Care — ${region.name}`,
          url: `https://angelsnursingcare.com/regions/${slug}`,
          areaServed: region.towns.map((t) => ({ "@type": "City", name: t })),
          parentOrganization: { "@id": "https://angelsnursingcare.com/#organisation" },
        }}
      />


      <main id="main">
      {/* HERO */}
      <section className="relative">
        <SmartImage src={region.image} alt={region.name} className="h-[420px] w-full sm:h-[480px]" />
        <div className="absolute inset-0 bg-gradient-to-t from-char/85 via-char/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-white backdrop-blur">
              <MapPin className="h-3.5 w-3.5 text-red" /> {c.eyebrow}
            </p>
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
                {c.cta}
                <ArrowRight className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href="/#contact"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-7 py-3.5 text-base font-semibold text-ink transition-colors hover:border-red-tint hover:text-red-dark"
              >
                {c.cta2}
              </a>
            </div>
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
              <h2 className="text-xl font-bold tracking-tight">{c.servicesTitle}</h2>
              <ul className="mt-5 space-y-3.5">
                {c.services.map((s, i) => {
                  const Icon = serviceIcons[i % serviceIcons.length];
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
      </main>


      <PublicFooter />
    </div>
  );
}
