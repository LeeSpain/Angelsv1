import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../services/api';
import { Client, IncidentReport, User } from '../../types';
import { Chip, Empty, Field, FilterPills, PageHead, Stat, Tone, btnPrimary, btnSecondary, card, fmtDate, inputCls } from '../../components/app/ui';

/**
 * Incidents, complaints and safeguarding concerns: one log that a person opens, reviews and
 * closes with a written outcome. Real records. Carers' incident reports land here.
 * Nothing in the code closes or downgrades an entry by itself (docs/PLATFORM-BRIEF.md: complaints
 * and safeguarding never run themselves).
 */

const copy = {
  en: {
    title: 'Incidents,', accent: 'complaints and concerns', sub: 'Everything that needs a person to look at it, and what was decided.',
    add: 'Log an incident or complaint', close: 'Close', s: ['Open', 'Being reviewed', 'Closed'],
    filter: 'Status', all: 'All', kind: 'Type', kinds: ['Incident: fall', 'Incident: medication', 'Incident: health or behaviour', 'Incident: something unsafe', 'Complaint', 'Safeguarding concern', 'Other'],
    client: 'Client (if it is about one)', none: 'Not about one client', severity: 'How serious', sev: ['Low', 'Medium', 'High', 'Urgent'],
    what: 'What happened, or what the complaint is', did: 'What has been done so far', from: 'Who raised it (optional)', save: 'Add to the log',
    empty: 'Nothing in the log. Carers’ incident reports and anything you add appear here.', noneIn: 'Nothing with this status.',
    reported: 'Reported', by: 'by', action: 'Done so far', outcome: 'Outcome', outcomePh: 'What was decided, and why', review: 'Start review', closeIt: 'Close with this outcome', reopen: 'Reopen',
    closedBy: 'Closed by', needOutcome: 'Write the outcome before closing.',
    safeguarding: 'A safeguarding concern about an adult at risk may have to be reported outside Angels. Ask the lead nurse and the lawyer which duty applies before closing it.',
    device: 'The log is stored on this device only until the database is connected.',
  },
  es: {
    title: 'Incidentes,', accent: 'quejas y alertas', sub: 'Todo lo que necesita que una persona lo revise, y qué se decidió.',
    add: 'Registrar un incidente o una queja', close: 'Cerrar', s: ['Abiertos', 'En revisión', 'Cerrados'],
    filter: 'Estado', all: 'Todos', kind: 'Tipo', kinds: ['Incidente: caída', 'Incidente: medicación', 'Incidente: salud o conducta', 'Incidente: algo inseguro', 'Queja', 'Alerta de protección', 'Otro'],
    client: 'Cliente (si se refiere a uno)', none: 'No se refiere a un cliente', severity: 'Gravedad', sev: ['Baja', 'Media', 'Alta', 'Urgente'],
    what: 'Qué ha pasado, o cuál es la queja', did: 'Qué se ha hecho hasta ahora', from: 'Quién lo comunica (opcional)', save: 'Añadir al registro',
    empty: 'No hay nada en el registro. Los informes de las cuidadoras y lo que añadas aparecen aquí.', noneIn: 'No hay nada con este estado.',
    reported: 'Comunicado', by: 'por', action: 'Hecho hasta ahora', outcome: 'Resultado', outcomePh: 'Qué se decidió y por qué', review: 'Empezar revisión', closeIt: 'Cerrar con este resultado', reopen: 'Reabrir',
    closedBy: 'Cerrado por', needOutcome: 'Escribe el resultado antes de cerrar.',
    safeguarding: 'Una alerta de protección sobre un adulto en riesgo puede tener que comunicarse fuera de Angels. Pregunta a la enfermera responsable y al abogado qué obligación se aplica antes de cerrarla.',
    device: 'El registro se guarda solo en este dispositivo hasta que se conecte la base de datos.',
  },
};

const KIND_KEYS = ['Fall', 'Medication', 'Clinical', 'Environmental', 'Complaint', 'Safeguarding', 'Other'];
const SEV_KEYS = ['Low', 'Medium', 'High', 'Critical'];
const sevTone: Record<string, Tone> = { Low: 'grey', Medium: 'due', High: 'red', Critical: 'red' };
const stTone: Record<string, Tone> = { open: 'red', review: 'due', closed: 'ok' };

