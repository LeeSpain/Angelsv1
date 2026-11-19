import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";
import { PublicNav, PublicFooter, REGIONS } from "../components/public/PublicShell";
import { getAssessmentDays, AssessmentSlot } from "../config/mockSlots";
import { isPricedRegion } from "../config/rates";

interface BookState {
  area?: string;
  careType?: string;
  fullName?: string;
  email?: string;
  phone?: string;
}

const WHO_OPTIONS_EN = ["The person needing care and me", "Only the person needing care", "Only me"];
const WHO_OPTIONS_ES = ["La persona que necesita cuidados y yo", "Solo la persona que necesita cuidados", "Solo yo"];

const copy = {
  en: {
    back: "Back to your prices",
    title: "Book your assessment visit",
    text: (area: string) => `These are the open times in the diary of the lead nurse for ${area}. Pick one and it's booked straight away.`,
    nurseName: "[Lead nurse name]",
    nurseRole: (area: string) => `Lead nurse for ${area}. She visits you at home, writes your care plan with you and confirms your price.`,
    chooseTime: "Choose a time",
    noTimes: "No times",
    timesNote: "Times shown in Spanish time. Showing the next two weeks.",
    noneWorkTitle: "None of these times work, or it's urgent?",
    noneWorkText: "Our care team will arrange a visit with you directly.",
    noneWorkCta: "Ask us to arrange it",
    yourVisit: "Your visit",
    withNurse: (area: string) => `With the lead nurse for ${area}, at home`,
    addressLabel: "Address for the visit",
    whoLabel: "Who will be there?",
    noteLabel: "Anything the nurse should know (optional)",
    confirm: "Confirm my visit",
    confirming: "Confirming…",
    confirmNote: "We'll email and text you a confirmation, and a reminder the day before.",
    sentTitle: "Visit booked — thank you.",
    sentText: "We've sent a confirmation to your email and phone, with a reminder the day before.",
    error: "Something went wrong booking that visit. Please try again, or call us.",
    areaLabel: "Area",
    pickFirst: "Pick a time to continue.",
  },
  es: {
    back: "Volver a tus precios",
    title: "Reserva tu visita de valoración",
    text: (area: string) => `Estas son las horas disponibles en la agenda de la enfermera referente de ${area}. Elige una y queda reservada al momento.`,
    nurseName: "[Nombre de la enfermera referente]",
    nurseRole: (area: string) => `Enfermera referente de ${area}. Te visita en casa, escribe el plan de cuidados contigo y confirma tu precio.`,
    chooseTime: "Elige una hora",
    noTimes: "Sin horas",
    timesNote: "Horas mostradas en horario español. Mostrando las próximas dos semanas.",
    noneWorkTitle: "¿Ninguna hora te viene bien, o es urgente?",
    noneWorkText: "Nuestro equipo de cuidados organizará una visita contigo directamente.",
    noneWorkCta: "Pedir que lo organicen",
    yourVisit: "Tu visita",
    withNurse: (area: string) => `Con la enfermera referente de ${area}, en casa`,
    addressLabel: "Dirección de la visita",
    whoLabel: "¿Quién estará presente?",
    noteLabel: "Algo que la enfermera deba saber (opcional)",
    confirm: "Confirmar mi visita",
    confirming: "Confirmando…",
    confirmNote: "Te enviaremos una confirmación por email y SMS, y un recordatorio el día antes.",
    sentTitle: "Visita reservada — gracias.",
    sentText: "Hemos enviado una confirmación a tu email y teléfono, con un recordatorio el día antes.",
    error: "Algo salió mal al reservar la visita. Inténtalo de nuevo o llámanos.",
    areaLabel: "Área",
    pickFirst: "Elige una hora para continuar.",
  },
};

const inputCls =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-[15px] outline-none transition-colors focus:border-red focus:ring-2 focus:ring-red-soft";
const labelCls = "mb-1.5 block text-sm font-semibold text-ink-soft";

