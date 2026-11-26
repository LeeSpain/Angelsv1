import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Users, Clock3, Languages, Home, HeartHandshake, Moon, Stethoscope, Check } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import { PublicNav, PublicFooter } from "../components/public/PublicShell";
import { OPEN_ROLES, RoleId } from "../config/recruitment";

const copy = {
  en: {
    eyebrow: "Careers at Angels",
    title1: "Care work, with a nurse",
    titleAccent: "behind you.",
    intro: "We are growing in Almería, Murcia and Alicante. If you are a carer or a nurse and want steady work close to home, with a team that answers the phone, we would like to hear from you.",
    seeRoles: "See open roles",
    sendDetails: "Send your details",
    rolesTitle: "Open roles",
    rolesIn: "Choose your area",
    apply: "Apply",
    heroChip: "A lead nurse in every area",
    phoneNext: "Next visit",
    phoneClock: "Clock in",
    phoneNote: "Clock in and out on your phone",
    phoneLeft: "Day or night",
    phoneLead: "Your lead nurse",
    phoneCall: "Call",
    notSeeTitle: "Do not see your role, or your area?",
    notSeeCta: "Tell us about you",
    comingSoonNote: "Costa del Sol is opening soon. Apply there now and we will contact you when it does.",
    workTitle: "What it is like to work with us",
    work: [
      { icon: MapPin, title: "Your own area", text: "You work near where you live, for people in your own area. Your lead nurse knows the area and the people." },
      { icon: Users, title: "A nurse behind you", text: "Every region is run by a lead nurse who plans the work, does the assessments and answers your calls." },
      { icon: Clock3, title: "Your time is recorded properly", text: "You clock in and out on your phone, so what you worked is what you are paid for." },
      { icon: Languages, title: "English and Spanish", text: "Work in the language you are most comfortable in." },
    ],
    afterTitle: "What happens after you apply",
    afterText: "You are never left waiting without a reply. Every application is read by a person, and you always know the next step.",
    afterTime: "[Time the lead nurse will call you: to confirm]",
    steps: [
      { title: "You apply", text: "Five minutes, on your phone if you like. Pick your area and the role.", who: "You" },
      { title: "We reply straight away", text: "A confirmation in your language, with what happens next. Your application goes to your area's lead nurse, who reads it themselves.", who: "Angels, then the lead nurse" },
      { title: "The lead nurse calls you", text: "A conversation about you and the work, not a test. They decide who we meet.", who: "Your area's lead nurse" },
      { title: "You meet the team", text: "You meet the lead nurse, and the people you would work with.", who: "Lead nurse" },
      { title: "We make an offer", text: "The lead nurse chooses. Tracy in the office then looks after everything to get you started.", who: "Lead nurse and Tracy" },
      { title: "You join, on your phone", text: "Details, documents, contract and signature, with a code sent to your phone. Nothing on paper.", who: "Tracy" },
      { title: "Your first shift", text: "You are on the rota only when every step is done, so you start properly prepared.", who: "Lead nurse" },
    ],
    readyTitle: "Ready? It takes five minutes.",
    applyNow: "Apply now",
    already: "Already applied? See where it is",
  },
  es: {
    eyebrow: "Empleo en Angels",
    title1: "Trabajo de cuidados, con una enfermera",
    titleAccent: "detrás de ti.",
    intro: "Estamos creciendo en Almería, Murcia y Alicante. Si eres cuidador/a o enfermero/a y quieres trabajo estable cerca de casa, con un equipo que responde al teléfono, nos gustaría conocerte.",
    seeRoles: "Ver puestos abiertos",
    sendDetails: "Envía tus datos",
    rolesTitle: "Puestos abiertos",
    rolesIn: "Elige tu zona",
    apply: "Solicitar",
    heroChip: "Una enfermera referente en cada zona",
    phoneNext: "Próxima visita",
    phoneClock: "Fichar entrada",
    phoneNote: "Ficha entrada y salida desde el móvil",
    phoneLeft: "De día o de noche",
    phoneLead: "Tu enfermera referente",
    phoneCall: "Llamar",
    notSeeTitle: "¿No ves tu puesto, o tu zona?",
    notSeeCta: "Cuéntanos sobre ti",
    comingSoonNote: "La Costa del Sol abre pronto. Solicita ahora y te contactaremos cuando abra.",
    workTitle: "Cómo es trabajar con nosotros",
    work: [
      { icon: MapPin, title: "Tu propia zona", text: "Trabajas cerca de donde vives, para personas de tu zona. Tu enfermera referente conoce la zona y a la gente." },
      { icon: Users, title: "Una enfermera detrás de ti", text: "Cada región la lleva una enfermera referente que planifica el trabajo, hace las valoraciones y responde tus llamadas." },
      { icon: Clock3, title: "Tu tiempo se registra bien", text: "Fichas entrada y salida desde el móvil, así lo que trabajas es lo que cobras." },
      { icon: Languages, title: "Inglés y español", text: "Trabaja en el idioma con el que te sientas más cómodo/a." },
    ],
    afterTitle: "Qué pasa después de solicitar",
    afterText: "Nunca te quedas esperando sin respuesta. Cada solicitud la lee una persona, y siempre sabes el siguiente paso.",
    afterTime: "[Hora en que te llamará la enfermera referente: a confirmar]",
    steps: [
      { title: "Solicitas", text: "Cinco minutos, desde el móvil si quieres. Elige tu zona y el puesto.", who: "Tú" },
      { title: "Respondemos enseguida", text: "Una confirmación en tu idioma, con los siguientes pasos. Tu solicitud llega a la enfermera referente de tu zona, que la lee personalmente.", who: "Angels, después la enfermera referente" },
      { title: "La enfermera referente te llama", text: "Una conversación sobre ti y el trabajo, no un examen. Ella decide a quién conocer.", who: "Enfermera referente de tu zona" },
      { title: "Conoces al equipo", text: "Conoces a la enfermera referente y a las personas con las que trabajarías.", who: "Enfermera referente" },
      { title: "Hacemos una oferta", text: "La enfermera referente elige. Tracy, en la oficina, se encarga de todo para que empieces.", who: "Enfermera referente y Tracy" },
      { title: "Te incorporas, desde el móvil", text: "Datos, documentos, contrato y firma, con un código por SMS. Nada en papel.", who: "Tracy" },
      { title: "Tu primer turno", text: "Entras en el cuadrante solo cuando todos los pasos están completos, para empezar bien preparado/a.", who: "Enfermera referente" },
    ],
    readyTitle: "¿Listo? Son cinco minutos.",
    applyNow: "Solicitar ahora",
    already: "¿Ya te postulaste? Mira cómo va",
  },
};

