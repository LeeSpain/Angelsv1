import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../services/api';
import { STAFF_REGIONS, displayRegion } from '../../config/regions';
import { isLiveInOutsideAreas } from '../../config/rates';
import { Chip, Empty, Field, FilterPills, PageHead, Stat, Tone, btnPrimary, card, fmtDate, inputCls } from '../../components/app/ui';

/**
 * Enquiries: everyone who has asked Angels about care, from the website forms or typed in from
 * a phone call, and where each one has reached. Real records. Only a person moves an enquiry on.
 */

const STEPS = ['new', 'called', 'assessment', 'client', 'closed'];

const copy = {
  en: {
    title: 'Enquiries,', accent: 'from first contact', sub: 'Website forms and phone calls in one list. Aim: call back within one working day.',
    add: 'Type in a phone enquiry', close: 'Close', s: ['New, not called yet', 'Called', 'Assessment booked', 'Became clients'],
    steps: ['New', 'Called', 'Assessment booked', 'Became a client', 'Closed'], all: 'All', filter: 'Step', move: 'Move to',
    liveInOut: 'Live-in outside our areas: quote the extra costs', name: 'Name of the caller', phone: 'Phone', email: 'Email (optional)', area: 'Area', who: 'Who needs care, and what do they need?', save: 'Save enquiry',
    empty: 'No enquiries yet. They appear here when a visitor sends a form, or when you type one in.', noneIn: 'No enquiries at this step.',
    src: { price: 'Price form', booking: 'Booked a time online', request: 'Asked for a call', phone: 'Phone call', other: 'Website form' } as Record<string, string>,
    received: 'Received', slot: 'Time chosen', device: 'Enquiries are stored on this device only until the database is connected, so the rest of the team cannot see them yet.',
  },
  es: {
    title: 'Consultas,', accent: 'desde el primer contacto', sub: 'Formularios de la web y llamadas en una sola lista. Objetivo: devolver la llamada en un día laborable.',
    add: 'Anotar una consulta telefónica', close: 'Cerrar', s: ['Nuevas, sin llamar', 'Llamadas', 'Valoración reservada', 'Ya son clientes'],
    steps: ['Nueva', 'Llamada', 'Valoración reservada', 'Ya es cliente', 'Cerrada'], all: 'Todas', filter: 'Paso', move: 'Mover a',
    liveInOut: 'Interno fuera de nuestras zonas: presupuestar los extras', name: 'Nombre de quien llama', phone: 'Teléfono', email: 'Correo (opcional)', area: 'Zona', who: '¿Quién necesita cuidados y qué necesita?', save: 'Guardar consulta',
    empty: 'Aún no hay consultas. Aparecen aquí cuando un visitante envía un formulario o cuando anotas una.', noneIn: 'No hay consultas en este paso.',
    src: { price: 'Formulario de precios', booking: 'Reservó hora en la web', request: 'Pidió una llamada', phone: 'Llamada telefónica', other: 'Formulario de la web' } as Record<string, string>,
    received: 'Recibida', slot: 'Hora elegida', device: 'Las consultas se guardan solo en este dispositivo hasta que se conecte la base de datos, así que el resto del equipo aún no puede verlas.',
  },
};

const tone: Record<string, Tone> = { new: 'red', called: 'due', assessment: 'info', client: 'ok', closed: 'grey' };

