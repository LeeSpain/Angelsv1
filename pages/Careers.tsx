import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Users, Clock3, Languages } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import { PublicNav, PublicFooter } from "../components/public/PublicShell";
import { OPEN_ROLES } from "../config/recruitment";

const copy = {
  en: {
    eyebrow: "Careers at Angels",
    title1: "Care work, with a nurse",
    titleAccent: "behind you.",
    intro: "We are growing in Almería, Murcia and Alicante. If you are a carer or a nurse and want steady work close to home, with a team that answers the phone, we would like to hear from you.",
    seeRoles: "See open roles",
    sendDetails: "Send your details",
    rolesTitle: "Open roles",
    applyInArea: "Apply in",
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
    applyInArea: "Solicitar en",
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

export default function Careers() {
  const { language } = useLanguage();
  const c = copy[language];

  return (
    <div className="min-h-screen bg-white text-ink">
      <PublicNav />

      <section className="bg-warm py-16 lg:py-24">
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center rounded-full bg-red-soft px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-red-dark">{c.eyebrow}</span>
          <h1 className="max-w-4xl text-5xl font-extrabold leading-[0.98] tracking-[-0.03em] sm:text-7xl">
            {c.title1} <em className="font-display font-medium italic text-red">{c.titleAccent}</em>
          </h1>
          <p className="max-w-2xl text-xl leading-relaxed text-ink-soft">{c.intro}</p>
          <div className="flex flex-wrap gap-3">
            <a href="#roles" className="inline-flex min-h-[56px] items-center rounded-2xl bg-red-dark px-7 text-[17px] font-semibold text-white shadow-red transition-all hover:-translate-y-0.5 hover:bg-red-deep">
              {c.seeRoles}
            </a>
            <Link to="/careers/apply" className="inline-flex min-h-[56px] items-center rounded-2xl border-[1.5px] border-ink-mute px-7 text-[17px] font-semibold text-ink">
              {c.sendDetails}
            </Link>
          </div>
        </div>
      </section>

      <section id="roles" className="scroll-mt-24 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-9 text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.rolesTitle}</h2>
          <div className="flex flex-col">
            {OPEN_ROLES.map((role) => (
              <div key={role.id} className="grid grid-cols-1 gap-3 border-t-[1.5px] border-ink py-8 sm:grid-cols-[1fr_1.4fr] sm:items-center">
                <span className="text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">{role[language].title}</span>
                <span className="flex flex-col gap-3">
                  <span className="max-w-xl text-[17px] leading-relaxed text-ink-soft">{role[language].text}</span>
                  <span className="flex flex-wrap items-center gap-2.5">
                    <span className="text-sm font-semibold text-ink-mute">{c.applyInArea}</span>
                    {role.areas.map((area) => (
                      <Link
                        key={area}
                        to="/careers/apply"
                        state={{ role: role.id, area }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-red-soft px-3.5 py-1.5 text-[13px] font-bold text-red-deep transition-colors hover:bg-red-tint"
                      >
                        {area} <ArrowRight className="h-3 w-3" />
                      </Link>
                    ))}
                  </span>
                </span>
              </div>
            ))}
            <Link to="/careers/apply" className="flex flex-wrap items-center justify-between gap-3 border-y-[1.5px] border-ink py-7">
              <span className="text-xl font-bold sm:text-2xl">{c.notSeeTitle}</span>
              <span className="text-base font-bold text-red-dark">{c.notSeeCta}</span>
            </Link>
          </div>
          <p className="mt-5 text-sm text-ink-mute">{c.comingSoonNote}</p>
        </div>
      </section>

      <section className="bg-char py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="max-w-2xl text-3xl font-extrabold tracking-[-0.02em] text-white sm:text-4xl">{c.workTitle}</h2>
          <div className="mt-11 grid gap-9 sm:grid-cols-2 lg:grid-cols-4">
            {c.work.map((w) => (
              <div key={w.title} className="flex flex-col gap-2.5 border-l-4 border-red pl-5">
                <w.icon className="h-5 w-5 text-red" />
                <span className="text-xl font-bold text-white">{w.title}</span>
                <span className="text-[15px] leading-relaxed text-white/70">{w.text}</span>
              </div>
            ))}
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
