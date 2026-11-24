import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, Loader2, Phone } from "lucide-react";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";
import { PublicNav, PublicFooter, REGIONS, BRAND } from "../components/public/PublicShell";
import { CARE_TYPES, CareTypeId, OTHER_AREA, isLiveInOutsideAreas, isPricedRegion } from "../config/rates";

const copy = {
  en: {
    eyebrow: "Prices",
    title: "Get your prices",
    text: "Tell us who needs care and what kind. Your prices open straight away, and we send a copy to your email.",
    points: [
      "No obligation. Look at your prices and decide in your own time.",
      "Your details are used only for your care enquiry, never sold or shared.",
      "Your lead nurse confirms the exact price after a visit at home.",
    ],
    callPrompt: "Rather talk? Call",
    careLegend: "1. What kind of care?",
    forLabel: "2. Care is for",
    forOptions: ["A relative", "Me", "A friend or neighbour"],
    areaLabel: "Area",
    areaOther: "Somewhere else in Spain",
    townLabel: "Town or village (optional)",
    liveInNote: "Live-in care is available anywhere in Spain. Outside our areas there are extra costs, which we agree with you before anything starts.",
    areaComingSoonSuffix: "(opening soon)",
    whenLabel: "When should care start?",
    whenOptions: ["As soon as possible", "Within a month", "Later, I'm planning ahead"],
    contactLegend: "3. Where should we send your prices?",
    name: "Your name",
    email: "Email",
    phone: "Phone",
    consentPrivacy: "I accept the privacy policy (RGPD).",
    consentHealth: "I agree that Angels may hold health information relevant to this enquiry.",
    consentContact: "I agree that Angels may contact me about this enquiry, by phone, email or text.",
    submit: "Show my prices",
    sending: "Sending…",
    error: "We couldn't save your enquiry just now. Please try again, or call us on",
  },
  es: {
    eyebrow: "Precios",
    title: "Consigue tus precios",
    text: "Cuéntanos quién necesita cuidados y de qué tipo. Tus precios se abren al momento y te enviamos una copia por email.",
    points: [
      "Sin compromiso. Mira tus precios y decide con calma.",
      "Tus datos se usan solo para tu consulta de cuidados, nunca se venden ni comparten.",
      "Tu enfermera referente confirma el precio exacto tras una visita a domicilio.",
    ],
    callPrompt: "¿Prefieres hablar? Llama al",
    careLegend: "1. ¿Qué tipo de cuidados?",
    forLabel: "2. Los cuidados son para",
    forOptions: ["Un familiar", "Mí", "Un amigo o vecino"],
    areaLabel: "Área",
    areaOther: "Otro lugar de España",
    townLabel: "Localidad (opcional)",
    liveInNote: "El cuidado interno está disponible en cualquier lugar de España. Fuera de nuestras zonas hay costes adicionales, que acordamos contigo antes de empezar.",
    areaComingSoonSuffix: "(próxima apertura)",
    whenLabel: "¿Cuándo deberían empezar los cuidados?",
    whenOptions: ["Lo antes posible", "En un mes", "Más adelante, estoy planificando"],
    contactLegend: "3. ¿Dónde enviamos tus precios?",
    name: "Tu nombre",
    email: "Email",
    phone: "Teléfono",
    consentPrivacy: "Acepto la política de privacidad (RGPD).",
    consentHealth: "Acepto que Angels guarde información de salud relevante para esta consulta.",
    consentContact: "Acepto que Angels me contacte sobre esta consulta, por teléfono, email o SMS.",
    submit: "Ver mis precios",
    sending: "Enviando…",
    error: "No hemos podido guardar tu consulta. Inténtalo de nuevo o llámanos al",
  },
};

const inputCls =
  "w-full rounded-xl border border-line bg-page px-4 py-3 text-[15px] outline-none transition-colors focus:border-red focus:bg-white focus:ring-2 focus:ring-red-soft";
const labelCls = "mb-1.5 block text-sm font-semibold text-ink-soft";

