import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Loader2, Phone } from "lucide-react";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";
import { PublicNav, PublicFooter, BRAND } from "../components/public/PublicShell";
import { isLiveInOutsideAreas } from "../config/rates";

interface RequestState {
  area?: string;
  town?: string;
  careType?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  urgent?: boolean;
}

const copy = {
  en: {
    back: "Back to the times",
    liveInNote: "Live-in care is available anywhere in Spain. Outside our areas there are extra costs, which we agree with you in writing before anything starts.",
    title: "We'll arrange your visit with you",
    text: "Tell us when suits you and how soon care is needed. Our care team will call to fix a time, usually within one working day.",
    urgentLabel: "How soon is care needed?",
    urgentOptions: ["This week, it's urgent", "Within two weeks", "Within a month", "I'm planning ahead"],
    daysLegend: "Which days suit you?",
    days: ["Weekdays", "Saturdays", "Sundays"],
    timeLegend: "What time of day?",
    times: ["Mornings", "Afternoons", "Evenings"],
    addressLabel: "Address for the visit",
    noteLabel: "Anything we should know (optional)",
    submit: "Send my request",
    sending: "Sending…",
    nextTitle: "What happens next",
    next: [
      "Your request goes straight to our care team.",
      "They call you to agree a time, and which nurse will visit.",
      "You get a confirmation by email and text, and a reminder the day before.",
    ],
    urgentCareTitle: "Care needed today?",
    urgentCareText: "Please call us now on",
    emergency: "In an emergency, call 112.",
    sentTitle: "Request received — thank you.",
    sentText: "A member of our care team will call you back within one working day.",
    sentCall: "If it's urgent, call us any time on",
    error: "Something went wrong sending your request. Please try again, or call us.",
  },
  es: {
    back: "Volver a las horas",
    liveInNote: "El cuidado interno está disponible en cualquier lugar de España. Fuera de nuestras zonas hay costes adicionales, que acordamos contigo por escrito antes de empezar.",
    title: "Organizaremos tu visita contigo",
    text: "Dinos qué te viene bien y con qué urgencia se necesitan los cuidados. Nuestro equipo te llamará para fijar una hora, normalmente en un día laborable.",
    urgentLabel: "¿Con qué urgencia se necesitan los cuidados?",
    urgentOptions: ["Esta semana, es urgente", "En dos semanas", "En un mes", "Estoy planificando con tiempo"],
    daysLegend: "¿Qué días te vienen bien?",
    days: ["Entre semana", "Sábados", "Domingos"],
    timeLegend: "¿Qué momento del día?",
    times: ["Mañanas", "Tardes", "Noches"],
    addressLabel: "Dirección de la visita",
    noteLabel: "Algo que debamos saber (opcional)",
    submit: "Enviar mi solicitud",
    sending: "Enviando…",
    nextTitle: "Qué pasa a continuación",
    next: [
      "Tu solicitud llega directamente a nuestro equipo de cuidados.",
      "Te llaman para acordar una hora y qué enfermera visitará.",
      "Recibes una confirmación por email y SMS, y un recordatorio el día antes.",
    ],
    urgentCareTitle: "¿Necesitas cuidados hoy?",
    urgentCareText: "Llámanos ahora al",
    emergency: "En una emergencia, llama al 112.",
    sentTitle: "Solicitud recibida — gracias.",
    sentText: "Un miembro de nuestro equipo de cuidados te llamará en un día laborable.",
    sentCall: "Si es urgente, llámanos a cualquier hora al",
    error: "Algo salió mal al enviar tu solicitud. Inténtalo de nuevo o llámanos.",
  },
};

const inputCls =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-[15px] outline-none transition-colors focus:border-red focus:ring-2 focus:ring-red-soft";
const labelCls = "mb-1.5 block text-sm font-semibold text-ink-soft";

