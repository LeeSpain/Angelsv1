import React, { useState } from "react";
import { Link } from "react-router-dom";
import { PublicNav, PublicFooter, BRAND } from "../components/public/PublicShell";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";
import { JobApplication } from "../types";

/**
 * "Where is my application?" for someone who has applied on /careers/apply.
 * The applicant types the email they applied with and sees which step they have reached.
 * It shows nothing else about them and nothing about anyone else. Until the database exists
 * it can only find applications made on this same device, and the page says so.
 */

const STEPS = ["received", "read", "called", "meeting", "offered", "joining", "cleared"];

const copy = {
  en: {
    title: "Where is my application?", text: "Type the email address you applied with. We will show you which step you have reached.",
    email: "Email address", find: "Show my application", none: "We could not find an application with that email on this device.",
    noneHelp: "If you applied from another phone or computer, please call or email us and we will tell you where it has reached.",
    applied: "Applied", role: "Role", area: "Area", closedTitle: "This application is closed", closedText: "Thank you for applying. If you would like to know more, please call or email us.",
    steps: ["Received", "Read by the lead nurse", "First call", "Meet the team", "Offer", "Joining documents and contract", "Cleared to start"],
    now: "You are here", person: "A person reads every application and decides. Nothing is ranked or rejected automatically.",
    reply: "We aim to reply within two working days of receiving it.", apply: "Apply for a role", call: "Call us",
    device: "For now this page can only find applications made on this same device.",
  },
  es: {
    title: "¿Cómo va mi candidatura?", text: "Escribe el correo con el que te postulaste. Te mostraremos en qué paso estás.",
    email: "Correo electrónico", find: "Ver mi candidatura", none: "No hemos encontrado ninguna candidatura con ese correo en este dispositivo.",
    noneHelp: "Si te postulaste desde otro móvil u ordenador, llámanos o escríbenos y te diremos en qué punto está.",
    applied: "Recibida", role: "Puesto", area: "Zona", closedTitle: "Esta candidatura está cerrada", closedText: "Gracias por postularte. Si quieres saber más, llámanos o escríbenos.",
    steps: ["Recibida", "Leída por la enfermera responsable", "Primera llamada", "Conocer al equipo", "Oferta", "Documentos y contrato", "Lista para empezar"],
    now: "Estás aquí", person: "Una persona lee cada candidatura y decide. Nada se puntúa ni se rechaza automáticamente.",
    reply: "Intentamos responder en dos días laborables desde que la recibimos.", apply: "Postularme a un puesto", call: "Llámanos",
    device: "Por ahora esta página solo encuentra candidaturas hechas desde este mismo dispositivo.",
  },
};

const ApplicationStatus: React.FC = () => {
  const { language } = useLanguage();
  const lang = language === "es" ? "es" : "en";
  const c = copy[lang];
  const [email, setEmail] = useState("");
  const [found, setFound] = useState<JobApplication[] | null>(null);

  const find = async (e: React.FormEvent) => {
    e.preventDefault();
    const all = (await api.application.list()) as JobApplication[];
    setFound(all.filter((a) => (a.email || "").trim().toLowerCase() === email.trim().toLowerCase()));
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-ink">
      <PublicNav />
      <main className="flex-1 bg-warm">
        <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-14 sm:px-6">
          <h1 className="text-4xl font-extrabold tracking-[-0.03em]">{c.title}</h1>
          <p className="text-lg text-ink-soft">{c.text}</p>
          <form onSubmit={find} className="flex flex-wrap items-end gap-3 rounded-2xl border border-line bg-white p-5 shadow-soft">
            <label className="min-w-[240px] flex-1">
              <span className="mb-1 block text-sm font-semibold">{c.email}</span>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="min-h-[48px] w-full rounded-xl border border-[#C9CDD2] px-3 outline-none focus:border-red-dark" />
            </label>
            <button type="submit" className="inline-flex min-h-[48px] items-center rounded-[14px] bg-red-dark px-6 font-bold text-white hover:bg-red-deep">{c.find}</button>
          </form>

          {found && found.length === 0 && (
            <div className="rounded-2xl border border-line bg-white p-5" role="status">
              <p className="font-semibold">{c.none}</p>
              <p className="mt-1 text-ink-soft">{c.noneHelp}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a href={BRAND.phone1Href} className="inline-flex min-h-[44px] items-center rounded-[14px] border border-[#C9CDD2] px-4 font-semibold">{c.call} · {BRAND.phone1}</a>
                <Link to="/careers/apply" className="inline-flex min-h-[44px] items-center rounded-[14px] border border-[#C9CDD2] px-4 font-semibold">{c.apply}</Link>
              </div>
            </div>
          )}

          {found && found.map((a) => {
            const idx = STEPS.indexOf(a.status);
            return (
              <section key={a.id} className="rounded-2xl border border-line bg-white p-5 shadow-soft" role="status">
                <p className="text-ink-soft">{c.role}: <span className="font-semibold text-ink">{a.role}</span> · {c.area}: <span className="font-semibold text-ink">{a.area}</span> · {c.applied} {new Date(a.createdAt).toLocaleDateString(lang === "es" ? "es-ES" : "en-GB")}</p>
                {a.status === "closed" ? (
                  <div className="mt-3"><h2 className="text-xl font-bold">{c.closedTitle}</h2><p className="mt-1 text-ink-soft">{c.closedText}</p></div>
                ) : (
                  <ol className="mt-4 flex flex-col gap-2">
                    {c.steps.map((s, i) => (
                      <li key={s} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${i === idx ? "bg-red-soft" : ""}`}>
                        <span aria-hidden="true" className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${i < idx ? "bg-status-ok text-white" : i === idx ? "bg-red-dark text-white" : "bg-page text-ink-mute"}`}>{i < idx ? "✓" : i + 1}</span>
                        <span className={i === idx ? "font-bold" : i < idx ? "" : "text-ink-mute"}>{s}</span>
                        {i === idx && <span className="ml-auto text-sm font-bold text-red-deep">{c.now}</span>}
                      </li>
                    ))}
                  </ol>
                )}
                <p className="mt-4 text-sm text-ink-mute">{c.person} {c.reply}</p>
              </section>
            );
          })}
          <p className="text-sm text-ink-mute">{c.device}</p>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
};

export default ApplicationStatus;
