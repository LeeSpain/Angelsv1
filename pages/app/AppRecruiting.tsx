import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../services/api';
import { ApplicationStatus, JobApplication, User } from '../../types';
import { getApplicationReminder, RECRUITMENT_RETENTION_MONTHS } from '../../config/recruitment';
import { Chip, Empty, Field, FilterPills, PageHead, Tone, btnSecondary, card, fmtDate, inputCls } from '../../components/app/ui';

/**
 * Recruiting: job applications from the careers page. Replaces pages/Applications.tsx with
 * the same behaviour in the new layout: a person moves each application on; nothing is
 * closed, ranked or rejected automatically (docs/briefs/WS3-careers-apply.md).
 */

const STATUSES: ApplicationStatus[] = ['received', 'read', 'called', 'meeting', 'offered', 'joining', 'cleared', 'closed'];

const copy = {
  en: {
    title: 'Recruiting,', accent: 'job applications', sub: 'Newest first. A person reads and moves each one; nothing is ranked or closed automatically.',
    careers: 'Open the careers page', joining: 'Staff joining',
    empty: 'No applications yet. They appear here when someone applies on the website.', noneIn: 'No applications at this step.',
    all: 'All', step: 'Step', move: 'Move to', routedTo: 'Goes to', leadNurse: 'Lead nurse', office: 'Nicki and Tracy',
    remindNurse: 'No first read after 2 working days: remind the lead nurse', remindTracy: 'Still unread after 4 working days: Tracy is told',
    keep: `Agreed to be kept on file for ${RECRUITMENT_RETENTION_MONTHS} months`, del: 'Delete at the end of this selection',
    contact: 'Contact', languages: 'Languages', qualification: 'Qualification', rightToWork: 'Right to work', availability: 'Availability', applied: 'Applied', cv: 'CV', noCv: 'No CV attached', download: 'Download', cvGone: 'CV deleted with the closed application',
    statuses: { received: 'Received', read: 'Read', called: 'Called', meeting: 'Meeting', offered: 'Offered', joining: 'Joining', cleared: 'Cleared to start', closed: 'Closed' } as Record<string, string>,
    device: 'Applications are stored on this device only until the database is connected.',
  },
  es: {
    title: 'Selección,', accent: 'candidaturas', sub: 'Las más recientes primero. Una persona lee y mueve cada una; nada se puntúa ni se cierra automáticamente.',
    careers: 'Abrir la página de empleo', joining: 'Incorporaciones',
    empty: 'Aún no hay candidaturas. Aparecen aquí cuando alguien se postula en la web.', noneIn: 'No hay candidaturas en este paso.',
    all: 'Todas', step: 'Paso', move: 'Mover a', routedTo: 'Va a', leadNurse: 'Enfermera responsable', office: 'Nicki y Tracy',
    remindNurse: 'Sin primera lectura tras 2 días laborables: avisar a la enfermera responsable', remindTracy: 'Sin leer tras 4 días laborables: se avisa a Tracy',
    keep: `Aceptó que se guarden sus datos ${RECRUITMENT_RETENTION_MONTHS} meses`, del: 'Borrar al terminar esta selección',
    contact: 'Contacto', languages: 'Idiomas', qualification: 'Titulación', rightToWork: 'Derecho a trabajar', availability: 'Disponibilidad', applied: 'Recibida', cv: 'CV', noCv: 'Sin CV adjunto', download: 'Descargar', cvGone: 'CV eliminado al cerrar la candidatura',
    statuses: { received: 'Recibida', read: 'Leída', called: 'Llamada', meeting: 'Reunión', offered: 'Oferta', joining: 'Incorporación', cleared: 'Lista para empezar', closed: 'Cerrada' } as Record<string, string>,
    device: 'Las candidaturas se guardan solo en este dispositivo hasta que se conecte la base de datos.',
  },
};

const tone: Record<string, Tone> = { received: 'due', read: 'info', called: 'info', meeting: 'info', offered: 'ok', joining: 'ok', cleared: 'ok', closed: 'grey' };

