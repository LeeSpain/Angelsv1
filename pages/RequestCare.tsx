import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, CheckCircle2, Loader2, Phone, CalendarCheck } from "lucide-react";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";
import { PublicNav, PublicFooter, REGIONS } from "../components/public/PublicShell";

const copy = {
  en: {
    eyebrow: "Free assessment",
    title: "Request care for yourself or a loved one.",
    text: "Tell us what's going on and we'll arrange a free, no-obligation assessment — at home or by video call, in English or Spanish. Usually within 48 hours.",
    steps: ["We call you back the same working day", "A nurse visits for a free assessment", "You receive a written care plan & quote"],
    form: {
      yourName: "Your full name",
      relation: "Who is the care for?",
      relationOptions: ["Myself", "My parent", "My partner", "A relative", "A friend / neighbour", "Other"],
      email: "Email",
      phone: "Phone",
      region: "Region",
      service: "Type of care needed",
      serviceOptions: ["Not sure yet", "Personal care at home", "Private nursing", "Dementia care", "Post-operative recovery", "Respite / holiday care", "Live-in care"],
      urgency: "When is care needed?",
      urgencyOptions: ["As soon as possible", "Within 2 weeks", "Within a month", "Just planning ahead"],
      message: "Anything else we should know? (health conditions, mobility, current support…)",
      consent: "I agree to be contacted about my enquiry and accept the privacy policy (RGPD).",
      submit: "Request my free assessment",
      sending: "Sending…",
      sentTitle: "Request received — thank you.",
      sentText: "A care coordinator will call you back within one working day. If it's urgent, call us now on +34 711 080 462.",
      back: "Back to home",
      error: "Something went wrong. Please try again or call us.",
    },
  },
  es: {
    eyebrow: "Valoración gratuita",
    title: "Solicita cuidados para ti o un ser querido.",
    text: "Cuéntanos qué está pasando y organizaremos una valoración gratuita y sin compromiso — en casa o por videollamada. Normalmente en 48 horas.",
    steps: ["Te llamamos el mismo día laborable", "Una enfermera te visita para una valoración gratuita", "Recibes un plan de cuidados y presupuesto por escrito"],
    form: {
      yourName: "Tu nombre completo",
      relation: "¿Para quién son los cuidados?",
      relationOptions: ["Para mí", "Mi padre/madre", "Mi pareja", "Un familiar", "Un amigo / vecino", "Otro"],
      email: "Email",
      phone: "Teléfono",
      region: "Región",
      service: "Tipo de cuidados",
      serviceOptions: ["No estoy seguro", "Cuidado personal en casa", "Enfermería privada", "Cuidado de demencia", "Recuperación postoperatoria", "Respiro / vacaciones", "Cuidador interno"],
      urgency: "¿Cuándo se necesitan?",
      urgencyOptions: ["Lo antes posible", "En 2 semanas", "En un mes", "Solo planificando"],
      message: "¿Algo más que debamos saber? (salud, movilidad, apoyo actual…)",
      consent: "Acepto ser contactado sobre mi consulta y la política de privacidad (RGPD).",
      submit: "Solicitar mi valoración gratuita",
      sending: "Enviando…",
      sentTitle: "Solicitud recibida — gracias.",
      sentText: "Un coordinador te llamará en un día laborable. Si es urgente, llámanos al +34 711 080 462.",
      back: "Volver al inicio",
      error: "Algo salió mal. Inténtalo de nuevo o llámanos.",
    },
  },
};

const inputCls =
  "w-full rounded-xl border border-line bg-page px-4 py-3 text-[15px] outline-none transition-colors focus:border-red focus:bg-white focus:ring-2 focus:ring-red-soft";