const ROLE_ICON: Record<RoleId, React.ComponentType<{ className?: string }>> = {
  "live-in-carer": Home,
  "home-carer": HeartHandshake,
  "night-carer": Moon,
  "registered-nurse": Stethoscope,
};

const AREAS = ["Almería", "Murcia", "Alicante"];

/** A phone showing a carer's next visit: the "clock in on your phone" promise, drawn instead of described. */
function CarerPhone({ c }: { c: (typeof copy)["en"] }) {
  return (
    <div className="relative mx-auto w-[270px] flex-none rounded-[38px] bg-white/10 p-2.5 ring-1 ring-white/20">
      <div className="flex flex-col gap-4 rounded-[30px] bg-white px-4 pb-5 pt-6 text-ink">
        <div className="mx-auto h-1.5 w-16 rounded-full bg-line" />
        <div className="flex flex-col gap-1.5 rounded-2xl bg-char p-4 text-white">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/60">{c.phoneNext}</span>
          <span className="text-2xl font-extrabold tracking-[-0.03em]">09:00 – 10:00</span>
          <span className="mb-2 text-[13px] text-white/70">Arboleas</span>
          <span className="flex min-h-[48px] items-center justify-center rounded-xl bg-red-dark text-[15px] font-bold">{c.phoneClock}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-red-soft text-red-deep"><Stethoscope className="h-5 w-5" /></span>
          <span className="flex min-w-0 flex-1 flex-col"><span className="text-[11px] font-semibold text-ink-mute">{c.phoneLeft}</span><span className="text-[14px] font-bold">{c.phoneLead}</span></span>
          <span className="flex min-h-[40px] items-center rounded-xl bg-red-soft px-3 text-[13px] font-bold text-red-deep">{c.phoneCall}</span>
        </div>
      </div>
    </div>
  );
}