const AppEnquiries: React.FC = () => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [items, setItems] = useState<any[]>([]);
  const [states, setStates] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState(0);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', area: STAFF_REGIONS[0] as string, note: '' });

  const load = async () => {
    const [prices, leads, st] = await Promise.all([api.priceRequest.list(), api.appointment.list(), api.enquiry.states()]);
    const all = [...prices.map((p: any) => ({ ...p, source: 'price' })), ...leads.map((l: any) => ({ ...l, source: l.kind === 'booking' ? 'booking' : l.kind === 'request' ? 'request' : l.kind === 'phone' ? 'phone' : 'other' }))];
    all.sort((a, b) => String(b.createdAt || b.id).localeCompare(String(a.createdAt || a.id)));
    setItems(all); setStates(st);
  };
  useEffect(() => { load().catch(() => setItems([])); }, []);

  const stateOf = (id: string) => states[id] || 'new';
  const move = async (id: string, s: string) => { await api.enquiry.setState(id, s); await load(); };
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.appointment.create({ kind: 'phone', routeTo: 'office', ...form, createdAt: new Date().toISOString() });
    setForm({ fullName: '', phone: '', email: '', area: STAFF_REGIONS[0], note: '' }); setAdding(false); await load();
  };
  const count = (s: string) => items.filter((x) => stateOf(x.id) === s).length;
  const shown = filter === 0 ? items : items.filter((x) => stateOf(x.id) === STEPS[filter - 1]);
  const nameOf = (e: any) => e.fullName || e.name || [e.firstName, e.lastName].filter(Boolean).join(' ') || e.email || '—';

  return (
    <>
      <PageHead title={c.title} accent={c.accent} sub={c.sub}>
        <button type="button" onClick={() => setAdding(!adding)} className={btnPrimary}>{adding ? c.close : c.add}</button>
      </PageHead>

      <section className="flex flex-wrap gap-4">
        {['new', 'called', 'assessment', 'client'].map((s, i) => <Stat key={s} label={c.s[i]} value={String(count(s))} hint=" " warn={s === 'new' && count(s) > 0} />)}
      </section>

      {adding && (
        <form onSubmit={save} className={`${card} grid gap-4 sm:grid-cols-2`}>
          <Field label={c.name}><input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className={inputCls} /></Field>
          <Field label={c.phone}><input type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} /></Field>
          <Field label={c.email}><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} /></Field>
          <Field label={c.area}><select value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className={inputCls}>{STAFF_REGIONS.map((r) => <option key={r} value={r}>{displayRegion(r, lang)}</option>)}</select></Field>
          <Field label={c.who} className="sm:col-span-2"><textarea rows={2} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} className={`${inputCls} py-2.5`} /></Field>
          <div className="sm:col-span-2"><button type="submit" className={btnPrimary}>{c.save}</button></div>
        </form>
      )}

      <FilterPills label={c.filter} options={[`${c.all} ${items.length}`, ...c.steps.map((s, i) => `${s} ${count(STEPS[i])}`)]} value={filter} onChange={setFilter} />

      {items.length === 0 ? <Empty>{c.empty}</Empty> : shown.length === 0 ? <Empty>{c.noneIn}</Empty> : (
        <div className="grid gap-4 lg:grid-cols-2">
          {shown.map((e) => (
            <article key={e.id} className={card}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><h2 className="text-lg font-bold">{nameOf(e)}</h2><p className="text-sm text-ink-soft">{[c.src[e.source], displayRegion(e.area || e.region, lang), e.town, e.careType || e.serviceType].filter(Boolean).join(' · ')}</p></div>
                <Chip tone={tone[stateOf(e.id)]}>{c.steps[STEPS.indexOf(stateOf(e.id))]}</Chip>
              </div>
              <p className="mt-2 break-words">{[e.phone, e.email].filter(Boolean).join(' · ')}</p>
              {isLiveInOutsideAreas(e.careType || e.serviceType, e.area || e.region) && <p className="mt-2"><Chip tone="info">{c.liveInOut}</Chip></p>}
              {(e.note || e.who || e.urgency) && <p className="mt-1 break-words text-ink-soft">{[e.who, e.urgency, e.note].filter(Boolean).join(' · ')}</p>}
              <p className="mt-1 text-sm text-ink-mute">{[e.createdAt ? `${c.received} ${fmtDate(e.createdAt, lang)}` : '', e.slot ? `${c.slot}: ${typeof e.slot === 'string' ? e.slot : [e.slot.day, e.slot.time].filter(Boolean).join(' ')}` : ''].filter(Boolean).join(' · ')}</p>
              <Field label={c.move} className="mt-3 max-w-[280px]">
                <select value={stateOf(e.id)} onChange={(ev) => move(e.id, ev.target.value)} className={inputCls}>{STEPS.map((s, i) => <option key={s} value={s}>{c.steps[i]}</option>)}</select>
              </Field>
            </article>
          ))}
        </div>
      )}
      <p className="text-sm text-ink-mute">{c.device}</p>
    </>
  );
};

export default AppEnquiries;
