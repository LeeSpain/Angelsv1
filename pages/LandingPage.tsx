import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Clock3, Home, Stethoscope, Brain, BedDouble, Sun, PhoneCall, Phone } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import { PublicNav, PublicFooter, REGIONS, BRAND } from "../components/public/PublicShell";
import { ServiceSlug } from "../config/services";
import { TabletMock, PhoneMock } from "./AppPage";

/* ------------------------------------------------------------------ */
/* Bilingual page copy — ported from docs/design/website/Main.dc.html  */
/* ------------------------------------------------------------------ */
const copy = {
  en: {
    metaTitle: "Angels Nursing Care | Lifestyle Supported Living in Spain",
    metaDescription:
      "Home help, nursing and live-in care in English and Spanish across Almería, Murcia and Alicante. Every care plan starts with a visit from our lead nurse.",
    heroEyebrow: "Home care on Spain's Costas",
    heroTitle1: "Stay at home in Spain,",
    heroTitleAccent: "safely",
    heroTitle2: "cared for.",
    heroText:
      "Home help, nursing and live-in care in English and Spanish. Every care plan starts with a visit from our lead nurse, and the same small team looks after you from then on.",
    heroCtaPrices: "Get your prices",
    heroCtaCall: "Call",
    heroTrust: ["English and Spanish speaking", "Care plans led by a nurse", "Your prices in two minutes"],
    heroPhotoAlt: "A nurse and an older woman laughing together on a sunny balcony overlooking the Mediterranean",
    heroTalkLabel: "Talk to our team",
    servicesTitle: "Care that fits around your life",
    servicesText: "From an hour's help in the morning to a carer who lives with you, every service is planned around your routine.",
    services: [
      { slug: "home-help" as ServiceSlug, icon: Home, title: "Home help and personal care", text: "Washing, dressing, meals, medication reminders, shopping and company, in visits from one hour." },
      { slug: "nursing" as ServiceSlug, icon: Stethoscope, title: "Private nursing", text: "Nursing care at home from our nurses, planned and reviewed by the lead nurse for your area." },
      { slug: "dementia" as ServiceSlug, icon: Brain, title: "Dementia and Alzheimer's care", text: "Calm, familiar carers and a steady routine, so life at home stays recognisable." },
      { slug: "live-in" as ServiceSlug, icon: BedDouble, title: "Live-in care", text: "A carer who lives with you, day and night, with handovers written down so nothing is missed." },
      { slug: "respite" as ServiceSlug, icon: Sun, title: "Respite and holiday care", text: "Short stays so a family carer can rest, or care while relatives visit from abroad." },
    ],
    welfareCard: { slug: "welfare-calls" as ServiceSlug, icon: PhoneCall, title: "Daily welfare calls", text: "A friendly call at the same time every day. If there's no answer, ICE Alarm's team steps in." },
    readMore: "Read more",
    getPrices: "Get prices",
    findOutMore: "Find out more",
    comingSoonBadge: "Coming soon",
    howTitle: "How it works",
    how: [
      { title: "Talk to us", text: "Call or send the form. We'll talk through what's needed, in English or Spanish, and book a home visit." },
      { title: "Our lead nurse visits", text: "She meets you at home, writes your care plan with you and gives you a clear price before anything starts." },
      { title: "Care begins", text: "You sign online, meet your carers, and your lead nurse reviews the plan as your needs change." },
    ],
    appBadge: "Coming soon",
    appTitle: "Your care, and your family,",
    appTitleAccent: "connected",
    appText: "Every member gets their own dashboard on a home tablet, phone or laptop. Family can follow visits, message the team and join video calls, seeing only what the member chooses to share.",
    appBullets: [
      { lead: "For members:", rest: "a simple tablet with large buttons for your week, your team, video calls and help." },
      { lead: "For family:", rest: "live updates, messages and invoices on your phone, wherever you live." },
      { lead: "Easy to start:", rest: "we set it up at the first visit, with short guides in English and Spanish." },
    ],
    appCta: "See how the app works",
    pricesEyebrow: "Prices",
    pricesTitle: "Get your prices",
    pricesText: "Tell us who needs care and what kind. Your prices open straight away, and we send a copy to your email.",
    pricesBullets: [
      "No obligation. Look at your prices and decide in your own time.",
      "Your details are used only for your care enquiry, never sold or shared.",
      "Your lead nurse confirms the exact price after a visit at home.",
    ],
    pricesCallLine: "Rather talk? Call",
    pricesCardTitle: "Ready in two minutes",
    pricesCardText: "A few quick questions about the care you need, and your prices open straight away — no public price list, no obligation.",
    pricesCardCta: "Get your prices",
    areasTitle: "Where we care",
    areasText: "Each area has its own lead nurse, who knows the local carers, doctors and hospitals.",
    caringNow: "Caring now",
    openingSoonBadge: "Opening soon",
    openingSoonCta: "Tell me when you open",
    welfareBadge: "Coming soon",
    welfareTitle: "A daily call to check all is well",
    welfareText: "For people who live alone and don't need visits yet. We ring at the same time each day and let the family know how it went. If there's no answer after three tries, ICE Alarm's team takes over.",
    welfareBullets: ["A call every day, at a time you choose", "Family see each call in the Angels app", "Needs ICE Alarm membership"],
    welfareCta: "Register your interest",
    teamTitle: "The people who look after you",
    teamText: "You'll know your lead nurse by name, and a small team of carers who get to know your routine.",
    team: [
      { name: "[Lead nurse name]", role: "Lead nurse, Almería" },
      { name: "[Lead nurse name]", role: "Lead nurse, Murcia" },
      { name: "[Lead nurse name]", role: "Lead nurse, Alicante" },
      { name: "Nicki", role: "Care and family support" },
    ],
    quote: "[A real quote from an Angels family, used with their written permission]",
    quoteCaption: "[First name, town]",
    enquireTitle: "Prefer to talk to someone?",
    enquireText: "Call us, or email",
    careersTitle: "Are you a carer or nurse?",
    careersText: "Join a team that gives you time to care. Apply in English or Spanish.",
    careersCta: "See jobs",
    tabletCopy: {
      goodMorning: "Good morning,",
      margaret: "Margaret",
      today: "Wed 26 Nov",
      nextVisit: "Next visit",
      nextVisitDetail: "Maria, at 10:00",
      nextVisitNote: "Shower, breakfast and a walk",
      tiles: ["Video call family", "My week", "Messages", "My care plan"],
      helpNow: "I need help now",
    },
    phoneCopy: {
      phoneTitle: "Mum's care today",
      phoneStatus: "All going well",
      phoneEvents: [
        { time: "10:02", tag: "Visit", title: "Maria arrived", text: "Morning visit started" },
        { time: "10:40", tag: "Done", title: "Tablets taken", text: "Morning medication given" },
        { time: "11:05", tag: "Note", title: "Note from Maria", text: "Good breakfast, we walked to the café." },
        { time: "18:00", tag: "Due", title: "Next visit", text: "Evening visit with Ana" },
      ],
    },
  },
  es: {
    metaTitle: "Angels Nursing Care | Lifestyle Supported Living en España",
    metaDescription:
      "Ayuda en casa, enfermería y cuidador interno en inglés y español en Almería, Murcia y Alicante. Cada plan de cuidados empieza con una visita de nuestra enfermera referente.",
    heroEyebrow: "Cuidados a domicilio en las costas de España",
    heroTitle1: "Quédate en casa en España,",
    heroTitleAccent: "con seguridad",
    heroTitle2: "y buen cuidado.",
    heroText:
      "Ayuda en casa, enfermería y cuidador interno en inglés y español. Cada plan de cuidados empieza con una visita de nuestra enfermera referente, y el mismo equipo reducido te cuida a partir de entonces.",
    heroCtaPrices: "Consigue tus precios",
    heroCtaCall: "Llamar al",
    heroTrust: ["Hablamos inglés y español", "Planes de cuidados liderados por una enfermera", "Tus precios en dos minutos"],
    heroPhotoAlt: "Una enfermera y una mujer mayor riendo juntas en un balcón soleado con vistas al Mediterráneo",
    heroTalkLabel: "Habla con nuestro equipo",
    servicesTitle: "Cuidados que se adaptan a tu vida",
    servicesText: "Desde una hora de ayuda por la mañana hasta un cuidador que vive contigo, cada servicio se planifica según tu rutina.",
    services: [
      { slug: "home-help" as ServiceSlug, icon: Home, title: "Ayuda en casa y cuidado personal", text: "Aseo, vestido, comidas, recordatorios de medicación, compra y compañía, en visitas desde una hora." },
      { slug: "nursing" as ServiceSlug, icon: Stethoscope, title: "Enfermería privada", text: "Cuidados de enfermería en casa, planificados y revisados por la enfermera referente de tu zona." },
      { slug: "dementia" as ServiceSlug, icon: Brain, title: "Cuidado de demencia y Alzheimer", text: "Cuidadores conocidos y tranquilos, y una rutina estable, para que la vida en casa siga siendo familiar." },
      { slug: "live-in" as ServiceSlug, icon: BedDouble, title: "Cuidador interno", text: "Un cuidador que vive contigo, día y noche, con relevos por escrito para que nada se pase por alto." },
      { slug: "respite" as ServiceSlug, icon: Sun, title: "Respiro y cuidados vacacionales", text: "Estancias cortas para que un cuidador familiar descanse, o cuidados mientras los parientes visitan desde el extranjero." },
    ],
    welfareCard: { slug: "welfare-calls" as ServiceSlug, icon: PhoneCall, title: "Llamadas diarias de bienestar", text: "Una llamada cercana a la misma hora cada día. Si no hay respuesta, interviene el equipo de ICE Alarm." },
    readMore: "Más información",
    getPrices: "Ver precios",
    findOutMore: "Saber más",
    comingSoonBadge: "Próximamente",
    howTitle: "Cómo funciona",
    how: [
      { title: "Habla con nosotros", text: "Llama o envía el formulario. Hablaremos de lo que necesitas, en inglés o español, y reservaremos una visita a domicilio." },
      { title: "Nuestra enfermera referente visita", text: "Te visita en casa, escribe tu plan de cuidados contigo y te da un precio claro antes de empezar nada." },
      { title: "Empiezan los cuidados", text: "Firmas online, conoces a tus cuidadores, y tu enfermera referente revisa el plan según cambian tus necesidades." },
    ],
    appBadge: "Próximamente",
    appTitle: "Tus cuidados, y tu familia,",
    appTitleAccent: "conectados",
    appText: "Cada miembro tiene su propio panel en una tablet en casa, el móvil o el portátil. La familia puede seguir las visitas, escribir al equipo y unirse a videollamadas, viendo solo lo que el miembro elija compartir.",
    appBullets: [
      { lead: "Para miembros:", rest: "una tablet sencilla con botones grandes para tu semana, tu equipo, videollamadas y ayuda." },
      { lead: "Para la familia:", rest: "actualizaciones en vivo, mensajes y facturas en tu móvil, estés donde estés." },
      { lead: "Fácil de empezar:", rest: "lo configuramos en la primera visita, con guías breves en inglés y español." },
    ],
    appCta: "Ver cómo funciona la app",
    pricesEyebrow: "Precios",
    pricesTitle: "Consigue tus precios",
    pricesText: "Cuéntanos quién necesita cuidados y de qué tipo. Tus precios se abren al momento, y te enviamos una copia por email.",
    pricesBullets: [
      "Sin compromiso. Mira tus precios y decide con calma.",
      "Tus datos se usan solo para tu consulta de cuidados, nunca se venden ni comparten.",
      "Tu enfermera referente confirma el precio exacto tras una visita a domicilio.",
    ],
    pricesCallLine: "¿Prefieres hablar? Llama al",
    pricesCardTitle: "Listo en dos minutos",
    pricesCardText: "Unas preguntas rápidas sobre los cuidados que necesitas, y tus precios se abren al momento — sin lista pública de precios, sin compromiso.",
    pricesCardCta: "Consigue tus precios",
    areasTitle: "Dónde cuidamos",
    areasText: "Cada zona tiene su propia enfermera referente, que conoce a los cuidadores, médicos y hospitales locales.",
    caringNow: "Cuidando ahora",
    openingSoonBadge: "Próxima apertura",
    openingSoonCta: "Avísame cuando abráis",
    welfareBadge: "Próximamente",
    welfareTitle: "Una llamada diaria para comprobar que todo va bien",
    welfareText: "Para personas que viven solas y todavía no necesitan visitas. Llamamos a la misma hora cada día y avisamos a la familia de cómo fue. Si no hay respuesta tras tres intentos, el equipo de ICE Alarm interviene.",
    welfareBullets: ["Una llamada cada día, a la hora que elijas", "La familia ve cada llamada en la app de Angels", "Necesita membresía de ICE Alarm"],
    welfareCta: "Registrar mi interés",
    teamTitle: "Las personas que te cuidan",
    teamText: "Conocerás a tu enfermera referente por su nombre, y a un equipo reducido de cuidadores que conoce tu rutina.",
    team: [
      { name: "[Nombre de la enfermera referente]", role: "Enfermera referente, Almería" },
      { name: "[Nombre de la enfermera referente]", role: "Enfermera referente, Murcia" },
      { name: "[Nombre de la enfermera referente]", role: "Enfermera referente, Alicante" },
      { name: "Nicki", role: "Cuidados y apoyo familiar" },
    ],
    quote: "[Una cita real de una familia de Angels, usada con su permiso por escrito]",
    quoteCaption: "[Nombre, localidad]",
    enquireTitle: "¿Prefieres hablar con alguien?",
    enquireText: "Llámanos, o escribe a",
    careersTitle: "¿Eres cuidador/a o enfermero/a?",
    careersText: "Únete a un equipo que te da tiempo para cuidar. Solicita en inglés o español.",
    careersCta: "Ver puestos",
    tabletCopy: {
      goodMorning: "Buenos días,",
      margaret: "Margaret",
      today: "Mié 26 nov",
      nextVisit: "Próxima visita",
      nextVisitDetail: "Maria, a las 10:00",
      nextVisitNote: "Ducha, desayuno y un paseo",
      tiles: ["Videollamada familia", "Mi semana", "Mensajes", "Mi plan de cuidados"],
      helpNow: "Necesito ayuda ahora",
    },
    phoneCopy: {
      phoneTitle: "Los cuidados de mamá hoy",
      phoneStatus: "Todo va bien",
      phoneEvents: [
        { time: "10:02", tag: "Visita", title: "Maria ha llegado", text: "Empieza la visita de la mañana" },
        { time: "10:40", tag: "Hecho", title: "Pastillas tomadas", text: "Medicación de la mañana administrada" },
        { time: "11:05", tag: "Nota", title: "Nota de Maria", text: "Buen desayuno, paseamos hasta la cafetería." },
        { time: "18:00", tag: "Pendiente", title: "Próxima visita", text: "Visita de la tarde con Ana" },
      ],
    },
  },
};

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="inline-flex items-center rounded-full bg-red-soft px-4 py-2 text-[11.5px] font-bold uppercase tracking-[0.2em] text-red-dark">
      {children}
    </p>
  );
}

