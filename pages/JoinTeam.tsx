import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";
import { PublicNav, PublicFooter, REGIONS, BRAND } from "../components/public/PublicShell";
import { OPEN_ROLES, RECRUITMENT_RETENTION_MONTHS, RoleId, routeApplication } from "../config/recruitment";

const LANGUAGE_OPTIONS = ["English", "Spanish", "Dutch", "German", "Other"];

const copy = {
  en: {
    back: "Back to careers",
    title1: "Tell us about",
    titleAccent: "you.",
    text: "Five minutes. A lead nurse reads every application, and you will hear back.",
    name: "Your full name",
    phone: "Mobile phone",
    email: "Email",
    areaLabel: "Where do you live or want to work?",
    areaOther: "Somewhere else",
    areaComingSoonSuffix: "(opening soon)",
    roleLabel: "Which role?",
    roleNotSure: "Not sure yet",
    languagesLegend: "Languages you can work in",
    qualLabel: "Your qualifications",
    qualOptions: ["Nursing degree, registered", "Auxiliar de enfermería or similar", "Social care certificate (SAD / Dependencia)", "Experience, no certificate yet", "Other"],
    rightLabel: "Do you have the right to work in Spain?",
    rightOptions: ["Yes", "I need to arrange it", "I would like to talk about it"],
    whenLegend: "When can you work?",
    whenOptions: ["Weekdays", "Weekends", "Nights", "Live-in weeks"],
    noteLabel: "Tell us a little about you (optional)",
    consentRequired: "I agree that Angels may use these details to process my application for this vacancy.",
    consentFutureVacancies: (months: number) => `I would also like Angels to keep my details for ${months} months to consider me for future vacancies.`,
    submit: "Send my application",
    sending: "Sending…",
    cvNote: "You can attach your CV and documents later, once we have spoken. We never ask for bank details at this stage.",
    routingTitle: "Where your application goes",
    routingText: "The area you choose decides who reads it.",
    routingOffice: "Nicki and Tracy",
    talkFirstTitle: "Prefer to talk first?",
    talkFirstText: "Call",
    error: "Something went wrong sending your application. Please try again, or call us.",
    sentPrefix: "Thank you,",
    sentTitleLeadNurse: (area: string) => `We have it. Your application has gone to the lead nurse for ${area}, [name]. We will reply within two working days. You can check where it has reached at any time.`,
    sentTitleOffice: "We have it. Your application has gone to Nicki and Tracy in the office. We will reply within two working days. You can check where it has reached at any time.",
    backToCareers: "Back to careers",
    askQuestion: "Ask a question",
  },
  es: {
    back: "Volver a empleo",
    title1: "Cuéntanos sobre",
    titleAccent: "ti.",
    text: "Cinco minutos. Una enfermera referente lee cada solicitud, y tendrás respuesta.",
    name: "Tu nombre completo",
    phone: "Móvil",
    email: "Email",
    areaLabel: "¿Dónde vives o quieres trabajar?",
    areaOther: "Otro lugar",
    areaComingSoonSuffix: "(próxima apertura)",
    roleLabel: "¿Qué puesto?",
    roleNotSure: "Todavía no lo sé",
    languagesLegend: "Idiomas en los que puedes trabajar",
    qualLabel: "Tus titulaciones",
    qualOptions: ["Grado en Enfermería, colegiado/a", "Auxiliar de enfermería o similar", "Certificado de atención sociosanitaria (SAD / Dependencia)", "Experiencia, sin certificado todavía", "Otro"],
    rightLabel: "¿Tienes permiso de trabajo en España?",
    rightOptions: ["Sí", "Necesito tramitarlo", "Me gustaría hablarlo"],
    whenLegend: "¿Cuándo puedes trabajar?",
    whenOptions: ["Entre semana", "Fines de semana", "Noches", "Semanas internas"],
    noteLabel: "Cuéntanos un poco sobre ti (opcional)",
    consentRequired: "Acepto que Angels use estos datos para tramitar mi solicitud para este puesto.",
    consentFutureVacancies: (months: number) => `También me gustaría que Angels conservara mis datos durante ${months} meses para futuras vacantes.`,
    submit: "Enviar mi solicitud",
    sending: "Enviando…",
    cvNote: "Podrás adjuntar tu CV y documentos más adelante, una vez hayamos hablado. Nunca pedimos datos bancarios en esta fase.",
    routingTitle: "Dónde llega tu solicitud",
    routingText: "La zona que elijas decide quién la lee.",
    routingOffice: "Nicki y Tracy",
    talkFirstTitle: "¿Prefieres hablar primero?",
    talkFirstText: "Llama al",
    error: "Algo salió mal al enviar tu solicitud. Inténtalo de nuevo o llámanos.",
    sentPrefix: "Gracias,",
    sentTitleLeadNurse: (area: string) => `La tenemos. Tu solicitud ha llegado a la enfermera referente de ${area}, [nombre]. Te responderemos en un plazo de dos días laborables. Puedes ver en qué punto está cuando quieras.`,
    sentTitleOffice: "La tenemos. Tu solicitud ha llegado a Nicki y Tracy en la oficina. Te responderemos en un plazo de dos días laborables. Puedes ver en qué punto está cuando quieras.",
    backToCareers: "Volver a empleo",
    askQuestion: "Hacer una pregunta",
  },
};

