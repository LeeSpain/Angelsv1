import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowLeft, CheckCircle2, Loader2, HeartHandshake, GraduationCap, FileCheck } from "lucide-react";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";
import Seo from "../components/Seo";
import { PublicNav, PublicFooter, REGIONS } from "../components/public/PublicShell";

const copy = {
  en: {
    seoTitle: "Nursing and carer jobs in southern Spain | Angels Nursing Care",
    seoDesc: "Nurse, carer and care coordinator roles across the Costa del Sol, Blanca, Almería and Cálida. Fair pay, small caseloads, paid training and full TIE/NIE support.",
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
      availability: "Availability",
      availabilityOptions: ["Full-time", "Part-time", "Flexible", "Live-in"],
      car: "Own car & driving licence?",
      carOptions: ["Yes", "No"],
      experienceRange: "Years of experience",
      experienceRangeOptions: ["Less than 1 year", "1–3 years", "3–5 years", "5+ years"],
      qualifications: "Qualifications / certificates",
      qualificationsPlaceholder: "e.g. Registered Nurse, NVQ Level 3, SVQ, Auxiliar de Enfermería…",
      cvNote: "After vetting, we'll email you a secure link to upload your CV and certificates.",
      experience: "Tell us about your experience",
      experiencePlaceholder: "Settings you've worked in, languages you speak, what kind of care you love doing…",
      consent: "I agree to Angels Nursing Care storing my details for recruitment purposes (RGPD).",
      privacyLink: "Read the privacy policy",
      submit: "Send my application",
      sending: "Sending…",
      sentTitle: "Application received — thank you.",
      sentText: "Our recruitment team reviews every application personally and will reply within a few working days.",
      back: "Back to home",
      error: "Something went wrong. Please try again.",
    },
  },
  es: {
    seoTitle: "Empleo de enfermería y cuidados en el sur de España | Angels Nursing Care",
    seoDesc: "Puestos de enfermera, cuidador y coordinador en la Costa del Sol, Blanca, Almería y Cálida. Salario justo, carga razonable, formación pagada y ayuda con el TIE/NIE.",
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
      availability: "Disponibilidad",
      availabilityOptions: ["Jornada completa", "Media jornada", "Flexible", "Interna"],
      car: "¿Coche propio y carnet de conducir?",
      carOptions: ["Sí", "No"],
      experienceRange: "Años de experiencia",
      experienceRangeOptions: ["Menos de 1 año", "1–3 años", "3–5 años", "5+ años"],
      qualifications: "Titulaciones / certificados",
      qualificationsPlaceholder: "p. ej. Enfermera titulada, Auxiliar de Enfermería, SVQ…",
      cvNote: "Tras la verificación, te enviaremos por email un enlace seguro para subir tu CV y certificados.",
      experience: "Cuéntanos tu experiencia",
      experiencePlaceholder: "Entornos en los que has trabajado, idiomas, qué tipo de cuidados te gusta hacer…",
      consent: "Acepto que Angels Nursing Care guarde mis datos para el proceso de selección (RGPD).",
      privacyLink: "Leer la política de privacidad",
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
    availability: f.availabilityOptions[0],
    hasCar: f.carOptions[0],
    experienceRange: f.experienceRangeOptions[1],
    qualifications: "",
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
      <Seo title={c.seoTitle} description={c.seoDesc} path={"/careers/apply"} />


      <main id="main">
      <section className="mx-auto grid max-w-7xl gap-14 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:py-24">
        <div>
          <p className="inline-flex items-center rounded-full bg-red-soft px-4 py-2 text-[11.5px] font-bold uppercase tracking-[0.2em] text-red-deep">{c.eyebrow}</p>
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
                          ? "border-red bg-red-soft text-red-deep"
                          : "border-line bg-page text-ink-soft hover:border-red-tint"
                      }`}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{f.availability}</span>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {f.availabilityOptions.map((o) => (
                    <button
                      key={o}
                      type="button"
                      onClick={() => set("availability", o)}
                      className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                        form.availability === o
                          ? "border-red bg-red-soft text-red-deep"
                          : "border-line bg-page text-ink-soft hover:border-red-tint"
                      }`}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{f.car}</span>
                <div className="grid grid-cols-2 gap-2.5">
                  {f.carOptions.map((o) => (
                    <button
                      key={o}
                      type="button"
                      onClick={() => set("hasCar", o)}
                      className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                        form.hasCar === o
                          ? "border-red bg-red-soft text-red-deep"
                          : "border-line bg-page text-ink-soft hover:border-red-tint"
                      }`}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{f.experienceRange}</span>
                <select value={form.experienceRange} onChange={(e) => set("experienceRange", e.target.value)} className={inputCls}>
                  {f.experienceRangeOptions.map((o) => <option key={o}>{o}</option>)}
                </select>
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-medium text-ink-soft">{f.qualifications}</span>
                <input value={form.qualifications} onChange={(e) => set("qualifications", e.target.value)} placeholder={f.qualificationsPlaceholder} className={inputCls} />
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
                <span className="text-sm leading-relaxed text-ink-mute">
                  {f.consent}{" "}
                  <Link to="/privacy" className="font-semibold text-red-dark underline underline-offset-2 hover:text-red-deep">
                    {f.privacyLink}
                  </Link>
                </span>
              </label>
              <p className="flex items-start gap-2 rounded-xl bg-page p-3.5 text-[13px] leading-relaxed text-ink-mute sm:col-span-2">
                <FileCheck className="mt-0.5 h-4 w-4 flex-none text-red" /> {f.cvNote}
              </p>
              {error && <p className="text-sm font-medium text-red-deep sm:col-span-2">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-red-dark px-7 py-3.5 text-base font-semibold text-white shadow-soft transition-all hover:bg-red-deep hover:shadow-lift disabled:opacity-60 sm:col-span-2"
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
      </main>


      <PublicFooter />
    </div>
  );
}