const AppIncidents: React.FC<{ user: User }> = ({ user }) => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [items, setItems] = useState<IncidentReport[]>([]);
  const [states, setStates] = useState<Record<string, any>>({});
  const [clients, setClients] = useState<Client[]>([]);
  const [filter, setFilter] = useState(0);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ kind: 0, clientId: '', sev: 1, description: '', actionTaken: '', witnessName: '' });
  const [outcome, setOutcome] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const load = async () => { const [list, st] = await Promise.all([api.incidents.list(), api.incidentLog.states()]); setItems(list); setStates(st); };
  useEffect(() => { load().catch(() => {}); api.clients.list().then(setClients).catch(() => {}); }, []);

  const stOf = (id: string) => states[id]?.status || 'open';
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.incidents.create({ visitId: '', clientId: form.clientId, staffId: user.name, category: KIND_KEYS[form.kind] as any, severity: SEV_KEYS[form.sev] as any, description: form.description.trim(), actionTaken: form.actionTaken.trim(), witnessName: form.witnessName.trim() || undefined });
    setForm({ kind: 0, clientId: '', sev: 1, description: '', actionTaken: '', witnessName: '' }); setAdding(false); await load();
  };
  const set = async (id: string, status: string) => {
    const text = (outcome[id] ?? states[id]?.outcome ?? '').trim();
    if (status === 'closed' && !text) { setError(id); return; }
    setError(null); await api.incidentLog.setState(id, status, text, user.name); await load();
  };
  const count = (s: string) => items.filter((x) => stOf(x.id) === s).length;
  const order = ['open', 'review', 'closed'];
  const shown = filter === 0 ? items : items.filter((x) => stOf(x.id) === order[filter - 1]);
  const clientName = (id: string) => { const x = clients.find((k) => k.id === id); return x ? `${x.firstName} ${x.lastName} · ${x.city}` : ''; };
  const kindLabel = (k: string) => { const i = KIND_KEYS.indexOf(k); return i >= 0 ? c.kinds[i] : k; };

  return (
    <>
      <PageHead title={c.title} accent={c.accent} sub={c.sub}>
        <button type="button" onClick={() => setAdding(!adding)} className={btnPrimary}>{adding ? c.close : c.add}</button>
      </PageHead>

      <section className="flex flex-wrap gap-4">
        {order.map((s, i) => <Stat key={s} label={c.s[i]} value={String(count(s))} hint=" " warn={s === 'open' && count(s) > 0} />)}
      </section>

      {adding && (
        <form onSubmit={save} className={`${card} grid gap-4 sm:grid-cols-2`}>
          <Field label={c.kind}><select value={form.kind} onChange={(e) => setForm({ ...form, kind: Number(e.target.value) })} className={inputCls}>{c.kinds.map((k, i) => <option key={k} value={i}>{k}</option>)}</select></Field>
          <Field label={c.severity}><select value={form.sev} onChange={(e) => setForm({ ...form, sev: Number(e.target.value) })} className={inputCls}>{c.sev.map((k, i) => <option key={k} value={i}>{k}</option>)}</select></Field>
          <Field label={c.client}><select value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })} className={inputCls}><option value="">{c.none}</option>{clients.map((x) => <option key={x.id} value={x.id}>{x.firstName} {x.lastName} · {x.city}</option>)}</select></Field>
          <Field label={c.from}><input value={form.witnessName} onChange={(e) => setForm({ ...form, witnessName: e.target.value })} className={inputCls} /></Field>
          <Field label={c.what} className="sm:col-span-2"><textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={`${inputCls} py-2.5`} /></Field>
          <Field label={c.did} className="sm:col-span-2"><textarea rows={2} value={form.actionTaken} onChange={(e) => setForm({ ...form, actionTaken: e.target.value })} className={`${inputCls} py-2.5`} /></Field>
          {form.kind === 5 && <p className="rounded-xl bg-status-due-soft p-3 text-status-due sm:col-span-2">{c.safeguarding}</p>}
          <div className="sm:col-span-2"><button type="submit" className={btnPrimary}>{c.save}</button></div>
        </form>
      )}

      <FilterPills label={c.filter} options={[`${c.all} ${items.length}`, ...c.s.map((s, i) => `${s} ${count(order[i])}`)]} value={filter} onChange={setFilter} />

      {items.length === 0 ? <Empty>{c.empty}</Empty> : shown.length === 0 ? <Empty>{c.noneIn}</Empty> : (
        <div className="grid gap-4 lg:grid-cols-2">
          {shown.map((x) => {
            const st = stOf(x.id); const state = states[x.id];
            return (
              <article key={x.id} className={card}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div><h2 className="text-lg font-bold">{kindLabel(x.category)}</h2><p className="text-sm text-ink-soft">{[clientName(x.clientId), `${c.reported} ${fmtDate(x.reportedAt, lang)} ${c.by} ${x.staffId}`].filter(Boolean).join(' · ')}</p></div>
                  <div className="flex flex-wrap gap-1.5"><Chip tone={sevTone[x.severity] || 'grey'}>{c.sev[SEV_KEYS.indexOf(x.severity)] || x.severity}</Chip><Chip tone={stTone[st]}>{c.s[order.indexOf(st)]}</Chip></div>
                </div>
                <p className="mt-2 whitespace-pre-wrap break-words">{x.description}</p>
                {x.actionTaken && <p className="mt-1 break-words text-ink-soft"><span className="font-semibold">{c.action}:</span> {x.actionTaken}</p>}
                {x.category === 'Safeguarding' && st !== 'closed' && <p className="mt-2 rounded-xl bg-status-due-soft p-3 text-sm text-status-due">{c.safeguarding}</p>}
                {st === 'closed' ? (
                  <>
                    <p className="mt-3 rounded-xl bg-status-ok-soft p-3"><span className="font-semibold">{c.outcome}:</span> {state?.outcome}</p>
                    <p className="mt-1 text-sm text-ink-mute">{c.closedBy} {state?.by} · {fmtDate(state?.at, lang)}</p>
                    <button type="button" onClick={() => set(x.id, 'review')} className={`${btnSecondary} mt-2 min-h-[40px] text-sm`}>{c.reopen}</button>
                  </>
                ) : (
                  <>
                    <Field label={c.outcome} className="mt-3"><textarea rows={2} value={outcome[x.id] ?? state?.outcome ?? ''} onChange={(e) => setOutcome({ ...outcome, [x.id]: e.target.value })} placeholder={c.outcomePh} className={`${inputCls} py-2.5`} /></Field>
                    {error === x.id && <p role="alert" className="mt-1 font-semibold text-red-deep">{c.needOutcome}</p>}
                    <div className="mt-2 flex flex-wrap gap-2">
                      {st === 'open' && <button type="button" onClick={() => set(x.id, 'review')} className={`${btnSecondary} min-h-[40px] text-sm`}>{c.review}</button>}
                      <button type="button" onClick={() => set(x.id, 'closed')} className={`${btnPrimary} min-h-[40px] text-sm`}>{c.closeIt}</button>
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </div>
      )}
      <p className="text-sm text-ink-mute">{c.device}</p>
    </>
  );
};

export default AppIncidents;
