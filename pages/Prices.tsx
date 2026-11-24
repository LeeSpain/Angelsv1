import React from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, Phone } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import { PublicNav, PublicFooter, BRAND } from "../components/public/PublicShell";
import { CARE_COMPARISON, IVA_RATE, OTHER_AREA, getCareType, isLiveInOutsideAreas, isPricedRegion } from "../config/rates";

interface PriceRequestState {
  careType?: string;
  careForWhom?: string;
  area?: string;
  town?: string;
  when?: string;
  fullName?: string;
  email?: string;
  phone?: string;
}

const copy = {
  en: {
    emailNotice: "A copy is on its way to your email",
    thanksPrefix: "Thank you",
    thanksTitle: "Here are your",
    thanksAccent: "prices",
    introFor: (service: string, area: string) => `For ${service} in ${area}, as you asked. Everything else we offer is further down, so you can compare.`,
    comingSoonTitle: "We're not in",
    comingSoonTitleAccent: "yet",
    comingSoonText: (area: string) =>
      `We don't have a local team in ${area} yet. Send us your situation and we'll be in touch as soon as we can arrange care — no prices to show for this area yet.`,
    comingSoonCta: "Tell us your situation",
    liveInOutTitle: (place: string) => `We can arrange live-in care in ${place}`,
    liveInOutText: (price: string, note: string) =>
      `Live-in care is available anywhere in Spain. In our areas it is ${price} ${note}. Elsewhere there are extra costs, which we agree with you in writing before anything starts. Tell us where you are and what is needed, and our office team will come back to you.`,
    liveInOutCta: "Tell us about the care you need",
    yourPlace: "your area",
    yourChoice: "Your choice",
    whatYouGet: "What you get",
    bookCta: "Book my assessment visit",
    allCareTitle: "All our care, side by side",
    allCareText: (area: string) => `Needs change. Here is everything we offer in ${area}, so you know your options.`,
    comingSoonBadge: "Coming soon",
    footerNote: `All prices are for Almería, Murcia and Alicante, plus ${IVA_RATE}% IVA. Your price is written into your contract, and we give 30 days' notice before any change. Live-in care elsewhere in Spain has extra costs, agreed with you before it starts.`,
    nextTitle: "Ready for the next step?",
    nextText: "Book a visit from your local lead nurse. She'll meet you at home, agree the care plan with you and confirm your price.",
    steps: ["Choose a time for the home visit", "Agree your care plan and price", "Sign online and meet your carers"],
    callUs: "Call",
    questionsFirst: "Questions first? Reply to the email with your prices, or call us.",
    benefits: [
      "Washing, dressing, meals, medication reminders, shopping and company",
      "A care plan written with you by your local lead nurse",
      "The same small team of carers, who get to know your routine",
      "Carers who speak English and Spanish",
      "One clear invoice each week for the hours delivered",
    ],
  },
  es: {
    emailNotice: "Ya hemos enviado una copia a tu email",
    thanksPrefix: "Gracias",
    thanksTitle: "Aquí tienes tus",
    thanksAccent: "precios",
    introFor: (service: string, area: string) => `Para ${service} en ${area}, como pediste. Todo lo demás que ofrecemos está más abajo, para que compares.`,
    comingSoonTitle: "Todavía no estamos en",
    comingSoonTitleAccent: "",
    comingSoonText: (area: string) =>
      `Todavía no tenemos equipo local en ${area}. Cuéntanos tu situación y te contactaremos en cuanto podamos organizar cuidados — todavía no hay precios para esta zona.`,
    comingSoonCta: "Cuéntanos tu situación",
    liveInOutTitle: (place: string) => `Podemos organizar cuidado interno en ${place}`,
    liveInOutText: (price: string, note: string) =>
      `El cuidado interno está disponible en cualquier lugar de España. En nuestras zonas cuesta ${price} ${note}. En otros lugares hay costes adicionales, que acordamos contigo por escrito antes de empezar. Cuéntanos dónde estás y qué necesitas, y nuestro equipo de oficina te contactará.`,
    liveInOutCta: "Cuéntanos qué cuidados necesitas",
    yourPlace: "tu zona",
    yourChoice: "Tu elección",
    whatYouGet: "Qué incluye",
    bookCta: "Reservar mi valoración",
    allCareTitle: "Todos nuestros cuidados, lado a lado",
    allCareText: (area: string) => `Las necesidades cambian. Esto es todo lo que ofrecemos en ${area}, para que conozcas tus opciones.`,
    comingSoonBadge: "Próximamente",
    footerNote: `Todos los precios son para Almería, Murcia y Alicante, más ${IVA_RATE}% de IVA. Tu precio queda escrito en tu contrato y avisamos con 30 días si cambia. El cuidado interno en otros lugares de España tiene costes adicionales, acordados contigo antes de empezar.`,
    nextTitle: "¿Listo para el siguiente paso?",
    nextText: "Reserva una visita con tu enfermera referente local. Te visitará en casa, acordará el plan de cuidados contigo y confirmará tu precio.",
    steps: ["Elige una hora para la visita a domicilio", "Acuerda tu plan de cuidados y precio", "Firma online y conoce a tus cuidadores"],
    callUs: "Llama al",
    questionsFirst: "¿Dudas antes? Responde al email con tus precios, o llámanos.",
    benefits: [
      "Aseo, vestido, comidas, recordatorios de medicación, compra y compañía",
      "Un plan de cuidados escrito contigo por tu enfermera referente local",
      "El mismo equipo reducido de cuidadores, que conoce tu rutina",
      "Cuidadores que hablan inglés y español",
      "Una factura clara cada semana por las horas realizadas",
    ],
  },
};