export default function RequestCare() {
  const { language } = useLanguage();
  const c = copy[language];
  const f = c.form;

  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    fullName: "",
    careFor: c.form.relationOptions[0],
    email: "",
    phone: "",
    region: "Costa del Sol",
    serviceInterest: c.form.serviceOptions[0],
    urgency: c.form.urgencyOptions[0],
    message: "",
    consent: false,
  });
  const set = (k: string, v: unknown) => setForm((p) => ({ ...p, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await api.appointment.create(form as unknown as Record<string, unknown>);
      setSent(true);
      window.scrollTo({ top: 0 });
    } catch {
      setError(f.error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-ink">
      <PublicNav />

      <section className="mx-auto grid max-w-7xl gap-14 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:py-24">
        <div>
          <p className="inline-flex items-center rounded-full bg-red-soft px-4 py-2 text-[11.5px] font-bold uppercase tracking-[0.2em] text-red-dark">{c.eyebrow}</p>
          <h1 className="mt-4 text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">{c.title}</h1>
          <p className="mt-5 text-lg leading-relaxed text-ink-soft">{c.text}</p>

          <div className="mt-10 space-y-4">
            {c.steps.map((s, i) => (
              <div key={s} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft">
                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-red-soft text-lg font-bold text-red-dark">
                  {i + 1}
                </span>
                <p className="font-medium text-ink-soft">{s}</p>
              </div>
            ))}
          </div>

          <a href="tel:+34711080462" className="mt-8 inline-flex items-center gap-3 rounded-2xl border border-line bg-white p-5 shadow-soft transition-colors hover:border-red-tint">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-red-soft">
              <Phone className="h-5 w-5 text-red" />
            </span>
            <span>
              <span className="block font-semibold">+34 711 080 462</span>
              <span className="block text-sm text-ink-mute">24/7</span>
            </span>
          </a>
        </div>

        <div className="rounded-[26px] border border-line bg-white p-8 shadow-lift sm:p-10">
          {sent ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-soft">
                <CheckCircle2 className="h-8 w-8 text-red" />
              </span>
              <h2 className="mt-6 text-2xl font-extrabold tracking-tight">{f.sentTitle}</h2>
              <p className="mt-3 max-w-sm leading-relaxed text-ink-soft">{f.sentText}</p>
              <Link to="/" className="mt-8 inline-flex items-center gap-2 font-semibold text-red-dark hover:text-red-dark">
                <ArrowLeft className="h-4 w-4" /> {f.back}
              </Link>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{f.yourName} *</span>
                <input required value={form.fullName} onChange={(e) => set("fullName", e.target.value)} className={inputCls} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{f.relation}</span>
                <select value={form.careFor} onChange={(e) => set("careFor", e.target.value)} className={inputCls}>
                  {f.relationOptions.map((o) => <option key={o}>{o}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{f.email} *</span>
                <input type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} className={inputCls} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{f.phone} *</span>
                <input required value={form.phone} onChange={(e) => set("phone", e.target.value)} className={inputCls} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{f.region}</span>
                <select value={form.region} onChange={(e) => set("region", e.target.value)} className={inputCls}>
                  {REGIONS.map((r) => <option key={r.slug}>{r.name}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{f.service}</span>
                <select value={form.serviceInterest} onChange={(e) => set("serviceInterest", e.target.value)} className={inputCls}>
                  {f.serviceOptions.map((o) => <option key={o}>{o}</option>)}
                </select>
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{f.urgency}</span>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {f.urgencyOptions.map((o) => (
                    <button
                      key={o}
                      type="button"
                      onClick={() => set("urgency", o)}
                      className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                        form.urgency === o
                          ? "border-red bg-red-soft text-red-dark"
                          : "border-line bg-page text-ink-soft hover:border-red-tint"
                      }`}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{f.message}</span>
                <textarea rows={4} value={form.message} onChange={(e) => set("message", e.target.value)} className={`${inputCls} resize-none`} />
              </label>
              <label className="flex items-start gap-3 sm:col-span-2">
                <input type="checkbox" required checked={form.consent} onChange={(e) => set("consent", e.target.checked)} className="mt-1 h-4 w-4 rounded border-line accent-[#E74C3C]" />
                <span className="text-sm leading-relaxed text-ink-mute">{f.consent}</span>
              </label>
              {error && <p className="text-sm font-medium text-red-deep sm:col-span-2">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-red px-7 py-3.5 text-base font-semibold text-white shadow-soft transition-all hover:bg-red-dark hover:shadow-lift disabled:opacity-60 sm:col-span-2"
              >
                {submitting ? (
                  <><Loader2 className="h-[18px] w-[18px] animate-spin" /> {f.sending}</>
                ) : (
                  <><CalendarCheck className="h-[18px] w-[18px]" /> {f.submit} <ArrowRight className="h-[18px] w-[18px]" /></>
                )}
              </button>
            </form>
          )}
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