export default function RequestAssessment() {
  const { language } = useLanguage();
  const c = copy[language];
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state as RequestState) || {};

  const [urgency, setUrgency] = useState(state.urgent ? c.urgentOptions[0] : c.urgentOptions[1]);
  const [days, setDays] = useState<Record<string, boolean>>({ [c.days[0]]: true, [c.days[1]]: false, [c.days[2]]: false });
  const [times, setTimes] = useState<Record<string, boolean>>({ [c.times[0]]: true, [c.times[1]]: false, [c.times[2]]: false });
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await api.appointment.create({
        kind: "request",
        routeTo: "office",
        area: state.area,
        town: state.town,
        careType: state.careType,
        fullName: state.fullName,
        email: state.email,
        phone: state.phone,
        urgency,
        days: Object.keys(days).filter((d) => days[d]),
        times: Object.keys(times).filter((t) => times[t]),
        address,
        note,
      });
      setSent(true);
      window.scrollTo({ top: 0 });
    } catch {
      setError(c.error);
    } finally {
      setSubmitting(false);
    }
  };

  if (sent) {
    return (
      <div className="flex min-h-screen flex-col bg-white text-ink">
        <PublicNav />
        <main className="flex-1">
          <section className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-soft">
              <CheckCircle2 className="h-8 w-8 text-red-dark" />
            </span>
            <h1 className="mt-6 text-3xl font-extrabold tracking-[-0.02em]">{c.sentTitle}</h1>
            <p className="mx-auto mt-3 max-w-md leading-relaxed text-ink-soft">{c.sentText}</p>
            <p className="mx-auto mt-5 max-w-md text-[15px] text-ink-soft">
              {c.sentCall}{" "}
              <a href={BRAND.phone1Href} className="font-bold text-red-dark">
                {BRAND.phone1}
              </a>{" "}
              · <a href={BRAND.phone2Href} className="font-bold text-red-dark">{BRAND.phone2}</a>
            </p>
          </section>
        </main>
        <PublicFooter />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-ink">
      <PublicNav />

      <section className="bg-warm py-14">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 sm:px-6 lg:px-8">
          <button type="button" onClick={() => navigate(-1)} className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-ink hover:text-red-dark">
            <ArrowLeft className="h-4 w-4" /> {c.back}
          </button>
          <h1 className="text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">{c.title}</h1>
          <p className="max-w-2xl text-lg leading-relaxed text-ink-soft">{c.text}</p>
          {isLiveInOutsideAreas(state.careType, state.area) && (
            <p className="max-w-2xl rounded-2xl bg-red-soft px-4 py-3 text-[15px] font-semibold text-red-deep">{c.liveInNote}</p>
          )}
        </div>
      </section>

      <section className="flex-1 bg-white py-14">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <form onSubmit={submit} className="flex flex-col gap-5 rounded-2xl bg-page p-7 sm:p-9">
            <label className="block">
              <span className={labelCls}>{c.urgentLabel}</span>
              <select value={urgency} onChange={(e) => setUrgency(e.target.value)} className={inputCls}>
                {c.urgentOptions.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>

            <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
              <legend className="mb-1 text-sm font-semibold text-ink">{c.daysLegend}</legend>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {c.days.map((d) => (
                  <label key={d} className="flex items-center gap-2.5">
                    <input type="checkbox" checked={!!days[d]} onChange={(e) => setDays((p) => ({ ...p, [d]: e.target.checked }))} className="h-[22px] w-[22px] flex-none accent-[#C93B2C]" />
                    <span className="text-[15px]">{d}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
              <legend className="mb-1 text-sm font-semibold text-ink">{c.timeLegend}</legend>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {c.times.map((t) => (
                  <label key={t} className="flex items-center gap-2.5">
                    <input type="checkbox" checked={!!times[t]} onChange={(e) => setTimes((p) => ({ ...p, [t]: e.target.checked }))} className="h-[22px] w-[22px] flex-none accent-[#C93B2C]" />
                    <span className="text-[15px]">{t}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="block">
              <span className={labelCls}>{c.addressLabel}</span>
              <textarea rows={3} required value={address} onChange={(e) => setAddress(e.target.value)} className={`${inputCls} resize-none`} />
            </label>
            <label className="block">
              <span className={labelCls}>{c.noteLabel}</span>
              <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} className={`${inputCls} resize-none`} />
            </label>

            {error && <p className="text-sm font-semibold text-red-deep">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[56px] items-center justify-center gap-2.5 rounded-2xl bg-red-dark text-[17px] font-semibold text-white shadow-red transition-all hover:bg-red-deep disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" /> {c.sending}
                </>
              ) : (
                c.submit
              )}
            </button>
          </form>

          <div className="flex flex-col gap-5">
            <h2 className="text-xl font-bold tracking-tight">{c.nextTitle}</h2>
            {c.next.map((n, i) => (
              <div key={n} className="flex gap-3.5">
                <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-red text-sm font-bold text-white">{i + 1}</span>
                <p className="text-[15px] leading-relaxed text-ink-soft">{n}</p>
              </div>
            ))}
            <div className="mt-2 flex flex-col gap-1.5 rounded-2xl bg-red-soft p-5">
              <span className="text-[17px] font-bold">{c.urgentCareTitle}</span>
              <span className="text-[15px] leading-relaxed text-ink">
                {c.urgentCareText}{" "}
                <a href={BRAND.phone1Href} className="inline-flex items-center gap-1.5 font-bold text-red-deep">
                  <Phone className="h-3.5 w-3.5" /> {BRAND.phone1}
                </a>
                . {c.emergency}
              </span>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