export default function GetPrices() {
  const { language } = useLanguage();
  const c = copy[language];
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    careType: "home-help" as CareTypeId,
    careForWhom: c.forOptions[0],
    area: REGIONS[0].name,
    town: "",
    when: c.whenOptions[0],
    fullName: "",
    email: "",
    phone: "",
    consentPrivacy: false,
    consentHealth: false,
    consentContact: false,
  });
  const set = (k: string, v: unknown) => setForm((p) => ({ ...p, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await api.priceRequest.create(form as unknown as Record<string, unknown>);
      navigate("/prices", { state: { ...form } });
    } catch {
      setError(c.error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-warm text-ink">
      <PublicNav />

      <section id="prices" className="bg-warm py-16 lg:py-26">
        <div className="mx-auto grid max-w-7xl gap-14 px-4 sm:px-6 lg:grid-cols-[1fr_1fr] lg:px-8">
          <div className="flex flex-col gap-5">
            <span className="inline-flex w-fit items-center rounded-full bg-red-soft px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-red-dark">
              {c.eyebrow}
            </span>
            <h1 className="text-4xl font-extrabold tracking-[-0.03em] text-ink sm:text-5xl">{c.title}</h1>
            <p className="text-lg leading-relaxed text-ink-soft">{c.text}</p>
            <ul className="mt-2 flex flex-col gap-3.5">
              {c.points.map((p) => (
                <li key={p} className="flex items-start gap-3 text-[15px] leading-relaxed text-ink-soft">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-red-dark" />
                  {p}
                </li>
              ))}
            </ul>
            <div className="mt-2 border-t border-line pt-5 text-[15px]">
              {c.callPrompt}{" "}
              <a href={BRAND.phone1Href} className="font-bold text-red-dark">
                {BRAND.phone1}
              </a>
            </div>
          </div>

          <form onSubmit={submit} className="flex flex-col gap-5 rounded-[26px] border border-line bg-white p-7 shadow-lift sm:p-9">
            <fieldset className="flex flex-col gap-2.5 border-0 p-0 m-0">
              <legend className="mb-1 text-sm font-semibold text-ink">{c.careLegend}</legend>
              {CARE_TYPES.map((ct) => (
                <label
                  key={ct.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3.5 transition-colors ${
                    form.careType === ct.id ? "border-2 border-red-dark bg-red-soft" : "border-line bg-white hover:border-red-tint"
                  }`}
                >
                  <input
                    type="radio"
                    name="careType"
                    className="mt-0.5 h-5 w-5 flex-none accent-[#C93B2C]"
                    checked={form.careType === ct.id}
                    onChange={() => set("careType", ct.id)}
                  />
                  <span className="flex flex-col gap-0.5">
                    <span className="text-[15px] font-semibold text-ink">{ct[language].title}</span>
                    <span className="text-sm text-ink-soft">{ct[language].text}</span>
                  </span>
                </label>
              ))}
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className={labelCls}>{c.forLabel}</span>
                <select value={form.careForWhom} onChange={(e) => set("careForWhom", e.target.value)} className={inputCls}>
                  {c.forOptions.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className={labelCls}>{c.areaLabel}</span>
                <select value={form.area} onChange={(e) => set("area", e.target.value)} className={inputCls}>
                  {REGIONS.map((r) => (
                    <option key={r.slug} value={r.name}>
                      {r.name}
                      {r.status === "comingSoon" ? ` ${c.areaComingSoonSuffix}` : ""}
                    </option>
                  ))}
                  <option value={OTHER_AREA}>{c.areaOther}</option>
                </select>
              </label>
            </div>

            {!isPricedRegion(form.area) && (
              <label className="block">
                <span className={labelCls}>{c.townLabel}</span>
                <input value={form.town} onChange={(e) => set("town", e.target.value)} className={inputCls} autoComplete="address-level2" />
              </label>
            )}
            {isLiveInOutsideAreas(form.careType, form.area) && (
              <p className="rounded-2xl bg-red-soft px-4 py-3 text-[15px] font-semibold text-red-deep">{c.liveInNote}</p>
            )}

            <label className="block">
              <span className={labelCls}>{c.whenLabel}</span>
              <select value={form.when} onChange={(e) => set("when", e.target.value)} className={inputCls}>
                {c.whenOptions.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>

            <div className="flex flex-col gap-4 border-t border-line pt-5">
              <span className="text-sm font-semibold text-ink">{c.contactLegend}</span>
              <label className="block">
                <span className={labelCls}>{c.name} *</span>
                <input required value={form.fullName} onChange={(e) => set("fullName", e.target.value)} className={inputCls} autoComplete="name" />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className={labelCls}>{c.email} *</span>
                  <input required type="email" value={form.email} onChange={(e) => set("email", e.target.value)} className={inputCls} autoComplete="email" />
                </label>
                <label className="block">
                  <span className={labelCls}>{c.phone} *</span>
                  <input required type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} className={inputCls} autoComplete="tel" />
                </label>
              </div>
            </div>

            <label className="flex items-start gap-3">
              <input required type="checkbox" checked={form.consentPrivacy} onChange={(e) => set("consentPrivacy", e.target.checked)} className="mt-1 h-4 w-4 flex-none rounded border-line accent-[#C93B2C]" />
              <span className="text-sm leading-relaxed text-ink-mute">{c.consentPrivacy} <Link to="/legal/privacy" target="_blank" className="font-semibold underline">{language === "es" ? "Política de privacidad" : "Privacy policy"}</Link></span>
            </label>
            <label className="flex items-start gap-3">
              <input required type="checkbox" checked={form.consentHealth} onChange={(e) => set("consentHealth", e.target.checked)} className="mt-1 h-4 w-4 flex-none rounded border-line accent-[#C93B2C]" />
              <span className="text-sm leading-relaxed text-ink-mute">{c.consentHealth}</span>
            </label>
            <label className="flex items-start gap-3">
              <input required type="checkbox" checked={form.consentContact} onChange={(e) => set("consentContact", e.target.checked)} className="mt-1 h-4 w-4 flex-none rounded border-line accent-[#C93B2C]" />
              <span className="text-sm leading-relaxed text-ink-mute">{c.consentContact}</span>
            </label>

            {error && (
              <p className="flex items-center gap-2 text-sm font-semibold text-red-deep">
                {error}{" "}
                <a href={BRAND.phone1Href} className="inline-flex items-center gap-1.5 underline">
                  <Phone className="h-3.5 w-3.5" /> {BRAND.phone1}
                </a>
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[56px] items-center justify-center gap-2.5 rounded-2xl bg-red-dark px-7 text-[17px] font-semibold text-white shadow-red transition-all hover:-translate-y-0.5 hover:bg-red-deep disabled:opacity-60"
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
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
