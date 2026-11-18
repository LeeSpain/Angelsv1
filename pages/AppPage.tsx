import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Clock3, PlayCircle } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import { PublicNav, PublicFooter } from "../components/public/PublicShell";

const copy = {
  en: {
    eyebrow: "Coming soon",
    title1: "Your care, and your family,",
    titleAccent: "connected",
    titleEnd: ".",
    intro: "Every Angels member gets their own dashboard on a home tablet, phone or laptop. Family can follow along from wherever they live, seeing only what you choose to share.",
    ctaPrices: "Get your prices",
    ctaGuides: "Watch the guides",
    goodMorning: "Good morning,",
    margaret: "Margaret",
    today: "Wed 26 Nov",
    nextVisit: "Next visit",
    nextVisitDetail: "Maria, at 10:00",
    nextVisitNote: "Shower, breakfast and a walk",
    tiles: ["Video call family", "My week", "Messages", "My care plan"],
    helpNow: "I need help now",
    membersEyebrow: "For members",
    membersTitle: "Your own dashboard, made simple",
    membersText: "On the home tablet it's a few large buttons. On a phone or laptop it shows a little more. Either way, it's yours.",
    membersListTitle: "What you can do",
    membersList: [
      "See who's coming today, and your week ahead",
      "Meet your team, with photos and names",
      "Read and agree your care plan",
      "Video call family, at the press of a button",
      "Tell your lead nurse privately how your care was today",
      "Choose who in your family sees what",
      "Press “I need help now” to ring the office",
    ],
    familyEyebrow: "For family",
    familyTitle: "Stay close, wherever you live",
    familyText: "Whether you're down the road or in another country, you can see how things are going, with your relative's agreement.",
    familyListTitle: "What family can do",
    familyList: [
      "Follow visits as they happen: arrived, finished, tablets taken",
      "Read the carers' notes, exactly as they wrote them",
      "Message the lead nurse and office in one conversation",
      "Join video calls, including care reviews",
      "See invoices and sign documents online",
      "Choose which notifications you get, from urgent only to a daily summary",
    ],
    phoneTitle: "Mum's care today",
    phoneStatus: "All going well",
    phoneEvents: [
      { time: "10:02", tag: "Visit", title: "Maria arrived", text: "Morning visit started" },
      { time: "10:40", tag: "Done", title: "Tablets taken", text: "Morning medication given" },
      { time: "11:05", tag: "Note", title: "Note from Maria", text: "Good breakfast, we walked to the café." },
      { time: "18:00", tag: "Due", title: "Next visit", text: "Evening visit with Ana" },
    ],
    sharingTitle: "You decide who sees what",
    sharingText: "The member chooses what each relative can see, and can change it at any time. One relative is named as the lead family contact.",
    sharingCards: [
      { title: "Everything", text: "Visits, notes, medication and how you are. For the relative who helps most." },
      { title: "Wellbeing only", text: "How you are each day, without the details. For family further away." },
      { title: "Billing only", text: "Invoices and payments. For whoever pays." },
    ],
    guidesTitle: "Getting started, step by step",
    guidesText: "Short guides in English and Spanish. Your lead nurse also sets everything up with you at the first visit.",
    guides: [
      { title: "Your home tablet", text: "What each button does, and how to ask for help." },
      { title: "Inviting your family", text: "Adding relatives and choosing what each one sees." },
      { title: "Making a video call", text: "Calling family, and joining a care review." },
      { title: "The family app", text: "Following visits, messages and notifications." },
    ],
    guideLength: "[guide length]",
    faqTitle: "Common questions",
    faqText: "Something else? Call",
    faq: [
      { q: "Do I need to be good with technology?", a: "No. The home tablet has a few large buttons, and we set it up for you at the first visit. Your family can help from their own phones." },
      { q: "Do I have to use it?", a: "No. Your care is the same with or without the app. It's there to make things easier." },
      { q: "Who can see my information?", a: "Only the people you choose. You decide for each relative whether they see everything, only how you are, or only invoices, and you can change it at any time." },
      { q: "Is it private?", a: "Your information is kept in Europe, and every time a record is opened it's logged. Emails never contain health details; they link into the app." },
      { q: "Are video calls recorded?", a: "No. Calls are not recorded, and only people you have approved can call the home tablet." },
      { q: "What does it cost?", a: "[To confirm: included with your care]" },
    ],
    alreadyTitle: "Already with Angels?",
    alreadyText: "Log in to your dashboard, or ask the office to invite you.",
    login: "Log in",
    newToAngels: "New to Angels? Get prices",
  },
  es: {
    eyebrow: "Próximamente",
    title1: "Tus cuidados, y tu familia,",
    titleAccent: "conectados",
    titleEnd: ".",
    intro: "Cada miembro de Angels tiene su propio panel en una tablet en casa, el móvil o el portátil. La familia puede seguir todo desde donde viva, viendo solo lo que tú elijas compartir.",
    ctaPrices: "Consigue tus precios",
    ctaGuides: "Ver las guías",
    goodMorning: "Buenos días,",
    margaret: "Margaret",
    today: "Mié 26 nov",
    nextVisit: "Próxima visita",
    nextVisitDetail: "Maria, a las 10:00",
    nextVisitNote: "Ducha, desayuno y un paseo",
    tiles: ["Videollamada familia", "Mi semana", "Mensajes", "Mi plan de cuidados"],
    helpNow: "Necesito ayuda ahora",
    membersEyebrow: "Para miembros",
    membersTitle: "Tu propio panel, simple",
    membersText: "En la tablet de casa son unos pocos botones grandes. En el móvil o el portátil muestra un poco más. En cualquier caso, es tuyo.",
    membersListTitle: "Qué puedes hacer",
    membersList: [
      "Ver quién viene hoy, y tu semana",
      "Conocer a tu equipo, con fotos y nombres",
      "Leer y aceptar tu plan de cuidados",
      "Videollamar a la familia, con solo pulsar un botón",
      "Contar en privado a tu enfermera referente cómo fue tu cuidado hoy",
      "Elegir quién de tu familia ve qué",
      "Pulsar “necesito ayuda ahora” para llamar a la oficina",
    ],
    familyEyebrow: "Para la familia",
    familyTitle: "Cerca, estés donde estés",
    familyText: "Tanto si vives cerca como en otro país, puedes ver cómo van las cosas, con el acuerdo de tu familiar.",
    familyListTitle: "Qué puede hacer la familia",
    familyList: [
      "Seguir las visitas en directo: llegada, final, pastillas tomadas",
      "Leer las notas de los cuidadores, tal como las escribieron",
      "Escribir a la enfermera referente y a la oficina en una sola conversación",
      "Unirse a videollamadas, incluidas las revisiones de cuidados",
      "Ver facturas y firmar documentos online",
      "Elegir qué notificaciones recibes, desde solo urgentes hasta un resumen diario",
    ],
    phoneTitle: "Los cuidados de mamá hoy",
    phoneStatus: "Todo va bien",
    phoneEvents: [
      { time: "10:02", tag: "Visita", title: "Maria ha llegado", text: "Empieza la visita de la mañana" },
      { time: "10:40", tag: "Hecho", title: "Pastillas tomadas", text: "Medicación de la mañana administrada" },
      { time: "11:05", tag: "Nota", title: "Nota de Maria", text: "Buen desayuno, paseamos hasta la cafetería." },
      { time: "18:00", tag: "Pendiente", title: "Próxima visita", text: "Visita de la tarde con Ana" },
    ],
    sharingTitle: "Tú decides quién ve qué",
    sharingText: "El miembro elige qué puede ver cada familiar, y puede cambiarlo en cualquier momento. Un familiar se designa como contacto principal.",
    sharingCards: [
      { title: "Todo", text: "Visitas, notas, medicación y cómo estás. Para el familiar que más ayuda." },
      { title: "Solo bienestar", text: "Cómo estás cada día, sin los detalles. Para familia más lejana." },
      { title: "Solo facturación", text: "Facturas y pagos. Para quien paga." },
    ],
    guidesTitle: "Primeros pasos",
    guidesText: "Guías breves en inglés y español. Tu enfermera referente también lo configura todo contigo en la primera visita.",
    guides: [
      { title: "Tu tablet en casa", text: "Qué hace cada botón, y cómo pedir ayuda." },
      { title: "Invitar a tu familia", text: "Añadir familiares y elegir qué ve cada uno." },
      { title: "Hacer una videollamada", text: "Llamar a la familia, y unirte a una revisión de cuidados." },
      { title: "La app familiar", text: "Seguir visitas, mensajes y notificaciones." },
    ],
    guideLength: "[duración de la guía]",
    faqTitle: "Preguntas frecuentes",
    faqText: "¿Algo más? Llama al",
    faq: [
      { q: "¿Necesito saber de tecnología?", a: "No. La tablet de casa tiene unos pocos botones grandes, y la configuramos en la primera visita. Tu familia puede ayudar desde sus propios móviles." },
      { q: "¿Tengo que usarla?", a: "No. Tus cuidados son los mismos con o sin la app. Está ahí para hacer las cosas más fáciles." },
      { q: "¿Quién puede ver mi información?", a: "Solo las personas que elijas. Decides para cada familiar si ve todo, solo cómo estás, o solo las facturas, y puedes cambiarlo en cualquier momento." },
      { q: "¿Es privado?", a: "Tu información se guarda en Europa, y cada vez que se abre un registro queda constancia. Los emails nunca incluyen datos de salud; enlazan a la app." },
      { q: "¿Se graban las videollamadas?", a: "No. Las llamadas no se graban, y solo pueden llamar a la tablet de casa las personas que hayas aprobado." },
      { q: "¿Cuánto cuesta?", a: "[A confirmar: incluido con tus cuidados]" },
    ],
    alreadyTitle: "¿Ya eres de Angels?",
    alreadyText: "Accede a tu panel, o pide a la oficina que te invite.",
    login: "Acceder",
    newToAngels: "¿Nuevo en Angels? Consigue tus precios",
  },
};