const AppRecruiting: React.FC<{ user: User }> = ({ user }) => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [items, setItems] = useState<JobApplication[]>([]);
  const [filter, setFilter] = useState(0);

  const load = async () => {
    const list = (await api.application.list()) as JobApplication[];
    setItems([...list].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)));
  };
  useEffect(() => { load().catch(() => setItems([])); }, []);
  const move = async (id: string, status: string) => {
    await api.application.updateStatus(id, status, user.email);
    // Promise made on the apply form: details are deleted at the end of selection unless the applicant ticked the keep box.
    const a = items.find((x) => x.id === id);
    if (status === 'closed' && a?.cv && !a.consentFutureVacancies) { await api.cv.remove(a.cv.key); await api.application.clearCv(id); }
    await load();
  };
  const download = async (a: JobApplication) => {
    if (!a.cv) return;
    const blob = await api.cv.get(a.cv.key);
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = a.cv.name; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const shown = filter === 0 ? items : items.filter((a) => a.status === STATUSES[filter - 1]);
  const count = (s: string) => items.filter((a) => a.status === s).length;

  return (
    <>
      <PageHead title={c.title} accent={c.accent} sub={c.sub}>
        <Link to="/joining" className={btnSecondary}>{c.joining}</Link>
        <Link to="/careers" className={btnSecondary}>{c.careers}</Link>
      </PageHead>

      <FilterPills label={c.step} options={[`${c.all} ${items.length}`, ...STATUSES.map((s) => `${c.statuses[s]} ${count(s)}`)]} value={filter} onChange={setFilter} />

      {items.length === 0 ? <Empty>{c.empty}</Empty> : shown.length === 0 ? <Empty>{c.noneIn}</Empty> : (
        <div className="grid gap-4 lg:grid-cols-2">
          {shown.map((a) => {
            const reminder = getApplicationReminder(a);
            return (
              <article key={a.id} className={card}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">{a.fullName}</h2>
                    <p className="text-sm text-ink-soft">{a.role} · {a.area} · {c.routedTo}: {a.routeTo === 'lead_nurse' ? c.leadNurse : c.office}</p>
                  </div>
                  <Chip tone={tone[a.status] || 'grey'}>{c.statuses[a.status] || a.status}</Chip>
                </div>
                {reminder.escalateToTracy ? <p className="mt-3 rounded-xl bg-red-soft px-3 py-2 text-sm font-semibold text-red-deep">{c.remindTracy}</p>
                  : reminder.remindLeadNurse ? <p className="mt-3 rounded-xl bg-status-due-soft px-3 py-2 text-sm font-semibold text-status-due">{c.remindNurse}</p> : null}
                <dl className="mt-3 divide-y divide-line">
                  {[[c.contact, [a.phone, a.email].filter(Boolean).join(' · ')], [c.languages, (a.languages || []).join(', ')], [c.qualification, a.qualification], [c.rightToWork, a.rightToWork], [c.availability, (a.availability || []).join(', ')], [c.applied, fmtDate(a.createdAt, lang)]].map(([k, v]) => (
                    <div key={String(k)} className="grid gap-1 py-2 sm:grid-cols-[130px_1fr]"><dt className="text-sm font-semibold text-ink-soft">{k}</dt><dd className="break-words">{v}</dd></div>
                  ))}
                </dl>
                <div className="grid items-center gap-1 border-t border-line py-2 sm:grid-cols-[130px_1fr]">
                  <span className="text-sm font-semibold text-ink-soft">{c.cv}</span>
                  {a.cv ? (
                    <span className="flex min-w-0 flex-wrap items-center gap-3">
                      <span className="min-w-0 break-words">{a.cv.name}</span>
                      <button type="button" onClick={() => download(a)} className={btnSecondary + ' min-h-[44px]'}>{c.download}</button>
                    </span>
                  ) : <span className="text-ink-mute">{a.status === 'closed' && !a.consentFutureVacancies ? c.cvGone : c.noCv}</span>}
                </div>
                <Field label={c.move} className="mt-3 max-w-[280px]">
                  <select value={a.status} onChange={(e) => move(a.id, e.target.value)} className={inputCls}>{STATUSES.map((s) => <option key={s} value={s}>{c.statuses[s]}</option>)}</select>
                </Field>
                <p className="mt-2 text-sm text-ink-mute">{a.consentFutureVacancies ? c.keep : c.del}</p>
              </article>
            );
          })}
        </div>
      )}
      <p className="text-sm text-ink-mute">{c.device}</p>
    </>
  );
};

export default AppRecruiting;