export default function LandingPage() {
  const { language } = useLanguage();
  const c = copy[language];

  useEffect(() => {
    document.title = c.metaTitle;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", c.metaDescription);
  }, [c]);

  return (
    <div className="min-h-screen bg-white text-ink">
      <PublicNav />

      {/* ============ HERO ============ */}
      <section className="bg-white py-14 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:px-8">
          <div className="flex flex-col items-start gap-6">
            <Eyebrow>{c.heroEyebrow}</Eyebrow>
            <h1 className="text-[38px] font-extrabold leading-[1.06] tracking-[-0.03em] sm:text-5xl lg:text-[58px]">
              {c.heroTitle1} <em className="font-display font-medium italic text-red">{c.heroTitleAccent}</em> {c.heroTitle2}
            </h1>
            <p className="max-w-lg text-lg leading-relaxed text-ink-soft">{c.heroText}</p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/get-prices"
                className="group inline-flex min-h-[56px] items-center gap-2.5 rounded-2xl bg-red-dark px-7 text-[17px] font-semibold text-white shadow-red transition-all hover:-translate-y-0.5 hover:bg-red-deep"
              >
                {c.heroCtaPrices}
                <ArrowRight className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1" />
              </Link>
              <a href={BRAND.phone1Href} className="inline-flex min-h-[56px] items-center rounded-2xl border-[1.5px] border-ink-mute px-7 text-[17px] font-semibold text-ink">
                {c.heroCtaCall} {BRAND.phone1}
              </a>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2.5">
              {c.heroTrust.map((item) => (
                <span key={item} className="inline-flex items-center gap-2 text-[15px] font-medium text-ink-soft">
                  <CheckCircle2 className="h-[18px] w-[18px] text-red-dark" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="relative pb-7 pl-7">
            <div aria-hidden="true" className="absolute bottom-0 left-0 -z-10 h-[70%] w-[70%] rounded-[26px] bg-red-soft" />
            <img
              src="/images/hero-home.jpg"
              alt={c.heroPhotoAlt}
              width={928}
              height={1152}
              fetchPriority="high"
              className="relative aspect-[5/4] w-full rounded-[26px] bg-red-tint object-cover object-[50%_38%]"
            />
            <div className="absolute -bottom-2 right-[-8px] flex items-center gap-3.5 rounded-2xl bg-white p-4 shadow-lift">
              <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-red-soft">
                <Phone className="h-[22px] w-[22px] text-red-dark" />
              </span>
              <div className="flex flex-col">
                <span className="text-sm text-ink-mute">{c.heroTalkLabel}</span>
                <a href={BRAND.phone1Href} className="text-lg font-bold">
                  {BRAND.phone1}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ SERVICES ============ */}
      <section id="services" className="scroll-mt-24 bg-page py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.servicesTitle}</h2>
            <p className="mt-3 text-lg leading-relaxed text-ink-soft">{c.servicesText}</p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {c.services.map((s) => (
              <div key={s.slug} className="flex flex-col gap-3.5 rounded-2xl bg-white p-7 shadow-soft">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-soft">
                  <s.icon className="h-6 w-6 text-red-dark" strokeWidth={1.8} />
                </span>
                <h3 className="text-xl font-bold tracking-tight">
                  <Link to={`/services/${s.slug}`} className="text-ink hover:text-red-dark">
                    {s.title}
                  </Link>
                </h3>
                <p className="text-[15px] leading-relaxed text-ink-soft">{s.text}</p>
                <div className="mt-auto flex flex-wrap gap-x-6 gap-y-2 pt-2 text-[15px] font-bold">
                  <Link to={`/services/${s.slug}`} className="text-red-dark">
                    {c.readMore}
                  </Link>
                  <Link to="/get-prices" className="text-ink">
                    {c.getPrices}
                  </Link>
                </div>
              </div>
            ))}

            <div className="flex flex-col gap-3.5 rounded-2xl bg-char p-7">
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-char-2">
                  <c.welfareCard.icon className="h-6 w-6 text-white" strokeWidth={1.8} />
                </span>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-ink">{c.comingSoonBadge}</span>
              </div>
              <h3 className="text-xl font-bold tracking-tight">
                <Link to={`/services/${c.welfareCard.slug}`} className="text-white">
                  {c.welfareCard.title}
                </Link>
              </h3>
              <p className="text-[15px] leading-relaxed text-white/70">{c.welfareCard.text}</p>
              <Link to={`/services/${c.welfareCard.slug}`} className="mt-auto pt-2 text-[15px] font-bold text-white">
                {c.findOutMore}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============ HOW IT WORKS ============ */}
      <section id="how" className="scroll-mt-24 bg-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="max-w-2xl text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.howTitle}</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            {c.how.map((step, i) => (
              <div key={step.title} className="flex flex-col gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red text-lg font-bold text-white">{i + 1}</span>
                <h3 className="text-xl font-bold tracking-tight">{step.title}</h3>
                <p className="text-[15px] leading-relaxed text-ink-soft">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ APP TEASER ============ */}
      <section id="app" className="bg-page py-20 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="flex flex-col items-start gap-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-char px-3.5 py-1.5 text-xs font-bold text-white">
              <Clock3 className="h-3.5 w-3.5" /> {c.appBadge}
            </span>
            <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">
              {c.appTitle} <em className="font-display font-medium italic text-red">{c.appTitleAccent}</em>
            </h2>
            <p className="text-lg leading-relaxed text-ink-soft">{c.appText}</p>
            <ul className="flex flex-col gap-3">
              {c.appBullets.map((b) => (
                <li key={b.lead} className="flex items-start gap-3 text-[15px] leading-relaxed text-ink">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-red-dark" />
                  <span>
                    <strong className="text-ink">{b.lead}</strong> {b.rest}
                  </span>
                </li>
              ))}
            </ul>
            <Link to="/app" className="inline-flex min-h-[56px] items-center rounded-2xl bg-red-dark px-7 text-[17px] font-semibold text-white shadow-red transition-all hover:bg-red-deep">
              {c.appCta}
            </Link>
          </div>
          <div className="flex items-end justify-center gap-0 lg:scale-90">
            <TabletMock c={c.tabletCopy} />
            <div className="-ml-16 -mb-4 hidden sm:block">
              <PhoneMock c={c.phoneCopy} />
            </div>
          </div>
        </div>
      </section>

      {/* ============ GET YOUR PRICES TEASER ============ */}
      <section id="prices" className="scroll-mt-24 bg-warm py-20 lg:py-28">
        <div className="mx-auto grid max-w-7xl items-start gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="flex flex-col gap-5">
            <span className="inline-flex w-fit items-center rounded-full bg-red-soft px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-red-dark">{c.pricesEyebrow}</span>
            <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.pricesTitle}</h2>
            <p className="text-lg leading-relaxed text-ink-soft">{c.pricesText}</p>
            <ul className="flex flex-col gap-3">
              {c.pricesBullets.map((b) => (
                <li key={b} className="flex items-start gap-3 text-[15px] leading-relaxed text-ink">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-red-dark" />
                  {b}
                </li>
              ))}
            </ul>
            <div className="mt-2 border-t border-line pt-5 text-[15px]">
              {c.pricesCallLine}{" "}
              <a href={BRAND.phone1Href} className="font-bold text-red-dark">
                {BRAND.phone1}
              </a>
            </div>
          </div>
          <div className="flex flex-col gap-4 rounded-2xl bg-white p-8 shadow-lift sm:p-10">
            <h3 className="text-2xl font-extrabold tracking-tight">{c.pricesCardTitle}</h3>
            <p className="text-[15px] leading-relaxed text-ink-soft">{c.pricesCardText}</p>
            <Link
              to="/get-prices"
              className="group mt-2 inline-flex min-h-[56px] items-center justify-center gap-2.5 rounded-2xl bg-red-dark px-7 text-[17px] font-semibold text-white shadow-red transition-all hover:-translate-y-0.5 hover:bg-red-deep"
            >
              {c.pricesCardCta}
              <ArrowRight className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* ============ AREAS ============ */}
      <section id="areas" className="scroll-mt-24 bg-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.areasTitle}</h2>
            <p className="mt-3 text-lg leading-relaxed text-ink-soft">{c.areasText}</p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {REGIONS.map((r) =>
              r.status === "live" ? (
                <Link key={r.slug} to={`/regions/${r.slug}`} className="flex flex-col gap-2.5 rounded-2xl bg-page p-6 transition-colors hover:bg-red-soft/40">
                  <span className="inline-flex w-fit items-center rounded-full bg-status-ok-soft px-3 py-1 text-[13px] font-bold text-status-ok">{c.caringNow}</span>
                  <h3 className="text-xl font-bold tracking-tight">{r.name}</h3>
                  <p className="text-[15px] text-ink-soft">{r.towns}</p>
                </Link>
              ) : (
                <div key={r.slug} className="flex flex-col gap-2.5 rounded-2xl border-[1.5px] border-dashed border-ink-mute bg-white p-6">
                  <span className="inline-flex w-fit items-center rounded-full bg-status-due-soft px-3 py-1 text-[13px] font-bold text-status-due">{c.openingSoonBadge}</span>
                  <h3 className="text-xl font-bold tracking-tight">{r.name}</h3>
                  <Link to="/get-prices" className="text-[15px] font-semibold text-red-dark">
                    {c.openingSoonCta}
                  </Link>
                </div>
              )
            )}
          </div>
        </div>
      </section>

      {/* ============ WELFARE CALLS BANNER ============ */}
      <section className="bg-white pb-20 lg:pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-9 rounded-[26px] bg-char p-8 sm:grid-cols-2 lg:p-12">
            <div className="flex flex-col items-start gap-4">
              <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-ink">{c.welfareBadge}</span>
              <h2 className="text-2xl font-extrabold tracking-[-0.02em] text-white sm:text-3xl">{c.welfareTitle}</h2>
              <p className="text-[15px] leading-relaxed text-white/70">{c.welfareText}</p>
            </div>
            <div className="flex flex-col items-start gap-3.5">
              <ul className="flex flex-col gap-2.5">
                {c.welfareBullets.map((b) => (
                  <li key={b} className="flex items-center gap-2.5 text-[15px] text-white">
                    <CheckCircle2 className="h-[18px] w-[18px] flex-none text-red" />
                    {b}
                  </li>
                ))}
              </ul>
              <Link to="/get-prices" className="mt-1 inline-flex min-h-[52px] items-center rounded-2xl bg-red-dark px-6 text-[15px] font-semibold text-white">
                {c.welfareCta}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ============ TEAM ============ */}
      <section className="bg-page py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.teamTitle}</h2>
            <p className="mt-3 text-lg leading-relaxed text-ink-soft">{c.teamText}</p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {c.team.map((m) => (
              <div key={m.role} className="flex flex-col gap-3">
                <div role="img" aria-label="Photo placeholder" className="flex aspect-square items-center justify-center rounded-3xl bg-red-tint p-5 text-center text-[13px] font-semibold text-red-deep">
                  [{language === "en" ? "Photo" : "Foto"}]
                </div>
                <span className="text-lg font-bold">{m.name}</span>
                <span className="-mt-2 text-[15px] text-ink-soft">{m.role}</span>
              </div>
            ))}
          </div>
          <figure className="mt-10 flex flex-col gap-3 rounded-2xl border-[1.5px] border-dashed border-ink-mute bg-white p-8">
            <blockquote className="font-display text-2xl italic leading-snug text-ink">{c.quote}</blockquote>
            <figcaption className="text-[15px] font-semibold text-ink-mute">{c.quoteCaption}</figcaption>
          </figure>
        </div>
      </section>

      {/* ============ ENQUIRE ============ */}
      <section id="contact" className="scroll-mt-24 bg-white py-14">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-1.5">
            <h2 className="text-2xl font-extrabold tracking-[-0.02em]">{c.enquireTitle}</h2>
            <p className="text-[17px] leading-relaxed text-ink-soft">
              {c.enquireText}{" "}
              <a href={BRAND.emailHref} className="font-bold text-red-dark">
                {BRAND.email}
              </a>
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={BRAND.phone1Href} className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl border-[1.5px] border-ink-mute px-6 text-[17px] font-bold text-ink">
              <Phone className="h-4 w-4" /> {BRAND.phone1}
            </a>
            <a href={BRAND.phone2Href} className="inline-flex min-h-[52px] items-center gap-2 rounded-2xl border-[1.5px] border-ink-mute px-6 text-[17px] font-bold text-ink">
              <Phone className="h-4 w-4" /> {BRAND.phone2}
            </a>
          </div>
        </div>
      </section>

      {/* ============ CAREERS TEASER ============ */}
      <section id="careers" className="scroll-mt-24 bg-red-soft py-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-1.5">
            <h2 className="text-xl font-bold tracking-tight">{c.careersTitle}</h2>
            <p className="text-[15px] leading-relaxed text-ink">{c.careersText}</p>
          </div>
          <Link to="/careers" className="inline-flex min-h-[48px] items-center rounded-2xl border-[1.5px] border-ink-mute bg-white px-6 text-[15px] font-semibold text-ink">
            {c.careersCta}
          </Link>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