export interface TabletMockCopy {
  goodMorning: string;
  margaret: string;
  today: string;
  nextVisit: string;
  nextVisitDetail: string;
  nextVisitNote: string;
  tiles: string[];
  helpNow: string;
}

export function TabletMock({ c }: { c: TabletMockCopy }) {
  return (
    <div className="mx-auto w-full max-w-[560px] rounded-[30px] bg-char p-4 shadow-lift">
      <div className="flex flex-col gap-4 rounded-2xl bg-warm p-5">
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold tracking-[-0.02em]">
            {c.goodMorning} <em className="font-display font-medium italic text-red">{c.margaret}</em>
          </span>
          <span className="text-sm font-semibold text-ink-mute">{c.today}</span>
        </div>
        <div className="flex items-center gap-3.5 rounded-2xl bg-white p-4">
          <span className="h-[52px] w-[52px] flex-none rounded-full bg-red-tint" />
          <div className="flex flex-col gap-0.5">
            <span className="text-sm text-ink-mute">{c.nextVisit}</span>
            <span className="text-lg font-bold">{c.nextVisitDetail}</span>
            <span className="text-sm text-ink-soft">{c.nextVisitNote}</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {c.tiles.map((t) => (
            <div key={t} className="flex min-h-16 items-center justify-center rounded-2xl border-[1.5px] border-line bg-white px-2 text-center text-[17px] font-bold">
              {t}
            </div>
          ))}
        </div>
        <div className="flex min-h-16 items-center justify-center rounded-2xl bg-red-dark px-2 text-center text-[17px] font-bold text-white">
          {c.helpNow}
        </div>
      </div>
    </div>
  );
}

