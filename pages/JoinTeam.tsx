import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, CheckCircle2, Loader2, HeartHandshake, GraduationCap, FileCheck } from "lucide-react";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";
import { PublicNav, PublicFooter, REGIONS } from "../components/public/PublicShell";

const copy = {
  en: {
    eyebrow: "Careers at Angels",
    title: "Do the work you trained for — by the sea.",
    text: "We hire nurses, carers and care coordinators across Spain's southern coast. Fair pay, small caseloads, real clinical support, and full help with TIE/NIE paperwork.",
    perks: [
      { icon: HeartHandshake, title: "Small caseloads", text: "Time to actually care — never back-to-back 15-minute calls." },
      { icon: GraduationCap, title: "Paid training", text: "Ongoing clinical training and dementia-care certification." },
      { icon: FileCheck, title: "Paperwork support", text: "TIE/NIE, homologación and registration — we help with all of it." },
    ],
    form: {
      name: "Full name",
      email: "Email",
      phone: "Phone",
      role: "Role you're applying for",
      roleOptions: ["Registered Nurse (Enfermera/o)", "Care Assistant / Carer", "Live-in Carer", "Care Coordinator", "Physiotherapist", "Other"],
      region: "Preferred region",
      rightToWork: "Do you currently have the right to work in Spain?",
      rightToWorkOptions: ["Yes — EU citizen", "Yes — TIE/NIE holder", "In progress", "Not yet"],
      experience: "Tell us about your experience",
      experiencePlaceholder: "Years of experience, settings you've worked in, languages you speak…",
      consent: "I agree to Angels Nursing Care storing my details for recruitment purposes (RGPD).",
      submit: "Send my application",
      sending: "Sending…",
      sentTitle: "Application received — thank you.",
      sentText: "Our recruitment team reviews every application personally and will reply within a few working days.",
      back: "Back to home",
      error: "Something went wrong. Please try again.",
    },
  },
  es: {
    eyebrow: "Empleo en Angels",
    title: "Haz el trabajo para el que te formaste — junto al mar.",
    text: "Contratamos enfermeras, cuidadores y coordinadores en toda la costa sur de España. Salario justo, carga razonable, apoyo clínico real y ayuda completa con el TIE/NIE.",
    perks: [
      { icon: HeartHandshake, title: "Carga razonable", text: "Tiempo para cuidar de verdad — nunca visitas de 15 minutos encadenadas." },
      { icon: GraduationCap, title: "Formación pagada", text: "Formación clínica continua y certificación en cuidado de demencia." },
      { icon: FileCheck, title: "Ayuda con papeleo", text: "TIE/NIE, homologación y colegiación — te ayudamos con todo." },
    ],
    form: {
      name: "Nombre completo",
      email: "Email",
      phone: "Teléfono",
      role: "Puesto al que aplicas",
      roleOptions: ["Enfermera/o titulada/o", "Auxiliar / Cuidador/a", "Cuidador/a interno/a", "Coordinador/a de cuidados", "Fisioterapeuta", "Otro"],
      region: "Región preferida",
      rightToWork: "¿Tienes permiso de trabajo en España?",
      rightToWorkOptions: ["Sí — ciudadano UE", "Sí — con TIE/NIE", "En trámite", "Todavía no"],
      experience: "Cuéntanos tu experiencia",
      experiencePlaceholder: "Años de experiencia, entornos, idiomas…",
      consent: "Acepto que Angels Nursing Care guarde mis datos para el proceso de selección (RGPD).",
      submit: "Enviar mi candidatura",
      sending: "Enviando…",
      sentTitle: "Candidatura recibida — gracias.",
      sentText: "Nuestro equipo revisa cada candidatura personalmente y te responderá en pocos días laborables.",
      back: "Volver al inicio",
      error: "Algo salió mal. Inténtalo de nuevo.",
    },
  },
};

const inputCls =
  "w-full rounded-xl border border-line bg-page px-4 py-3 text-[15px] outline-none transition-colors focus:border-red focus:bg-white focus:ring-2 focus:ring-red-soft";

export default function JoinTeam() {
  const { language } = useLanguage();
  const c = copy[language];
  const f = c.form;

  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    role: f.roleOptions[0],
    region: "Costa del Sol",
    rightToWork: f.rightToWorkOptions[0],
    experience: "",
    consent: false,
  });
  const set = (k: string, v: unknown) => setForm((p) => ({ ...p, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await api.recruitment.apply(form as unknown as Record<string, unknown>);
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
            {c.perks.map((p) => (
              <div key={p.title} className="flex gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft">
                <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-red-soft">
                  <p.icon className="h-5 w-5 text-red" strokeWidth={1.7} />
                </span>
                <div>
                  <p className="font-semibold">{p.title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">{p.text}</p>
                </div>
              </div>
            ))}
          </div>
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
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{f.name} *</span>
                <input required value={form.fullName} onChange={(e) => set("fullName", e.target.value)} className={inputCls} />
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
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{f.role}</span>
                <select value={form.role} onChange={(e) => set("role", e.target.value)} className={inputCls}>
                  {f.roleOptions.map((o) => <option key={o}>{o}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{f.region}</span>
                <select value={form.region} onChange={(e) => set("region", e.target.value)} className={inputCls}>
                  {REGIONS.map((r) => <option key={r.slug}>{r.name}</option>)}
                </select>
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{f.rightToWork}</span>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {f.rightToWorkOptions.map((o) => (
                    <button
                      key={o}
                      type="button"
                      onClick={() => set("rightToWork", o)}
                      className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                        form.rightToWork === o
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
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{f.experience} *</span>
                <textarea
                  rows={5}
                  required
                  placeholder={f.experiencePlaceholder}
                  value={form.experience}
                  onChange={(e) => set("experience", e.target.value)}
                  className={`${inputCls} resize-none`}
                />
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
                  <>{f.submit} <ArrowRight className="h-[18px] w-[18px]" /></>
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
