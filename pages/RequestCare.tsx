import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  CheckCircle2,
  Loader2,
  Phone,
  User,
  Users,
  Home,
  Stethoscope,
  Moon,
  BedDouble,
  CalendarCheck,
} from "lucide-react";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";
import { PublicNav, PublicFooter, REGIONS, BRAND } from "../components/public/PublicShell";
import { OTHER_AREA, isLiveInOutsideAreas } from "../config/rates";

/* ------------------------------------------------------------------ */
/* Bilingual copy                                                      */
/* ------------------------------------------------------------------ */
const copy = {
  en: {
    eyebrow: "Free assessment",
    title1: "Book your free care",
    titleAccent: "assessment.",
    intro: "Four quick steps — then a care coordinator calls you back within one working day. No obligation, in English or Spanish.",
    forWho: "Who is this care for?",
    forSelf: "Myself",
    forFamily: "A family member",
    steps: ["Your details", "Who needs care", "Type of care", "The situation"],
    step1Title: "First, how do we reach you?",
    step1Text: "The person we should call back about this assessment.",
    yourName: "Your full name",
    email: "Email",
    phone: "Phone",
    step2TitleSelf: "Where do you live?",
    step2TitleFamily: "Who needs the care?",
    step2TextSelf: "So we can match you with your local Angels team.",
    step2TextFamily: "A few details about your loved one — we treat these with complete confidentiality (RGPD).",
    firstName: "First name",
    lastName: "Last name",
    city: "Town / city",
    region: "Region",
    regionOther: "Somewhere else in Spain",
    liveInNote: "Live-in care is available anywhere in Spain. Outside our areas there are extra costs, which we agree with you before anything starts.",
    step3Title: "What type of care is needed?",
    step3Text: "Choose the closest fit — the assessment will refine it together.",
    careTypes: [
      { id: "Home Care", icon: Home, title: "Home Help & Personal Care", desc: "Daily routine, personal care & companionship" },
      { id: "Nursing", icon: Stethoscope, title: "Private Nursing", desc: "Registered clinical procedures at home" },
      { id: "Night Care", icon: Moon, title: "Night Care", desc: "Sleeping or waking nights — safety till morning" },
      { id: "Live-in", icon: BedDouble, title: "Live-in Care", desc: "24-hour round-the-clock support" },
    ],
    startDate: "Anticipated start date",
    step4Title: "Tell us about the situation.",
    step4Text: "Health conditions, mobility, current support — whatever you feel we should know before we call.",
    situationPlaceholder: "e.g. Mum is 84, early-stage dementia, lives alone in Mijas. She needs help mornings and evenings, and we're in the UK…",
    consent: "I agree to be contacted about my enquiry and accept the privacy policy (RGPD).",
    back: "Back",
    continue: "Continue",
    submit: "Request my free assessment",
    sending: "Sending…",
    sentTitle: "Request received — thank you.",
    sentText: "A care coordinator will call you back within one working day. If it's urgent, call us any time on +34 711 080 462.",
    backHome: "Back to home",
    error: "Something went wrong. Please try again or call us.",
    callCard: "Prefer to talk it through?",
  },
  es: {
    eyebrow: "Valoración gratuita",
    title1: "Reserva tu valoración",
    titleAccent: "gratuita.",
    intro: "Cuatro pasos rápidos — y un coordinador de cuidados te llama en un día laborable. Sin compromiso, en inglés o español.",
    forWho: "¿Para quién son los cuidados?",
    forSelf: "Para mí",
    forFamily: "Un familiar",
    steps: ["Tus datos", "Quién necesita cuidados", "Tipo de cuidados", "La situación"],
    step1Title: "Primero, ¿cómo te contactamos?",
    step1Text: "La persona a la que llamaremos sobre esta valoración.",
    yourName: "Tu nombre completo",
    email: "Email",
    phone: "Teléfono",
    step2TitleSelf: "¿Dónde vives?",
    step2TitleFamily: "¿Quién necesita los cuidados?",
    step2TextSelf: "Para asignarte tu equipo Angels local.",
    step2TextFamily: "Algunos datos de tu ser querido — tratados con total confidencialidad (RGPD).",
    firstName: "Nombre",
    lastName: "Apellidos",
    city: "Municipio / ciudad",
    region: "Región",
    regionOther: "Otro lugar de España",
    liveInNote: "El cuidado interno está disponible en cualquier lugar de España. Fuera de nuestras zonas hay costes adicionales, que acordamos contigo antes de empezar.",
    step3Title: "¿Qué tipo de cuidados se necesitan?",
    step3Text: "Elige la opción más cercana — la valoración lo afinará juntos.",
    careTypes: [
      { id: "Home Care", icon: Home, title: "Ayuda en Casa y Cuidado Personal", desc: "Rutina diaria, cuidado personal y compañía" },
      { id: "Nursing", icon: Stethoscope, title: "Enfermería Privada", desc: "Procedimientos clínicos titulados en casa" },
      { id: "Night Care", icon: Moon, title: "Cuidado Nocturno", desc: "Noches de descanso o vigilia — seguridad hasta la mañana" },
      { id: "Live-in", icon: BedDouble, title: "Cuidador Interno", desc: "Apoyo continuo las 24 horas" },
    ],
    startDate: "Fecha de inicio prevista",
    step4Title: "Cuéntanos la situación.",
    step4Text: "Salud, movilidad, apoyo actual — lo que creas que debemos saber antes de llamar.",
    situationPlaceholder: "p. ej. Mamá tiene 84 años, demencia inicial, vive sola en Mijas. Necesita ayuda mañanas y tardes, y nosotros vivimos en Reino Unido…",
    consent: "Acepto ser contactado sobre mi consulta y la política de privacidad (RGPD).",
    back: "Atrás",
    continue: "Continuar",
    submit: "Solicitar mi valoración gratuita",
    sending: "Enviando…",
    sentTitle: "Solicitud recibida — gracias.",
    sentText: "Un coordinador te llamará en un día laborable. Si es urgente, llámanos a cualquier hora al +34 711 080 462.",
    backHome: "Volver al inicio",
    error: "Algo salió mal. Inténtalo de nuevo o llámanos.",
    callCard: "¿Prefieres hablarlo por teléfono?",
  },
};