export interface PhoneMockCopy {
  phoneTitle: string;
  phoneStatus: string;
  phoneEvents: { time: string; tag: string; title: string; text: string }[];
}

export function PhoneMock({ c }: { c: PhoneMockCopy }) {
  const tagColor: Record<string, string> = {
    Visit: "bg-status-ok-soft text-status-ok",
    Visita: "bg-status-ok-soft text-status-ok",
    Done: "bg-status-ok-soft text-status-ok",
    Hecho: "bg-status-ok-soft text-status-ok",
    Note: "bg-status-info-soft text-status-info",
    Nota: "bg-status-info-soft text-status-info",
    Due: "bg-status-due-soft text-status-due",
    Pendiente: "bg-status-due-soft text-status-due",
  };
  return (
    <div className="mx-auto w-[280px] flex-none rounded-[34px] bg-char p-3 shadow-lift">
      <div className="flex flex-col gap-2.5 rounded-3xl bg-page px-3.5 py-4">
        <span className="text-[13px] font-semibold text-ink-mute">{c.phoneTitle}</span>
        <span className="text-xl font-bold tracking-[-0.02em]">{c.phoneStatus}</span>
        {c.phoneEvents.map((ev) => (
          <div key={ev.time} className="flex flex-col gap-1 rounded-2xl bg-white p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] text-ink-mute">{ev.time}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${tagColor[ev.tag] || "bg-page text-ink-soft"}`}>{ev.tag}</span>
            </div>
            <span className="text-[15px] font-bold">{ev.title}</span>
            <span className="text-[13px] leading-snug text-ink-soft">{ev.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AppPage() {
  const { language } = useLanguage();
  const c = copy[language];

  return (
    <div className="min-h-screen bg-white text-ink">
      <PublicNav />

      {/* HERO */}
      <section className="bg-warm py-14 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="flex flex-col items-start gap-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-char px-3.5 py-1.5 text-xs font-bold text-white">
              <Clock3 className="h-3.5 w-3.5" /> {c.eyebrow}
            </span>
            <h1 className="text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] sm:text-5xl">
              {c.title1} <em className="font-display font-medium italic text-red">{c.titleAccent}</em>
              {c.titleEnd}
            </h1>
            <p className="max-w-lg text-lg leading-relaxed text-ink-soft">{c.intro}</p>
            <div className="flex flex-wrap gap-3">
              <Link to="/get-prices" className="inline-flex min-h-[56px] items-center rounded-2xl bg-red-dark px-7 text-[17px] font-semibold text-white shadow-red transition-all hover:-translate-y-0.5 hover:bg-red-deep">
                {c.ctaPrices}
              </Link>
              <a href="#guides" className="inline-flex min-h-[56px] items-center rounded-2xl border-[1.5px] border-ink-mute px-7 text-[17px] font-semibold text-ink">
                {c.ctaGuides}
              </a>
            </div>
          </div>
          <TabletMock c={c} />
        </div>
      </section>

      {/* FOR MEMBERS */}
      <section className="bg-white py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="flex flex-col gap-5">
            <span className="inline-flex w-fit items-center rounded-full bg-red-soft px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-red-dark">{c.membersEyebrow}</span>
            <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.membersTitle}</h2>
            <p className="text-lg leading-relaxed text-ink-soft">{c.membersText}</p>
            <h3 className="text-xl font-bold tracking-tight">{c.membersListTitle}</h3>
            <ul className="flex flex-col gap-3">
              {c.membersList.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[15px] leading-relaxed text-ink">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-red-dark" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <TabletMock c={c} />
        </div>
      </section>

      {/* FOR FAMILY */}
      <section className="bg-page py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <PhoneMock c={c} />
          <div className="flex flex-col gap-5">
            <span className="inline-flex w-fit items-center rounded-full bg-red-soft px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-red-dark">{c.familyEyebrow}</span>
            <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.familyTitle}</h2>
            <p className="text-lg leading-relaxed text-ink-soft">{c.familyText}</p>
            <h3 className="text-xl font-bold tracking-tight">{c.familyListTitle}</h3>
            <ul className="flex flex-col gap-3">
              {c.familyList.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[15px] leading-relaxed text-ink">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-red-dark" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* SHARING */}
      <section className="bg-white py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:px-8">
          <div className="flex max-w-2xl flex-col gap-3">
            <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.sharingTitle}</h2>
            <p className="text-lg leading-relaxed text-ink-soft">{c.sharingText}</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {c.sharingCards.map((card) => (
              <div key={card.title} className="flex flex-col gap-2 rounded-2xl border border-line p-6">
                <span className="text-lg font-bold">{card.title}</span>
                <span className="text-[15px] leading-relaxed text-ink-soft">{card.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GUIDES */}
      <section id="guides" className="scroll-mt-24 bg-warm py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:px-8">
          <div className="flex max-w-2xl flex-col gap-3">
            <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.guidesTitle}</h2>
            <p className="text-lg leading-relaxed text-ink-soft">{c.guidesText}</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {c.guides.map((g, i) => (
              <div key={g.title} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white">
                <div className="flex aspect-video items-center justify-center bg-red-tint">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white">
                    <PlayCircle className="h-6 w-6 text-red-dark" />
                  </span>
                </div>
                <div className="flex flex-col gap-1.5 p-5">
                  <span className="text-[13px] font-semibold text-ink-mute">
                    {language === "en" ? `Guide ${i + 1}` : `Guía ${i + 1}`} · {c.guideLength}
                  </span>
                  <span className="text-lg font-bold">{g.title}</span>
                  <span className="text-[15px] leading-relaxed text-ink-soft">{g.text}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1.3fr] lg:px-8">
          <div className="flex flex-col gap-3.5">
            <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.faqTitle}</h2>
            <p className="text-lg leading-relaxed text-ink-soft">
              {c.faqText}{" "}
              <a href="tel:+34711080462" className="font-bold text-red-dark">
                +34 711 080 462
              </a>
              .
            </p>
          </div>
          <div className="flex flex-col">
            {c.faq.map((item, i) => (
              <details key={item.q} className="border-b border-line py-1" open={i === 0}>
                <summary className="cursor-pointer list-outside py-4 text-lg font-semibold text-ink">{item.q}</summary>
                <p className="pb-5 text-[15px] leading-relaxed text-ink-soft">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-white pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-[26px] bg-char p-8 lg:p-11">
            <div className="flex max-w-xl flex-col gap-2">
              <h2 className="text-2xl font-extrabold tracking-[-0.02em] text-white sm:text-3xl">{c.alreadyTitle}</h2>
              <p className="text-[17px] leading-relaxed text-white/70">{c.alreadyText}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/auth" className="inline-flex min-h-[56px] items-center rounded-2xl bg-red-dark px-7 text-[17px] font-semibold text-white shadow-red transition-all hover:bg-red-deep">
                {c.login}
              </Link>
              <Link to="/get-prices" className="inline-flex min-h-[56px] items-center rounded-2xl border-[1.5px] border-white/40 px-7 text-[17px] font-semibold text-white">
                {c.newToAngels}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