export default function BookAssessment() {
  const { language } = useLanguage();
  const c = copy[language];
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state as BookState) || {};

  const [area, setArea] = useState(isPricedRegion(state.area) ? (state.area as string) : "Almería");
  const [selected, setSelected] = useState<AssessmentSlot | null>(null);
  const [address, setAddress] = useState("");
  const [who, setWho] = useState(language === "en" ? WHO_OPTIONS_EN[0] : WHO_OPTIONS_ES[0]);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const days = useMemo(() => getAssessmentDays(area), [area]);
  const whoOptions = language === "en" ? WHO_OPTIONS_EN : WHO_OPTIONS_ES;

  const goAskUs = () =>
    navigate("/request", { state: { area, careType: state.careType, fullName: state.fullName, email: state.email, phone: state.phone, urgent: true } });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSubmitting(true);
    setError(null);
    try {
      await api.appointment.create({
        kind: "booking",
        routeTo: "lead_nurse",
        area,
        careType: state.careType,
        fullName: state.fullName,
        email: state.email,
        phone: state.phone,
        slot: selected,
        address,
        who,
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
          <p className="max-w-2xl text-lg leading-relaxed text-ink-soft">{c.text(area)}</p>
          <label className="mt-2 flex items-center gap-2 text-sm font-semibold">
            {c.areaLabel}
            <select value={area} onChange={(e) => { setArea(e.target.value); setSelected(null); }} className="rounded-lg border border-line px-3 py-1.5 text-sm">
              {REGIONS.filter((r) => r.status === "live").map((r) => (
                <option key={r.slug} value={r.name}>
                  {r.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="flex-1 bg-white py-14">
        <div className="mx-auto flex max-w-7xl flex-wrap items-start gap-10 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-7">
            <div className="flex items-center gap-4 rounded-2xl bg-page p-5">
              <span className="flex h-[72px] w-[72px] flex-none items-center justify-center rounded-full bg-red-tint text-[11px] font-semibold text-red-deep">
                [{language === "en" ? "Photo" : "Foto"}]
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="text-lg font-bold">{c.nurseName}</span>
                <span className="text-[15px] text-ink-soft">{c.nurseRole(area)}</span>
              </div>
            </div>

            <div className="flex flex-col gap-3.5">
              <h2 className="text-xl font-bold tracking-tight">{c.chooseTime}</h2>
              {days.length === 0 ? (
                <p className="text-ink-soft">{c.noTimes}</p>
              ) : (
                <div className="overflow-x-auto">
                  <div className="grid min-w-[560px] grid-cols-5 gap-3">
                    {days.slice(0, 5).map((day) => (
                      <div key={day.date} className="flex flex-col gap-2.5">
                        <div className="border-b border-line pb-2 text-center">
                          <div className="text-sm font-bold">{day.weekday}</div>
                          <div className="text-sm text-ink-mute">{day.date.slice(5)}</div>
                        </div>
                        {day.slots.length === 0 ? (
                          <span className="py-3 text-center text-sm text-ink-mute">{c.noTimes}</span>
                        ) : (
                          day.slots.map((slot) => (
                            <button
                              key={slot.id}
                              type="button"
                              aria-pressed={selected?.id === slot.id}
                              onClick={() => setSelected(slot)}
                              className={`min-h-[48px] rounded-2xl border text-[15px] font-semibold transition-colors ${
                                selected?.id === slot.id ? "border-red-dark bg-red-dark text-white" : "border-line bg-white text-ink hover:border-red-tint"
                              }`}
                            >
                              {slot.time}
                            </button>
                          ))
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <p className="text-sm text-ink-mute">{c.timesNote}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3.5 rounded-2xl border-[1.5px] border-dashed border-ink-mute p-5">
              <div className="flex flex-col gap-1">
                <span className="text-[17px] font-bold">{c.noneWorkTitle}</span>
                <span className="text-[15px] text-ink-soft">{c.noneWorkText}</span>
              </div>
              <button type="button" onClick={goAskUs} className="inline-flex min-h-[48px] items-center rounded-2xl border border-ink-mute px-5 text-[15px] font-semibold">
                {c.noneWorkCta}
              </button>
            </div>
          </div>

          <form onSubmit={submit} className="flex flex-1 flex-col gap-4 rounded-2xl bg-page p-7" style={{ minWidth: 320 }}>
            <h2 className="text-lg font-semibold">{c.yourVisit}</h2>
            {selected ? (
              <div className="flex flex-col gap-0.5 rounded-xl border-2 border-red bg-white p-4">
                <span className="text-sm text-ink-mute">{selected.date}</span>
                <span className="text-2xl font-extrabold">{selected.time}</span>
                <span className="text-sm text-ink-soft">{c.withNurse(area)}</span>
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-line bg-white p-4 text-sm text-ink-mute">{c.pickFirst}</p>
            )}
            <label className="block">
              <span className={labelCls}>{c.addressLabel}</span>
              <textarea rows={3} required value={address} onChange={(e) => setAddress(e.target.value)} className={`${inputCls} resize-none`} />
            </label>
            <label className="block">
              <span className={labelCls}>{c.whoLabel}</span>
              <select value={who} onChange={(e) => setWho(e.target.value)} className={inputCls}>
                {whoOptions.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className={labelCls}>{c.noteLabel}</span>
              <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} className={`${inputCls} resize-none`} />
            </label>
            {error && <p className="text-sm font-semibold text-red-deep">{error}</p>}
            <button
              type="submit"
              disabled={!selected || submitting}
              className="inline-flex min-h-[56px] items-center justify-center gap-2.5 rounded-2xl bg-red-dark text-[17px] font-semibold text-white shadow-red transition-all hover:bg-red-deep disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" /> {c.confirming}
                </>
              ) : (
                c.confirm
              )}
            </button>
            <p className="text-sm text-ink-soft">{c.confirmNote}</p>
          </form>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