const inputCls =
  "w-full rounded-xl border border-line bg-page px-4 py-3 text-[15px] outline-none transition-colors focus:border-red focus:bg-white focus:ring-2 focus:ring-red-soft";
const labelCls = "mb-1.5 block text-sm font-semibold text-ink-soft";

export default function RequestCare() {
  const { language } = useLanguage();
  const c = copy[language];
  // Details already given on "Get your prices" arrive with the visitor, so they are not asked for twice.
  const given = (useLocation().state || {}) as { area?: string; town?: string; careType?: string; fullName?: string; email?: string; phone?: string };
  const givenRegion = [...REGIONS.map((r) => r.name), OTHER_AREA].includes(given.area || "") ? (given.area as string) : "Costa del Sol";

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    bookingFor: "Family" as "Self" | "Family",
    requesterName: given.fullName || "",
    requesterEmail: given.email || "",
    requesterPhone: given.phone || "",
    patientFirstName: "",
    patientLastName: "",
    patientCity: given.town || "",
    region: givenRegion,
    careType: given.careType === "live-in" ? "Live-in" : "",
    preferredStartDate: "",
    situation: "",
    consent: false,
  });
  const set = (k: string, v: unknown) => setForm((p) => ({ ...p, [k]: v }));

  const next = () => {
    setStep((s) => Math.min(4, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const prev = () => {
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 4) {
      next();
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const payload =
        form.bookingFor === "Self"
          ? { ...form, patientFirstName: form.requesterName.split(" ")[0] || form.requesterName, patientLastName: form.requesterName.split(" ").slice(1).join(" ") }
          : form;
      await api.appointment.create(payload as unknown as Record<string, unknown>);
      setSent(true);
      window.scrollTo({ top: 0 });
    } catch {
      setError(c.error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-ink">
      <PublicNav />

      <main className="flex-1">
        <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:py-20">
          {sent ? (
            <div className="rounded-[26px] border border-line bg-white p-10 text-center shadow-lift">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-soft">
                <CheckCircle2 className="h-8 w-8 text-red" />
              </span>
              <h1 className="mt-6 text-3xl font-extrabold tracking-[-0.02em]">{c.sentTitle}</h1>
              <p className="mx-auto mt-3 max-w-md leading-relaxed text-ink-soft">{c.sentText}</p>
              <Link to="/" className="mt-8 inline-flex items-center gap-2 font-bold text-red-dark hover:text-red-deep">
                <ArrowLeft className="h-4 w-4" /> {c.backHome}
              </Link>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="text-center">
                <p className="inline-flex items-center rounded-full bg-red-soft px-4 py-2 text-[11.5px] font-bold uppercase tracking-[0.2em] text-red-dark">
                  {c.eyebrow}
                </p>
                <h1 className="mt-5 text-4xl font-extrabold tracking-[-0.02em] sm:text-5xl">
                  {c.title1} <em className="font-display font-medium italic text-red">{c.titleAccent}</em>
                </h1>
                <p className="mx-auto mt-4 max-w-xl leading-relaxed text-ink-soft">{c.intro}</p>
              </div>

              {/* Booking-for toggle */}
              <div className="mt-8 flex items-center justify-center gap-3">
                <span className="text-sm font-bold uppercase tracking-[0.14em] text-ink-mute">{c.forWho}</span>
                <div className="flex rounded-full border border-line bg-page p-1">
                  {(
                    [
                      { id: "Self", label: c.forSelf, icon: User },
                      { id: "Family", label: c.forFamily, icon: Users },
                    ] as const
                  ).map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => set("bookingFor", o.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-bold transition-colors ${
                        form.bookingFor === o.id ? "bg-red-dark text-white shadow-red" : "text-ink-soft hover:text-ink"
                      }`}
                    >
                      <o.icon className="h-3.5 w-3.5" /> {o.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Progress */}
              <div className="relative mx-auto mt-10 max-w-xl">
                <div className="absolute left-5 right-5 top-1/2 h-0.5 -translate-y-1/2 bg-line" />
                <div
                  className="absolute left-5 top-1/2 h-0.5 -translate-y-1/2 bg-red transition-all duration-500"
                  style={{ width: `calc(${((step - 1) / 3) * 100}% - ${((step - 1) / 3) * 40}px)` }}
                />
                <div className="relative z-10 flex justify-between">
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="flex flex-col items-center gap-2">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-extrabold transition-all ${
                          step === n
                            ? "scale-110 border-red-dark bg-red-dark text-white shadow-red"
                            : step > n
                            ? "border-red-dark bg-red-soft text-red-dark"
                            : "border-line bg-white text-ink-mute"
                        }`}
                      >
                        {step > n ? <Check className="h-4.5 w-4.5 h-[18px] w-[18px]" /> : n}
                      </div>
                      <span className={`hidden text-[11px] font-bold uppercase tracking-wide sm:block ${step >= n ? "text-ink" : "text-ink-mute"}`}>
                        {c.steps[n - 1]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Wizard card */}
              <form onSubmit={handleSubmit} className="mt-10 rounded-[26px] border border-line bg-white p-8 shadow-lift sm:p-10">
                {step === 1 && (
                  <div className="animate-fade-up">
                    <h2 className="text-2xl font-extrabold tracking-tight">{c.step1Title}</h2>
                    <p className="mt-1.5 text-ink-soft">{c.step1Text}</p>
                    <div className="mt-7 grid gap-5">
                      <label className="block">
                        <span className={labelCls}>{c.yourName} *</span>
                        <input required value={form.requesterName} onChange={(e) => set("requesterName", e.target.value)} className={inputCls} />
                      </label>
                      <div className="grid gap-5 sm:grid-cols-2">
                        <label className="block">
                          <span className={labelCls}>{c.email} *</span>
                          <input type="email" required value={form.requesterEmail} onChange={(e) => set("requesterEmail", e.target.value)} className={inputCls} />
                        </label>
                        <label className="block">
                          <span className={labelCls}>{c.phone} *</span>
                          <input type="tel" required value={form.requesterPhone} onChange={(e) => set("requesterPhone", e.target.value)} className={inputCls} />
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="animate-fade-up">
                    <h2 className="text-2xl font-extrabold tracking-tight">
                      {form.bookingFor === "Self" ? c.step2TitleSelf : c.step2TitleFamily}
                    </h2>
                    <p className="mt-1.5 text-ink-soft">{form.bookingFor === "Self" ? c.step2TextSelf : c.step2TextFamily}</p>
                    <div className="mt-7 grid gap-5">
                      {form.bookingFor === "Family" && (
                        <div className="grid gap-5 sm:grid-cols-2">
                          <label className="block">
                            <span className={labelCls}>{c.firstName} *</span>
                            <input required value={form.patientFirstName} onChange={(e) => set("patientFirstName", e.target.value)} className={inputCls} />
                          </label>
                          <label className="block">
                            <span className={labelCls}>{c.lastName} *</span>
                            <input required value={form.patientLastName} onChange={(e) => set("patientLastName", e.target.value)} className={inputCls} />
                          </label>
                        </div>
                      )}
                      <div className="grid gap-5 sm:grid-cols-2">
                        <label className="block">
                          <span className={labelCls}>{c.city} *</span>
                          <input required value={form.patientCity} onChange={(e) => set("patientCity", e.target.value)} className={inputCls} placeholder="e.g. Marbella" />
                        </label>
                        <label className="block">
                          <span className={labelCls}>{c.region}</span>
                          <select value={form.region} onChange={(e) => set("region", e.target.value)} className={inputCls}>
                            {REGIONS.map((r) => (
                              <option key={r.slug}>{r.name}</option>
                            ))}
                            <option value={OTHER_AREA}>{c.regionOther}</option>
                          </select>
                        </label>
                      </div>
                      {isLiveInOutsideAreas(form.careType, form.region) && (
                        <p className="mt-4 rounded-2xl bg-red-soft px-4 py-3 text-[15px] font-semibold text-red-deep">{c.liveInNote}</p>
                      )}
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="animate-fade-up">
                    <h2 className="text-2xl font-extrabold tracking-tight">{c.step3Title}</h2>
                    <p className="mt-1.5 text-ink-soft">{c.step3Text}</p>
                    <div className="mt-7 grid gap-4 sm:grid-cols-2">
                      {c.careTypes.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => set("careType", t.id)}
                          className={`flex items-center gap-4 rounded-2xl border-2 p-5 text-left transition-all ${
                            form.careType === t.id
                              ? "border-red bg-red-soft ring-4 ring-red-soft"
                              : "border-line bg-white hover:border-red-tint"
                          }`}
                        >
                          <span className={`flex h-12 w-12 flex-none items-center justify-center rounded-xl ${form.careType === t.id ? "bg-white" : "bg-red-soft"}`}>
                            <t.icon className="h-5.5 w-5.5 h-[22px] w-[22px] text-red" strokeWidth={1.8} />
                          </span>
                          <span className="flex-1">
                            <span className={`block text-[15px] font-bold ${form.careType === t.id ? "text-red-dark" : "text-ink"}`}>{t.title}</span>
                            <span className="mt-0.5 block text-[12.5px] leading-snug text-ink-mute">{t.desc}</span>
                          </span>
                          {form.careType === t.id && <CheckCircle2 className="h-5 w-5 flex-none text-red" />}
                        </button>
                      ))}
                    </div>
                    {isLiveInOutsideAreas(form.careType, form.region) && (
                      <p className="mt-5 rounded-2xl bg-red-soft px-4 py-3 text-[15px] font-semibold text-red-deep">{c.liveInNote}</p>
                    )}
                    <label className="mt-7 block sm:max-w-xs">
                      <span className={labelCls}>{c.startDate} *</span>
                      <input type="date" required value={form.preferredStartDate} onChange={(e) => set("preferredStartDate", e.target.value)} className={inputCls} />
                    </label>
                  </div>
                )}

                {step === 4 && (
                  <div className="animate-fade-up">
                    <h2 className="text-2xl font-extrabold tracking-tight">{c.step4Title}</h2>
                    <p className="mt-1.5 text-ink-soft">{c.step4Text}</p>
                    <textarea
                      rows={7}
                      required
                      value={form.situation}
                      onChange={(e) => set("situation", e.target.value)}
                      placeholder={c.situationPlaceholder}
                      className={`${inputCls} mt-7 resize-none`}
                    />
                    <label className="mt-5 flex items-start gap-3">
                      <input
                        type="checkbox"
                        required
                        checked={form.consent}
                        onChange={(e) => set("consent", e.target.checked)}
                        className="mt-1 h-4 w-4 rounded border-line accent-[#E74C3C]"
                      />
                      <span className="text-sm leading-relaxed text-ink-mute">{c.consent} <Link to="/legal/privacy" target="_blank" className="font-semibold underline">{language === "es" ? "Política de privacidad" : "Privacy policy"}</Link></span>
                    </label>
                    {error && <p className="mt-4 text-sm font-semibold text-red-deep">{error}</p>}
                  </div>
                )}

                {/* Nav buttons */}
                <div className="mt-9 flex items-center justify-between border-t border-line pt-6">
                  {step > 1 ? (
                    <button type="button" onClick={prev} className="inline-flex items-center gap-2 text-sm font-bold text-ink-mute transition-colors hover:text-ink">
                      <ArrowLeft className="h-4 w-4" /> {c.back}
                    </button>
                  ) : (
                    <span />
                  )}
                  {step < 4 ? (
                    <button
                      type="submit"
                      disabled={step === 3 && !form.careType}
                      className="inline-flex items-center gap-2.5 rounded-2xl bg-red-dark px-7 py-3.5 text-[15px] font-bold text-white shadow-red transition-all hover:-translate-y-0.5 hover:bg-red-deep disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {c.continue} <ArrowRight className="h-[18px] w-[18px]" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2.5 rounded-2xl bg-red-dark px-7 py-3.5 text-[15px] font-bold text-white shadow-red transition-all hover:-translate-y-0.5 hover:bg-red-deep disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-[18px] w-[18px] animate-spin" /> {c.sending}
                        </>
                      ) : (
                        <>
                          <CalendarCheck className="h-[18px] w-[18px]" /> {c.submit}
                        </>
                      )}
                    </button>
                  )}
                </div>
              </form>

              {/* Call card */}
              <a
                href={BRAND.phone1Href}
                className="mx-auto mt-8 flex max-w-md items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft transition-colors hover:border-red-tint"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-red-soft">
                  <Phone className="h-5 w-5 text-red" />
                </span>
                <span>
                  <span className="block text-sm font-bold uppercase tracking-[0.12em] text-ink-mute">{c.callCard}</span>
                  <span className="block font-bold">{BRAND.phone1} · 24/7</span>
                </span>
              </a>
            </>
          )}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
