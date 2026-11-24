import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../services/api';
import { Client, User } from '../../types';
import CarerFrame from '../../components/app/CarerFrame';
import Thread from '../../components/app/Thread';
import { BRAND } from '../../components/public/PublicShell';
import { Field, btnPrimary, btnSecondary, card, inputCls } from '../../components/app/ui';

/**
 * Carer phone: messages with the team, and reporting an incident.
 * Both are real: the message goes into the carer's conversation with the team, and the incident
 * goes into the incident log that the lead nurse, Nicki, the office and Lee see.
 */

const copy = {
  en: {
    mTitle: 'Messages', mSub: 'Your conversation with your lead nurse and the office.', call: 'Call the office',
    iTitle: 'Report an incident', iSub: 'A fall, a medication problem, new confusion, a sore, something unsafe in the home. Your lead nurse sees it at once.',
    emergency: 'If someone is hurt or in danger, call 112 first. Then call the office.',
    client: 'Client', choose: 'Choose…', kind: 'What happened', kinds: ['Fall', 'Medication', 'Health or behaviour change', 'Something unsafe in the home', 'Other'],
    severity: 'How serious', sev: ['Low', 'Medium', 'High', 'Urgent'], what: 'Describe what happened', did: 'What you did', witness: 'Anyone else there (optional)',
    send: 'Send report', sent: 'Report sent', sentText: 'Your lead nurse can see it in the incident log now. If you have not spoken to her or the office yet and it is serious, call now.', back: 'Back to today', another: 'Report another',
  },
  es: {
    mTitle: 'Mensajes', mSub: 'Tu conversación con tu enfermera responsable y la oficina.', call: 'Llamar a la oficina',
    iTitle: 'Comunicar un incidente', iSub: 'Una caída, un problema con la medicación, confusión nueva, una herida, algo inseguro en la casa. Tu enfermera responsable lo ve al momento.',
    emergency: 'Si alguien está herido o en peligro, llama primero al 112. Después llama a la oficina.',
    client: 'Cliente', choose: 'Elegir…', kind: 'Qué ha pasado', kinds: ['Caída', 'Medicación', 'Cambio de salud o de conducta', 'Algo inseguro en la casa', 'Otro'],
    severity: 'Gravedad', sev: ['Baja', 'Media', 'Alta', 'Urgente'], what: 'Describe lo ocurrido', did: 'Qué has hecho', witness: 'Alguien más presente (opcional)',
    send: 'Enviar informe', sent: 'Informe enviado', sentText: 'Tu enfermera responsable ya puede verlo en el registro de incidentes. Si aún no has hablado con ella o con la oficina y es grave, llama ahora.', back: 'Volver a hoy', another: 'Comunicar otro',
  },
};

const KIND_KEYS = ['Fall', 'Medication', 'Clinical', 'Environmental', 'Other'];
const SEV_KEYS = ['Low', 'Medium', 'High', 'Critical'];

export const CarerMessages: React.FC<{ user: User; onLogout: () => void }> = ({ user, onLogout }) => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  return (
    <CarerFrame active="messages" onLogout={onLogout}>
      <div>
        <h1 className="text-[28px] font-extrabold leading-[34px] tracking-[-0.02em]">{c.mTitle}</h1>
        <p className="mt-1 text-ink-soft">{c.mSub}</p>
      </div>
      <Thread threadId={`carer:${user.email}`} me={user.name} side="them" title={user.name} lang={lang} showNote />
      <a href={BRAND.phone1Href} className={btnSecondary}>{c.call} · {BRAND.phone1}</a>
    </CarerFrame>
  );
};

export const CarerIncident: React.FC<{ user: User; onLogout: () => void }> = ({ user, onLogout }) => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [clients, setClients] = useState<Client[]>([]);
  const [form, setForm] = useState({ clientId: '', kind: 0, sev: 1, description: '', actionTaken: '', witnessName: '' });
  const [sent, setSent] = useState(false);
  useEffect(() => { api.clients.list().then(setClients).catch(() => {}); }, []);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.incidents.create({ visitId: '', clientId: form.clientId, staffId: user.name, category: KIND_KEYS[form.kind] as any, severity: SEV_KEYS[form.sev] as any, description: form.description.trim(), actionTaken: form.actionTaken.trim(), witnessName: form.witnessName.trim() || undefined });
    setSent(true);
  };

  return (
    <CarerFrame active="today" onLogout={onLogout}>
      <h1 className="text-[28px] font-extrabold leading-[34px] tracking-[-0.02em]">{c.iTitle}</h1>
      <p className="rounded-2xl border border-red-tint bg-red-soft p-4 font-semibold text-red-deep">{c.emergency}</p>
      {sent ? (
        <section className={card}>
          <h2 className="text-xl font-bold">{c.sent}</h2>
          <p className="mt-1 text-ink-soft">{c.sentText}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a href={BRAND.phone1Href} className={btnPrimary}>{BRAND.phone1}</a>
            <Link to="/dashboard" className={btnSecondary}>{c.back}</Link>
            <button type="button" onClick={() => { setSent(false); setForm({ clientId: '', kind: 0, sev: 1, description: '', actionTaken: '', witnessName: '' }); }} className={btnSecondary}>{c.another}</button>
          </div>
        </section>
      ) : (
        <form onSubmit={send} className={`${card} flex flex-col gap-4`}>
          <p className="text-ink-soft">{c.iSub}</p>
          <Field label={c.client}>
            <select required value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })} className={inputCls}>
              <option value="">{c.choose}</option>
              {clients.map((x) => <option key={x.id} value={x.id}>{x.firstName} {x.lastName} · {x.city}</option>)}
            </select>
          </Field>
          <Field label={c.kind}><select value={form.kind} onChange={(e) => setForm({ ...form, kind: Number(e.target.value) })} className={inputCls}>{c.kinds.map((k, i) => <option key={k} value={i}>{k}</option>)}</select></Field>
          <Field label={c.severity}><select value={form.sev} onChange={(e) => setForm({ ...form, sev: Number(e.target.value) })} className={inputCls}>{c.sev.map((k, i) => <option key={k} value={i}>{k}</option>)}</select></Field>
          <Field label={c.what}><textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={`${inputCls} py-2.5`} /></Field>
          <Field label={c.did}><textarea required rows={2} value={form.actionTaken} onChange={(e) => setForm({ ...form, actionTaken: e.target.value })} className={`${inputCls} py-2.5`} /></Field>
          <Field label={c.witness}><input value={form.witnessName} onChange={(e) => setForm({ ...form, witnessName: e.target.value })} className={inputCls} /></Field>
          <button type="submit" className={`${btnPrimary} min-h-[52px]`}>{c.send}</button>
        </form>
      )}
    </CarerFrame>
  );
};