export default function Careers() {
  const { language } = useLanguage();
  const c = copy[language];
  const [area, setArea] = useState(AREAS[0]);

  return (
    <div className="min-h-screen bg-white text-ink">
      <PublicNav />

      {/* HERO: words on the left, a photograph on the right */}
      <section className="overflow-hidden bg-warm">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:px-8 lg:py-20">
          <div className="flex flex-col items-start gap-6">
            <span className="inline-flex items-center rounded-full bg-red-soft px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-red-dark">{c.eyebrow}</span>
            <h1 className="text-5xl font-extrabold leading-[0.98] tracking-[-0.03em] sm:text-6xl xl:text-7xl">
              {c.title1} <em className="font-display font-medium italic text-red">{c.titleAccent}</em>
            </h1>
            <p className="max-w-xl text-xl leading-relaxed text-ink-soft">{c.intro}</p>
            <div className="flex flex-wrap gap-3">
              <a href="#roles" className="inline-flex min-h-[56px] items-center rounded-2xl bg-red-dark px-7 text-[17px] font-semibold text-white shadow-red transition-all hover:-translate-y-0.5 hover:bg-red-deep">
                {c.seeRoles}
              </a>
              <Link to="/careers/apply" className="inline-flex min-h-[56px] items-center rounded-2xl border-[1.5px] border-ink-mute px-7 text-[17px] font-semibold text-ink">
                {c.sendDetails}
              </Link>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <img
              src="/images/careers-hero.jpg"
              onError={(e) => { const el = e.currentTarget; if (!el.src.endsWith("/images/hero-home.jpg")) el.src = "/images/hero-home.jpg"; }}
              alt=""
              className="aspect-[4/5] w-full rounded-[32px] object-cover object-[50%_35%] shadow-lift"
              width={928}
              height={1152}
              loading="eager"
            />
            <span className="absolute -bottom-4 left-4 flex items-center gap-2.5 rounded-2xl bg-white px-4 py-3 text-[15px] font-bold shadow-lift sm:left-[-1.5rem]">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-status-ok-soft text-status-ok"><Check className="h-4 w-4" /></span>
              {c.heroChip}
            </span>
          </div>
        </div>
      </section>

      {/* ROLES: choose an area once, then every role is one row with one button */}
      <section id="roles" className="scroll-mt-24 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.rolesTitle}</h2>
            <div>
              <span id="area-label" className="mb-2 block text-sm font-semibold text-ink-mute">{c.rolesIn}</span>
              <div role="radiogroup" aria-labelledby="area-label" className="inline-flex rounded-2xl bg-page p-1.5">
                {AREAS.map((a) => (
                  <button
                    key={a}
                    type="button"
                    role="radio"
                    aria-checked={area === a}
                    onClick={() => setArea(a)}
                    className={`min-h-[46px] rounded-xl px-4 text-[15px] font-bold transition-colors sm:px-5 ${area === a ? "bg-white text-red-dark shadow-soft" : "text-ink-soft hover:text-ink"}`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <ul className="mt-8">
            {OPEN_ROLES.map((role) => {
              const Icon = ROLE_ICON[role.id];
              return (
                <li key={role.id} className="grid grid-cols-[56px_1fr] items-center gap-x-5 gap-y-4 border-t border-line py-7 sm:grid-cols-[56px_1fr_auto]">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-soft text-red-dark"><Icon className="h-7 w-7" /></span>
                  <span className="flex flex-col gap-1.5">
                    <span className="text-2xl font-extrabold tracking-[-0.02em]">{role[language].title}</span>
                    <span className="max-w-xl text-[16px] leading-relaxed text-ink-soft">{role[language].text}</span>
                    {role.pay && <span className="text-[15px] font-bold text-ink">{role.pay[language]}</span>}
                  </span>
                  <Link
                    to="/careers/apply"
                    state={{ role: role.id, area }}
                    className="col-span-2 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-red-dark px-6 text-[15px] font-bold text-white shadow-red transition-all hover:-translate-y-0.5 hover:bg-red-deep sm:col-span-1"
                    aria-label={`${c.apply}: ${role[language].title}, ${area}`}
                  >
                    {c.apply} · {area} <ArrowRight className="h-4 w-4" />
                  </Link>
                </li>
              );
            })}
            <li className="border-t border-line">
              <Link to="/careers/apply" className="flex min-h-[72px] flex-wrap items-center justify-between gap-3 py-5">
                <span className="text-xl font-bold">{c.notSeeTitle}</span>
                <span className="text-base font-bold text-red-dark">{c.notSeeCta}</span>
              </Link>
            </li>
          </ul>
          <p className="mt-3 text-sm text-ink-mute">{c.comingSoonNote}</p>
        </div>
      </section>

      {/* WORKING WITH US: a phone, and four plain lines */}
      <section className="bg-char py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div className="flex flex-col items-center gap-4">
            <CarerPhone c={c} />
            <span className="text-sm font-semibold text-white/60">{c.phoneNote}</span>
          </div>
          <div>
            <h2 className="max-w-xl text-3xl font-extrabold tracking-[-0.02em] text-white sm:text-4xl">{c.workTitle}</h2>
            <ul className="mt-9 flex flex-col gap-7">
              {c.work.map((w) => (
                <li key={w.title} className="flex items-start gap-4">
                  <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-red/15 text-red"><w.icon className="h-5 w-5" /></span>
                  <span className="flex flex-col gap-1">
                    <span className="text-xl font-bold text-white">{w.title}</span>
                    <span className="max-w-lg text-[16px] leading-relaxed text-white/70">{w.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto grid max-w-7xl gap-14 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
            <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.afterTitle}</h2>
            <p className="max-w-sm text-lg leading-relaxed text-ink-soft">{c.afterText}</p>
            <p className="max-w-sm text-sm text-ink-mute">{c.afterTime}</p>
          </div>
          <ol className="flex flex-col">
            {c.steps.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[44px_1fr] gap-5">
                <span className="flex flex-col items-center">
                  <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-red text-lg font-bold text-white">{i + 1}</span>
                  {i < c.steps.length - 1 && <span className="mt-1.5 w-[3px] flex-1 bg-red-tint" />}
                </span>
                <span className="flex flex-col gap-1 pb-8">
                  <span className="text-xl font-bold tracking-tight">{s.title}</span>
                  <span className="max-w-xl text-[17px] leading-relaxed text-ink-soft">{s.text}</span>
                  <span className="text-sm font-semibold text-red-deep">{s.who}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-red py-20">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <h2 className="max-w-2xl text-4xl font-extrabold leading-[1.02] tracking-[-0.03em] text-white sm:text-6xl">{c.readyTitle}</h2>
          <div className="flex flex-wrap gap-3">
            <Link to="/careers/apply" className="inline-flex min-h-[64px] items-center rounded-2xl bg-char px-9 text-lg font-semibold text-white">
              {c.applyNow}
            </Link>
            <Link to="/careers/application" className="inline-flex min-h-[64px] items-center rounded-2xl border-2 border-white px-7 text-lg font-semibold text-white">
              {c.already}
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
