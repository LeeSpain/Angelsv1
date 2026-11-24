import React, { useEffect, useMemo, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../services/api';
import { Client, Shift, Staff } from '../../types';
import { STAFF_REGIONS, displayRegion } from '../../config/regions';
import { Chip, Empty, Field, FilterPills, PageHead, Tone, btnPrimary, btnSecondary, card, inputCls } from '../../components/app/ui';

/**
 * Rota: the week's visits and shifts. Replaces the old "Schedule" screen (pages/Schedule.tsx).
 * Real shifts from services/api.ts. A carer whose documents are not verified cannot be put on
 * the rota (docs/PLATFORM-BRIEF.md, Staff and HR): the form refuses and says why.
 */

const copy = {
  en: {
    title: 'Rota,', accent: 'this week', prev: 'Previous week', next: 'Next week', thisWeek: 'This week', add: 'Add a visit or shift', close: 'Close',
    all: 'All regions', region: 'Region', today: 'today', none: 'Nothing planned',
    date: 'Date', from: 'From', to: 'To', client: 'Client', carer: 'Carer', type: 'Type', types: ['Visit', 'Live-in day', 'Night shift', 'Assessment'], save: 'Add to rota', saving: 'Saving…',
    choose: 'Choose…', notCleared: 'not cleared', blocked: (n: string) => `${n} cannot go on the rota yet: their documents are not verified. Open Team to see what is missing.`,
    order: 'The finish time must be after the start time.', noCover: 'No carer', empty: 'No visits or shifts this week. Use "Add a visit or shift" to plan one.',
    hours: (n: string) => `${n} ${n === '1' ? 'hour' : 'hours'} planned this week`, count: (n: number) => (n === 1 ? '1 visit or shift' : `${n} visits and shifts`),
    status: { Scheduled: 'Planned', Confirmed: 'Confirmed', Sent: 'Sent', Draft: 'Draft', Completed: 'Done', 'In Progress': 'Under way', Cancelled: 'Cancelled' } as Record<string, string>,
  },
  es: {
    title: 'Cuadrante,', accent: 'esta semana', prev: 'Semana anterior', next: 'Semana siguiente', thisWeek: 'Esta semana', add: 'Añadir visita o turno', close: 'Cerrar',
    all: 'Todas las zonas', region: 'Zona', today: 'hoy', none: 'Nada previsto',
    date: 'Fecha', from: 'Desde', to: 'Hasta', client: 'Cliente', carer: 'Cuidador', type: 'Tipo', types: ['Visita', 'Día de interna', 'Turno de noche', 'Valoración'], save: 'Añadir al cuadrante', saving: 'Guardando…',
    choose: 'Elegir…', notCleared: 'sin autorizar', blocked: (n: string) => `${n} aún no puede entrar en el cuadrante: sus documentos no están verificados. Abre Equipo para ver qué falta.`,
    order: 'La hora de fin debe ser posterior a la de inicio.', noCover: 'Sin cuidador', empty: 'No hay visitas ni turnos esta semana. Usa «Añadir visita o turno» para planificar.',
    hours: (n: string) => (n === '1' ? '1 hora prevista esta semana' : `${n} horas previstas esta semana`), count: (n: number) => (n === 1 ? '1 visita o turno' : `${n} visitas y turnos`),
    status: { Scheduled: 'Prevista', Confirmed: 'Confirmada', Sent: 'Enviada', Draft: 'Borrador', Completed: 'Hecha', 'In Progress': 'En curso', Cancelled: 'Cancelada' } as Record<string, string>,
  },
};

const TYPE_KEYS = ['Visit', 'Live-in', 'Night', 'Assessment'];
const tone: Record<string, Tone> = { Completed: 'ok', 'In Progress': 'info', Cancelled: 'grey', Draft: 'due', Confirmed: 'ok' };
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const monday = (offset: number) => { const d = new Date(); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day + offset * 7); d.setHours(0, 0, 0, 0); return d; };
const mins = (t: string) => { const [h, m] = (t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };

const AppRota: React.FC = () => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [week, setWeek] = useState(0);
  const [region, setRegion] = useState(0);
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ date: iso(new Date()), startTime: '09:00', endTime: '10:00', clientId: '', staffId: '', type: 0 });

  const load = () => api.shifts.list().then(setShifts).catch(() => setShifts([]));
  useEffect(() => { load(); api.clients.list().then(setClients).catch(() => {}); api.staff.list().then(setStaff).catch(() => {}); }, []);

  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => { const d = monday(week); d.setDate(d.getDate() + i); return d; }), [week]);
  const clientOf = (id: string) => clients.find((x) => x.id === id);
  const staffOf = (id: string) => staff.find((x) => x.id === id);
  const inRegion = (s: Shift) => region === 0 || displayRegion(clientOf(s.clientId)?.region) === STAFF_REGIONS[region - 1];
  const weekShifts = shifts.filter((s) => days.some((d) => iso(d) === s.date) && inRegion(s));
  const hours = weekShifts.reduce((n, s) => n + Math.max(0, mins(s.endTime) - mins(s.startTime)) / 60, 0);
  const todayIso = iso(new Date());

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (mins(form.endTime) <= mins(form.startTime)) { setError(c.order); return; }
    const person = staffOf(form.staffId);
    if (person && person.complianceStatus !== 'Compliant') { setError(c.blocked(`${person.firstName} ${person.lastName}`)); return; }
    setSaving(true);
    try {
      await api.shifts.create({ date: form.date, startTime: form.startTime, endTime: form.endTime, clientId: form.clientId, staffId: form.staffId, type: TYPE_KEYS[form.type], status: 'Scheduled' });
      await load();
      setAdding(false);
    } finally { setSaving(false); }
  };

  return (
    <>
      <PageHead title={c.title} accent={week === 0 ? c.accent : `${days[0].toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-GB', { day: 'numeric', month: 'short' })} – ${days[6].toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-GB', { day: 'numeric', month: 'short' })}`}
        sub={`${c.count(weekShifts.length)} · ${c.hours(hours.toFixed(1).replace('.0', ''))}`}>
        <button type="button" onClick={() => setWeek(week - 1)} className={btnSecondary}>{c.prev}</button>
        {week !== 0 && <button type="button" onClick={() => setWeek(0)} className={btnSecondary}>{c.thisWeek}</button>}
        <button type="button" onClick={() => setWeek(week + 1)} className={btnSecondary}>{c.next}</button>
        <button type="button" onClick={() => { setAdding(!adding); setError(null); }} className={btnPrimary}>{adding ? c.close : c.add}</button>
      </PageHead>

      {adding && (
        <form onSubmit={save} className={`${card} grid gap-4 sm:grid-cols-2 lg:grid-cols-3`}>
          <Field label={c.date}><input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputCls} /></Field>
          <Field label={c.from}><input type="time" required value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} className={inputCls} /></Field>
          <Field label={c.to}><input type="time" required value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} className={inputCls} /></Field>
          <Field label={c.client}>
            <select required value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })} className={inputCls}>
              <option value="">{c.choose}</option>
              {clients.map((x) => <option key={x.id} value={x.id}>{x.firstName} {x.lastName} · {x.city}</option>)}
            </select>
          </Field>
          <Field label={c.carer}>
            <select required value={form.staffId} onChange={(e) => setForm({ ...form, staffId: e.target.value })} className={inputCls}>
              <option value="">{c.choose}</option>
              {staff.filter((x) => x.status === 'Active').map((x) => <option key={x.id} value={x.id}>{x.firstName} {x.lastName}{x.complianceStatus !== 'Compliant' ? ` (${c.notCleared})` : ''}</option>)}
            </select>
          </Field>
          <Field label={c.type}>
            <select value={form.type} onChange={(e) => setForm({ ...form, type: Number(e.target.value) })} className={inputCls}>{c.types.map((t, i) => <option key={t} value={i}>{t}</option>)}</select>
          </Field>
          {error && <p role="alert" className="rounded-xl bg-red-soft p-3 font-semibold text-red-deep sm:col-span-2 lg:col-span-3">{error}</p>}
          <div className="sm:col-span-2 lg:col-span-3"><button type="submit" disabled={saving} className={btnPrimary}>{saving ? c.saving : c.save}</button></div>
        </form>
      )}

      <FilterPills label={c.region} options={[c.all, ...STAFF_REGIONS.map((r) => displayRegion(r, lang))]} value={region} onChange={setRegion} />

      {weekShifts.length === 0 && <Empty>{c.empty}</Empty>}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-7">
        {days.map((d) => {
          const key = iso(d);
          const list = weekShifts.filter((s) => s.date === key).sort((a, b) => mins(a.startTime) - mins(b.startTime));
          const isToday = key === todayIso;
          return (
            <div key={key} className={`min-w-0 rounded-2xl border p-3 ${isToday ? 'border-red-tint bg-red-soft/50' : 'border-line bg-white'}`}>
              <h2 className={`text-[15px] font-bold ${isToday ? 'text-red-deep' : ''}`}>
                {d.toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-GB', { weekday: 'short', day: 'numeric' })}{isToday ? ` · ${c.today}` : ''}
              </h2>
              {list.length === 0 ? <p className="mt-2 text-sm text-ink-mute">{c.none}</p> : (
                <ul className="mt-2 flex flex-col gap-2">
                  {list.map((s) => {
                    const cl = clientOf(s.clientId); const st = staffOf(s.staffId);
                    const typeIdx = TYPE_KEYS.indexOf(s.type);
                    return (
                      <li key={s.id} className="rounded-xl border border-line bg-white p-2.5 text-sm">
                        <div className="font-bold tabular-nums">{s.startTime} – {s.endTime}</div>
                        <div className="font-semibold">{cl ? `${cl.firstName} ${cl.lastName}` : s.clientId}</div>
                        <div className={st ? 'text-ink-soft' : 'font-semibold text-red-deep'}>{st ? `${st.firstName} ${st.lastName}` : c.noCover}</div>
                        <div className="mt-1.5 flex flex-wrap gap-1.5"><Chip>{typeIdx >= 0 ? c.types[typeIdx] : s.type}</Chip><Chip tone={tone[s.status] || 'grey'}>{c.status[s.status] || s.status}</Chip></div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </section>
    </>
  );
};

export default AppRota;
