import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";
import DashboardPage from "../components/dashboard/DashboardPage";
import { ApplicationStatus, JobApplication, User } from "../types";
import { getApplicationReminder, RECRUITMENT_RETENTION_MONTHS } from "../config/recruitment";

const STATUSES: ApplicationStatus[] = ["received", "read", "called", "meeting", "offered", "joining", "cleared", "closed"];

const copy = {
  en: {
    title: "Job applications",
    sub: "Applications from /careers/apply, sorted newest first. A person moves each one on; nothing is closed or ranked automatically.",
    empty: "No applications yet. They appear here when someone applies on the website.",
    area: "Area", role: "Role", routedTo: "Goes to", status: "Status", applied: "Applied",
    leadNurse: "Lead nurse", office: "Nicki and Tracy",
    remindNurse: "No first read after 2 working days: remind the lead nurse",
    remindTracy: "Still unread after 4 working days: Tracy is told",
    keep: `Keeps details for ${RECRUITMENT_RETENTION_MONTHS} months`,
    delete: "Delete at end of selection",
    contact: "Contact", languages: "Languages", qualification: "Qualification", rightToWork: "Right to work", availability: "Availability",
    statuses: { received: "Received", read: "Read", called: "Called", meeting: "Meeting", offered: "Offered", joining: "Joining", cleared: "Cleared to start", closed: "Closed" } as Record<string, string>,
  },
  es: {
    title: "Solicitudes de empleo",
    sub: "Solicitudes de /careers/apply, de más reciente a más antigua. Una persona mueve cada una; nada se cierra ni se puntúa automáticamente.",
    empty: "Aún no hay solicitudes. Aparecen aquí cuando alguien se postula en la web.",
    area: "Zona", role: "Puesto", routedTo: "Va a", status: "Estado", applied: "Recibida",
    leadNurse: "Enfermera/o responsable", office: "Nicki y Tracy",
    remindNurse: "Sin primera lectura tras 2 días laborables: avisar a la enfermera/o responsable",
    remindTracy: "Sin leer tras 4 días laborables: se avisa a Tracy",
    keep: `Guarda los datos ${RECRUITMENT_RETENTION_MONTHS} meses`,
    delete: "Borrar al terminar la selección",
    contact: "Contacto", languages: "Idiomas", qualification: "Titulación", rightToWork: "Derecho a trabajar", availability: "Disponibilidad",
    statuses: { received: "Recibida", read: "Leída", called: "Llamada", meeting: "Reunión", offered: "Oferta", joining: "Incorporación", cleared: "Lista para empezar", closed: "Cerrada" } as Record<string, string>,
  },
};

const Applications: React.FC<{ user: User }> = ({ user }) => {
  const { language } = useLanguage();
  const c = copy[language === "es" ? "es" : "en"];
  const [items, setItems] = useState<JobApplication[]>([]);

  const load = async () => {
    const list = (await api.application.list()) as JobApplication[];
    setItems([...list].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)));
  };
  useEffect(() => { load(); }, []);

  const move = async (id: string, status: string) => {
    await api.application.updateStatus(id, status, user.email);
    await load();
  };

  return (
    <DashboardPage title={c.title} subtitle={c.sub}>
      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center text-sm text-muted-foreground">{c.empty}</div>
      ) : (
        <div className="space-y-4">
          {items.map((a) => {
            const reminder = getApplicationReminder(a);
            return (
              <div key={a.id} className="rounded-2xl border bg-card p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-lg font-bold">{a.fullName}</div>
                    <div className="text-sm text-muted-foreground">{a.role} · {a.area} · {c.routedTo}: {a.routeTo === "lead_nurse" ? c.leadNurse : c.office}</div>
                  </div>
                  <label className="text-xs font-semibold">
                    <span className="mr-2">{c.status}</span>
                    <select value={a.status} onChange={(e) => move(a.id, e.target.value)} className="rounded-lg border bg-background px-3 py-2 text-sm">
                      {STATUSES.map((s) => <option key={s} value={s}>{c.statuses[s]}</option>)}
                    </select>
                  </label>
                </div>
                {reminder.escalateToTracy ? (
                  <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">{c.remindTracy}</p>
                ) : reminder.remindLeadNurse ? (
                  <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800">{c.remindNurse}</p>
                ) : null}
                <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                  <div><dt className="inline font-semibold">{c.contact}: </dt><dd className="inline">{a.phone} · {a.email}</dd></div>
                  <div><dt className="inline font-semibold">{c.languages}: </dt><dd className="inline">{(a.languages || []).join(", ")}</dd></div>
                  <div><dt className="inline font-semibold">{c.qualification}: </dt><dd className="inline">{a.qualification}</dd></div>
                  <div><dt className="inline font-semibold">{c.rightToWork}: </dt><dd className="inline">{a.rightToWork}</dd></div>
                  <div><dt className="inline font-semibold">{c.availability}: </dt><dd className="inline">{(a.availability || []).join(", ")}</dd></div>
                  <div><dt className="inline font-semibold">{c.applied}: </dt><dd className="inline">{new Date(a.createdAt).toLocaleDateString(language === "es" ? "es-ES" : "en-GB")}</dd></div>
                </dl>
                <p className="mt-3 text-xs text-muted-foreground">{a.consentFutureVacancies ? c.keep : c.delete}</p>
              </div>
            );
          })}
        </div>
      )}
    </DashboardPage>
  );
};

export default Applications;