export default function Prices() {
  const { language } = useLanguage();
  const c = copy[language];
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as PriceRequestState | null;

  if (!state) return <Navigate to="/get-prices" replace />;

  const area = state.area || "Almería";
  const priced = isPricedRegion(area);
  const liveInElsewhere = isLiveInOutsideAreas(state.careType, area);
  const place = state.town || (area === OTHER_AREA ? c.yourPlace : area);
  const careType = getCareType(state.careType);
  const chosen = careType ? CARE_COMPARISON.find((row) => row.id === careType.id) : undefined;
  const firstName = (state.fullName || "").split(" ")[0] || (language === "en" ? "there" : "");

  const goToBook = () =>
    navigate("/book", { state: { area, careType: careType?.id, fullName: state.fullName, email: state.email, phone: state.phone } });
  const goToRequest = () => navigate("/request", { state: { area, town: state.town, careType: careType?.id, fullName: state.fullName, email: state.email, phone: state.phone } });

  return (
    <div className="min-h-screen bg-white text-ink">
      <PublicNav />

      <section className="bg-warm py-14 lg:py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:px-6 lg:px-8">
          <span className="inline-flex w-fit items-center rounded-full bg-status-ok-soft px-3 py-1.5 text-[13px] font-bold text-status-ok">{c.emailNotice}</span>
          <h1 className="text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-ink sm:text-5xl">
            {c.thanksPrefix}{firstName ? `, ${firstName}` : ""}. {c.thanksTitle}{" "}
            <em className="font-display font-medium italic text-red">{c.thanksAccent}</em>.
          </h1>
          {priced && chosen && (
            <p className="max-w-2xl text-lg leading-relaxed text-ink-soft">{c.introFor(chosen[language].title, area)}</p>
          )}
        </div>
      </section>

      {liveInElsewhere && chosen && (
        <section className="bg-warm pb-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-[26px] border-2 border-red bg-white p-8 shadow-lift sm:p-10">
              <h2 className="text-2xl font-extrabold tracking-tight">{c.liveInOutTitle(place)}</h2>
              <p className="mt-3 leading-relaxed text-ink-soft">{c.liveInOutText(chosen[language].price, chosen[language].priceNote)}</p>
              <button
                type="button"
                onClick={goToRequest}
                className="group mt-7 inline-flex items-center gap-2.5 rounded-2xl bg-red-dark px-7 py-4 text-[15.5px] font-bold text-white shadow-red transition-all hover:-translate-y-0.5 hover:bg-red-deep"
              >
                {c.liveInOutCta}
                <ArrowRight className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </section>
      )}

      {!priced && !liveInElsewhere && (
        <section className="bg-warm pb-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-[26px] border-2 border-red-dark bg-white p-8 shadow-lift sm:p-10">
              <h2 className="text-2xl font-extrabold tracking-tight">
                {c.comingSoonTitle} {area} {c.comingSoonTitleAccent}
              </h2>
              <p className="mt-3 leading-relaxed text-ink-soft">{c.comingSoonText(area)}</p>
              <button
                type="button"
                onClick={goToRequest}
                className="group mt-7 inline-flex items-center gap-2.5 rounded-2xl bg-red-dark px-7 py-4 text-[15.5px] font-bold text-white shadow-red transition-all hover:-translate-y-0.5 hover:bg-red-deep"
              >
                {c.comingSoonCta}
                <ArrowRight className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </section>
      )}

      {priced && chosen && (
        <section className="bg-warm pb-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 rounded-[26px] border-2 border-red bg-white p-8 shadow-lift sm:p-12 lg:grid-cols-2">
              <div className="flex flex-col gap-4">
                <span className="inline-flex w-fit items-center rounded-full bg-red-soft px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-red-deep">
                  {c.yourChoice}
                </span>
                <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{chosen[language].title}</h2>
                <div className="flex flex-wrap gap-7">
                  {chosen.id === "home-help" || chosen.id === "dementia" ? (
                    <>
                      <div className="flex flex-col">
                        <span className="text-[44px] font-extrabold leading-none tracking-[-0.03em] tabular-nums">{chosen[language].price}</span>
                        <span className="text-ink-soft">{language === "en" ? "an hour, by day" : "la hora, de día"}</span>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col">
                      <span className="text-[44px] font-extrabold leading-none tracking-[-0.03em] tabular-nums">{chosen[language].price}</span>
                      <span className="text-ink-soft">{chosen[language].priceNote}</span>
                    </div>
                  )}
                </div>
                {chosen.id !== "nursing" && (
                  <p className="text-sm text-ink-mute">{language === "en" ? `Plus ${IVA_RATE}% IVA. Visits from one hour.` : `Más ${IVA_RATE}% de IVA. Visitas desde una hora.`}</p>
                )}
                <button
                  type="button"
                  onClick={goToBook}
                  className="group mt-2 inline-flex w-fit items-center gap-2.5 rounded-2xl bg-red-dark px-7 py-4 text-[15.5px] font-bold text-white shadow-red transition-all hover:-translate-y-0.5 hover:bg-red-deep"
                >
                  {c.bookCta}
                  <ArrowRight className="h-[18px] w-[18px] transition-transform group-hover:translate-x-1" />
                </button>
              </div>
              <div className="flex flex-col gap-3.5">
                <h3 className="text-lg font-bold">{c.whatYouGet}</h3>
                <ul className="flex flex-col gap-3">
                  {c.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-3 text-[15px] leading-relaxed text-ink-soft">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-red-dark" />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="bg-white py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 sm:px-6 lg:px-8">
          <div className="flex max-w-2xl flex-col gap-3">
            <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.allCareTitle}</h2>
            <p className="text-lg leading-relaxed text-ink-soft">{c.allCareText(priced ? area : (language === "en" ? "our live regions" : "nuestras regiones activas"))}</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CARE_COMPARISON.map((row) => (
              <div
                key={row.id}
                className={`flex flex-col gap-3 rounded-2xl p-7 ${row.comingSoon ? "bg-char text-white" : "bg-page"}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className={`text-xl font-bold ${row.comingSoon ? "text-white" : "text-ink"}`}>{row[language].title}</h3>
                  {row.comingSoon && (
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-ink">{c.comingSoonBadge}</span>
                  )}
                </div>
                <p className={`text-[15px] leading-relaxed ${row.comingSoon ? "text-white/70" : "text-ink-soft"}`}>{row[language].text}</p>
                <div className="mt-auto pt-2">
                  {row[language].price ? (
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-[32px] font-extrabold tracking-[-0.02em] tabular-nums">{row[language].price}</span>
                      <span className="text-sm">{row[language].priceNote}</span>
                    </div>
                  ) : row.comingSoon ? (
                    <button type="button" onClick={goToRequest} className="font-bold text-white underline">
                      {row[language].priceNote}
                    </button>
                  ) : (
                    <p className="font-bold">{row[language].priceNote}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
          <p className="text-sm text-ink-mute">{c.footerNote}</p>
        </div>
      </section>

      <section className="border-t border-line bg-page py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="flex flex-col gap-4">
            <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.nextTitle}</h2>
            <p className="text-lg leading-relaxed text-ink-soft">{c.nextText}</p>
            <ol className="mt-2 flex flex-col gap-3.5">
              {c.steps.map((s, i) => (
                <li key={s} className="flex items-center gap-3.5">
                  <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-red text-sm font-bold text-white">{i + 1}</span>
                  <span className="text-[15px] text-ink-soft">{s}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-8 shadow-soft">
            {priced ? (
              <button
                type="button"
                onClick={goToBook}
                className="flex min-h-[56px] items-center justify-center rounded-2xl bg-red-dark text-[17px] font-semibold text-white shadow-red transition-all hover:bg-red-deep"
              >
                {c.bookCta}
              </button>
            ) : (
              <button
                type="button"
                onClick={goToRequest}
                className="flex min-h-[56px] items-center justify-center rounded-2xl bg-red-dark text-[17px] font-semibold text-white shadow-red transition-all hover:bg-red-deep"
              >
                {c.comingSoonCta}
              </button>
            )}
            <a href={BRAND.phone1Href} className="flex min-h-[56px] items-center justify-center gap-2 rounded-2xl border border-line text-[17px] font-semibold text-ink">
              <Phone className="h-4 w-4" /> {c.callUs} {BRAND.phone1}
            </a>
            <p className="text-center text-sm text-ink-mute">{c.questionsFirst}</p>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