const inputCls =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-[15px] outline-none transition-colors focus:border-red focus:ring-2 focus:ring-red-soft";
const labelCls = "mb-1.5 block text-sm font-semibold text-ink-soft";

export default function JoinTeam() {
  const { language } = useLanguage();
  const c = copy[language];
  const location = useLocation();
  const presetState = location.state as { role?: RoleId; area?: string } | null;
  const presetRole = presetState?.role;
  const presetArea = presetState?.area;
  const validPresetArea = presetArea && [...REGIONS.map((r) => r.name), "Somewhere else"].includes(presetArea) ? presetArea : undefined;

  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [routedTo, setRoutedTo] = useState<{ routeTo: "lead_nurse" | "office"; area: string } | null>(null);

  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    email: "",
    area: validPresetArea || REGIONS[0].name,
    role: (presetRole as string) || OPEN_ROLES[0].id,
    languages: ["English", "Spanish"] as string[],
    qualification: c.qualOptions[0],
    rightToWork: c.rightOptions[0],
    availability: ["Weekdays"] as string[],
    note: "",
    consentApplication: false,
    consentFutureVacancies: false,
  });
  const set = (k: string, v: unknown) => setForm((p) => ({ ...p, [k]: v }));
  const toggle = (key: "languages" | "availability", value: string) =>
    setForm((p) => ({ ...p, [key]: p[key].includes(value) ? p[key].filter((v) => v !== value) : [...p[key], value] }));

  const firstName = form.fullName.split(" ")[0] || "";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const routing = routeApplication(form.area);
      await api.application.create({ ...form, routeTo: routing.routeTo, leadNurseName: routing.leadNurseName });
      setRoutedTo({ routeTo: routing.routeTo, area: form.area });
      setSent(true);
      window.scrollTo({ top: 0 });
    } catch {
      setError(c.error);
    } finally {
      setSubmitting(false);
    }
  };

  if (sent && routedTo) {
    return (
      <div className="min-h-screen bg-white text-ink">
        <PublicNav />
        <section className="bg-warm py-16 lg:py-24">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div className="flex flex-col items-start gap-5">
              <span className="inline-flex items-center rounded-full bg-red-soft px-3.5 py-1.5 text-xs font-bold text-red-deep">
                {language === "en" ? "What you see after you press Send" : "Lo que ves tras pulsar Enviar"}
              </span>
              <h1 className="text-4xl font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-6xl">
                {c.sentPrefix} <em className="font-display font-medium italic text-red">{firstName || "—"}.</em>
              </h1>
              <p className="max-w-lg text-lg leading-relaxed text-ink-soft">
                {routedTo.routeTo === "lead_nurse" ? c.sentTitleLeadNurse(routedTo.area) : c.sentTitleOffice}
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/careers" className="inline-flex min-h-[56px] items-center gap-2 rounded-2xl border-[1.5px] border-ink-mute px-7 text-[17px] font-semibold text-ink">
                  <ArrowLeft className="h-4 w-4" /> {c.backToCareers}
                </Link>
                <Link to="/careers/application" className="inline-flex min-h-[56px] items-center rounded-2xl bg-red-dark px-7 text-[17px] font-bold text-white hover:bg-red-deep">
                  {language === "en" ? "Where is my application?" : "¿Cómo va mi candidatura?"}
                </Link>
                <Link to="/ask-angels" className="inline-flex min-h-[56px] items-center rounded-2xl border-[1.5px] border-ink-mute px-7 text-[17px] font-semibold text-ink">
                  {c.askQuestion}
                </Link>
              </div>
            </div>
            <div className="flex flex-col gap-3 rounded-[26px] bg-white p-8 shadow-lift">
              <CheckCircle2 className="h-9 w-9 text-red-dark" />
              <span className="text-sm font-bold text-ink-mute">
                {language === "en" ? "Email you receive" : "Email que recibes"}
              </span>
              <span className="text-xl font-bold">
                {language === "en" ? `We have your application, ${firstName || ""}` : `Tenemos tu solicitud, ${firstName || ""}`}
              </span>
              <p className="text-[15px] leading-relaxed text-ink-soft">
                {routedTo.routeTo === "lead_nurse" ? c.sentTitleLeadNurse(routedTo.area) : c.sentTitleOffice}
              </p>
            </div>
          </div>
        </section>
        <PublicFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-ink">
      <PublicNav />

      <section className="bg-warm py-14">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 sm:px-6 lg:px-8">
          <Link to="/careers" className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-ink hover:text-red-dark">
            <ArrowLeft className="h-4 w-4" /> {c.back}
          </Link>
          <h1 className="text-5xl font-extrabold tracking-[-0.04em] sm:text-7xl">
            {c.title1} <em className="font-display font-medium italic text-red">{c.titleAccent}</em>
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-ink-soft">{c.text}</p>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto grid max-w-7xl gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <form onSubmit={submit} className="flex flex-col gap-5 rounded-2xl bg-page p-7 sm:p-9">
            <label className="block">
              <span className={labelCls}>{c.name} *</span>
              <input required value={form.fullName} onChange={(e) => set("fullName", e.target.value)} className={inputCls} autoComplete="name" />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className={labelCls}>{c.phone} *</span>
                <input required type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} className={inputCls} autoComplete="tel" />
              </label>
              <label className="block">
                <span className={labelCls}>{c.email} *</span>
                <input required type="email" value={form.email} onChange={(e) => set("email", e.target.value)} className={inputCls} autoComplete="email" />
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className={labelCls}>{c.areaLabel}</span>
                <select value={form.area} onChange={(e) => set("area", e.target.value)} className={inputCls}>
                  {REGIONS.map((r) => (
                    <option key={r.slug} value={r.name}>
                      {r.name}
                      {r.status === "comingSoon" ? ` ${c.areaComingSoonSuffix}` : ""}
                    </option>
                  ))}
                  <option value="Somewhere else">{c.areaOther}</option>
                </select>
              </label>
              <label className="block">
                <span className={labelCls}>{c.roleLabel}</span>
                <select value={form.role} onChange={(e) => set("role", e.target.value)} className={inputCls}>
                  {OPEN_ROLES.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r[language].title}
                    </option>
                  ))}
                  <option value="not-sure">{c.roleNotSure}</option>
                </select>
              </label>
            </div>

            <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
              <legend className="mb-1 text-sm font-semibold text-ink">{c.languagesLegend}</legend>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {LANGUAGE_OPTIONS.map((lng) => (
                  <label key={lng} className="flex items-center gap-2.5">
                    <input type="checkbox" checked={form.languages.includes(lng)} onChange={() => toggle("languages", lng)} className="h-[22px] w-[22px] flex-none accent-[#C93B2C]" />
                    <span className="text-[15px]">{lng}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="block">
              <span className={labelCls}>{c.qualLabel}</span>
              <select value={form.qualification} onChange={(e) => set("qualification", e.target.value)} className={inputCls}>
                {c.qualOptions.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className={labelCls}>{c.rightLabel}</span>
              <select value={form.rightToWork} onChange={(e) => set("rightToWork", e.target.value)} className={inputCls}>
                {c.rightOptions.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>

            <fieldset className="m-0 flex flex-col gap-2.5 border-0 p-0">
              <legend className="mb-1 text-sm font-semibold text-ink">{c.whenLegend}</legend>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {c.whenOptions.map((o) => (
                  <label key={o} className="flex items-center gap-2.5">
                    <input type="checkbox" checked={form.availability.includes(o)} onChange={() => toggle("availability", o)} className="h-[22px] w-[22px] flex-none accent-[#C93B2C]" />
                    <span className="text-[15px]">{o}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="block">
              <span className={labelCls}>{c.noteLabel}</span>
              <textarea rows={4} value={form.note} onChange={(e) => set("note", e.target.value)} className={`${inputCls} resize-none`} />
            </label>

            <label className="flex items-start gap-3">
              <input
                required
                type="checkbox"
                checked={form.consentApplication}
                onChange={(e) => set("consentApplication", e.target.checked)}
                className="mt-1 h-[22px] w-[22px] flex-none accent-[#C93B2C]"
              />
              <span className="text-sm leading-relaxed text-ink-mute">{c.consentRequired} <Link to="/legal/privacy" target="_blank" className="font-semibold underline">{language === "es" ? "Política de privacidad" : "Privacy policy"}</Link></span>
            </label>
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={form.consentFutureVacancies}
                onChange={(e) => set("consentFutureVacancies", e.target.checked)}
                className="mt-1 h-[22px] w-[22px] flex-none accent-[#C93B2C]"
              />
              <span className="text-sm leading-relaxed text-ink-mute">{c.consentFutureVacancies(RECRUITMENT_RETENTION_MONTHS)}</span>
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
            <p className="text-sm text-ink-mute">{c.cvNote}</p>
          </form>

          <div className="flex flex-col gap-7">
            <div className="flex flex-col gap-2.5">
              <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">{c.routingTitle}</h2>
              <p className="text-lg leading-relaxed text-ink-soft">{c.routingText}</p>
            </div>
            <ul className="flex flex-col">
              {REGIONS.filter((r) => r.status === "live").map((r) => (
                <li key={r.slug} className="flex items-center justify-between gap-4 border-t border-line py-3.5 text-[17px]">
                  <span className="font-bold">{r.name}</span>
                  <span className="text-ink-soft">[{language === "en" ? "Lead nurse name" : "Nombre de la enfermera referente"}]</span>
                </li>
              ))}
              <li className="flex items-center justify-between gap-4 border-y border-line py-3.5 text-[17px]">
                <span className="font-bold">{language === "en" ? "Anywhere else" : "Cualquier otro lugar"}</span>
                <span className="text-ink-soft">{c.routingOffice}</span>
              </li>
            </ul>
            <div className="flex flex-col gap-2 rounded-2xl bg-red-soft p-6">
              <span className="text-lg font-bold">{c.talkFirstTitle}</span>
              <span className="text-[15px] leading-relaxed text-ink">
                {c.talkFirstText}{" "}
                <a href={BRAND.phone1Href} className="font-bold text-red-deep">
                  {BRAND.phone1}
                </a>
                . <Link to="/ask-angels" className="font-bold text-red-deep">Ask Angels</Link>
              </span>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
