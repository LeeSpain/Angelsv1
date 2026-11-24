import React, { useEffect, useMemo, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../services/api';
import { Client } from '../../types';
import { STAFF_REGIONS, displayRegion } from '../../config/regions';
import { Chip, Empty, Field, FilterPills, PageHead, SectionHead, Tone, btnPrimary, btnSecondary, card, fmtDate, inputCls, tdCls, thCls } from '../../components/app/ui';

/**
 * Clients and enquiries. Replaces the old "Clients" screen (pages/Clients.tsx).
 * Real records from services/api.ts: the client list, a client's details, adding a client, and
 * what visitors have sent from the website (price enquiries and assessment requests).
 */

const copy = {
  en: {
    title: 'Clients,', accent: 'and enquiries', sub: 'Everyone Angels cares for, and the enquiries waiting for an assessment.',
    add: 'Add a client', close: 'Close', search: 'Search by name or town', all: 'All regions',
    cols: ['Client', 'Region', 'Status', 'Care level'], none: 'No clients match.', pick: 'Choose a client from the list to see their record.',
    status: { Active: 'Active', Assessment: 'Assessment', Inactive: 'Inactive', Lead: 'Enquiry' } as Record<string, string>,
    level: { Low: 'Low', Medium: 'Medium', High: 'High', Standard: 'Standard', Pending: 'To assess' } as Record<string, string>,
    first: 'First name', last: 'Last name', region: 'Region', town: 'Town', phone: 'Phone', condition: 'Main need', save: 'Save client', saving: 'Saving…',
    details: 'Details', contact: 'Contact', born: 'Born', billing: 'Pays', gp: 'GP', access: 'Getting in',
    conditions: 'Conditions', meds: 'Medication', allergies: 'Allergies', contacts: 'Emergency contacts', notes: 'Latest notes', nothing: 'None recorded',
    enquiries: 'From the website', prices: 'Price enquiries', requests: 'Assessment bookings and requests', noEnq: 'Nothing yet. Enquiries appear here when a visitor sends a form.',
    enqNote: 'These are stored on this device only until the database is connected, so the whole team cannot see them yet.',
    booking: 'Booked a time', request: 'Asked for a call', when: 'Received',
  },
  es: {
    title: 'Clientes,', accent: 'y consultas', sub: 'Todas las personas a las que Angels cuida, y las consultas a la espera de valoración.',
    add: 'Añadir cliente', close: 'Cerrar', search: 'Buscar por nombre o localidad', all: 'Todas las zonas',
    cols: ['Cliente', 'Zona', 'Estado', 'Nivel de cuidado'], none: 'Ningún cliente coincide.', pick: 'Elige un cliente de la lista para ver su ficha.',
    status: { Active: 'Activo', Assessment: 'Valoración', Inactive: 'Inactivo', Lead: 'Consulta' } as Record<string, string>,
    level: { Low: 'Bajo', Medium: 'Medio', High: 'Alto', Standard: 'Estándar', Pending: 'Por valorar' } as Record<string, string>,
    first: 'Nombre', last: 'Apellidos', region: 'Zona', town: 'Localidad', phone: 'Teléfono', condition: 'Necesidad principal', save: 'Guardar cliente', saving: 'Guardando…',
    details: 'Datos', contact: 'Contacto', born: 'Nacimiento', billing: 'Pago', gp: 'Médico', access: 'Acceso a la casa',
    conditions: 'Enfermedades', meds: 'Medicación', allergies: 'Alergias', contacts: 'Contactos de urgencia', notes: 'Últimas notas', nothing: 'Nada registrado',
    enquiries: 'Desde la web', prices: 'Consultas de precios', requests: 'Reservas y solicitudes de valoración', noEnq: 'Aún nada. Las consultas aparecen aquí cuando un visitante envía un formulario.',
    enqNote: 'Se guardan solo en este dispositivo hasta que se conecte la base de datos, así que el resto del equipo aún no puede verlas.',
    booking: 'Reservó una hora', request: 'Pidió una llamada', when: 'Recibida',
  },
};

const statusTone: Record<string, Tone> = { Active: 'ok', Assessment: 'info', Inactive: 'grey', Lead: 'due' };

const AppClients: React.FC = () => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [clients, setClients] = useState<Client[]>([]);
  const [prices, setPrices] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [region, setRegion] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', region: STAFF_REGIONS[0] as string, city: '', phone: '', primaryCondition: '' });

  const load = () => api.clients.list().then(setClients).catch(() => setClients([]));
  useEffect(() => {
    load();
    api.priceRequest.list().then(setPrices).catch(() => {});
    api.appointment.list().then(setRequests).catch(() => {});
  }, []);

  const shown = useMemo(() => clients.filter((x) => {
    const text = `${x.firstName} ${x.lastName} ${x.city}`.toLowerCase();
    return text.includes(q.toLowerCase()) && (region === 0 || displayRegion(x.region) === STAFF_REGIONS[region - 1]);
  }), [clients, q, region]);
  const open = clients.find((x) => x.id === openId);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await api.clients.create({ ...form, region: form.region as any, status: 'Assessment', careLevel: 'Pending', allergies: [], emergencyContacts: [] } as any);
      await load();
      setOpenId(created.id);
      setAdding(false);
      setForm({ firstName: '', lastName: '', region: STAFF_REGIONS[0], city: '', phone: '', primaryCondition: '' });
    } finally { setSaving(false); }
  };

  const list = (items: string[] | undefined) => (items && items.length ? items.join(', ') : c.nothing);

  return (
    <>
      <PageHead title={c.title} accent={c.accent} sub={c.sub}>
        <button type="button" onClick={() => setAdding(!adding)} className={btnPrimary}>{adding ? c.close : c.add}</button>
      </PageHead>

      {adding && (
        <form onSubmit={save} className={`${card} grid gap-4 sm:grid-cols-2 lg:grid-cols-3`}>
          <Field label={c.first}><input required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className={inputCls} /></Field>
          <Field label={c.last}><input required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className={inputCls} /></Field>
          <Field label={c.region}>
            <select value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} className={inputCls}>{STAFF_REGIONS.map((r) => <option key={r}>{r}</option>)}</select>
          </Field>
          <Field label={c.town}><input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={inputCls} /></Field>
          <Field label={c.phone}><input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} /></Field>
          <Field label={c.condition}><input value={form.primaryCondition} onChange={(e) => setForm({ ...form, primaryCondition: e.target.value })} className={inputCls} /></Field>
          <div className="sm:col-span-2 lg:col-span-3"><button type="submit" disabled={saving} className={btnPrimary}>{saving ? c.saving : c.save}</button></div>
        </form>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <section className={card}>
          <div className="flex flex-wrap items-center gap-3">
            <label className="min-w-[220px] flex-1"><span className="sr-only">{c.search}</span>
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={c.search} className={inputCls} />
            </label>
            <FilterPills label={c.region} options={[c.all, ...STAFF_REGIONS]} value={region} onChange={setRegion} />
          </div>
          {shown.length === 0 ? <div className="mt-4"><Empty>{c.none}</Empty></div> : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-[15px]">
                <thead><tr className="border-b border-line">{c.cols.map((h) => <th key={h} scope="col" className={thCls}>{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-line">
                  {shown.map((x) => (
                    <tr key={x.id} className={openId === x.id ? 'bg-red-soft' : ''}>
                      <td className={tdCls}>
                        <button type="button" onClick={() => setOpenId(x.id)} className="text-left font-semibold text-ink underline decoration-[#C9CDD2] underline-offset-4 hover:text-red-dark">{x.firstName} {x.lastName}</button>
                        <div className="text-sm text-ink-soft">{x.city}</div>
                      </td>
                      <td className={tdCls}>{displayRegion(x.region)}</td>
                      <td className={tdCls}><Chip tone={statusTone[x.status] || 'grey'}>{c.status[x.status] || x.status}</Chip></td>
                      <td className={tdCls}>{c.level[x.careLevel] || x.careLevel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className={card} aria-live="polite">
          {!open ? <Empty>{c.pick}</Empty> : (
            <>
              <SectionHead title={`${open.firstName} ${open.lastName}`} right={<Chip tone={statusTone[open.status] || 'grey'}>{c.status[open.status] || open.status}</Chip>} />
              <p className="text-ink-soft">{open.city} · {displayRegion(open.region)}{open.primaryCondition ? ` · ${open.primaryCondition}` : ''}</p>
              <dl className="mt-3 divide-y divide-line">
                {[
                  [c.contact, [open.phone, open.email].filter(Boolean).join(' · ') || c.nothing],
                  [c.born, fmtDate(open.dob, lang) || c.nothing],
                  [c.billing, open.billingType || c.nothing],
                  [c.gp, [open.gpName, open.gpClinic, open.gpPhone].filter(Boolean).join(' · ') || c.nothing],
                  [c.access, open.accessInstructions || c.nothing],
                  [c.conditions, list((open.medicalConditions || []).map((m: any) => m.name || m.condition || String(m)))],
                  [c.meds, list((open.medications || []).map((m: any) => [m.name, m.dosage].filter(Boolean).join(' ')))],
                  [c.allergies, list(open.allergies)],
                  [c.contacts, list((open.emergencyContacts || []).map((e: any) => [e.name, e.relationship, e.phone].filter(Boolean).join(', ')))],
                ].map(([k, v]) => (
                  <div key={k} className="grid gap-1 py-2.5 sm:grid-cols-[150px_1fr]"><dt className="text-sm font-semibold text-ink-soft">{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
              <h3 className="mt-4 font-bold">{c.notes}</h3>
              {(open.recentNotes || []).length === 0 ? <p className="text-ink-soft">{c.nothing}</p> : (
                <ul className="mt-1 divide-y divide-line">
                  {(open.recentNotes || []).slice(0, 4).map((n: any, i: number) => (
                    <li key={n.id || i} className="py-2.5"><div className="text-sm font-semibold text-ink-soft">{[n.author || n.authorName, fmtDate(n.date || n.timestamp, lang)].filter(Boolean).join(' · ')}</div><div>{n.content || n.text || n.note}</div></li>
                  ))}
                </ul>
              )}
              <button type="button" onClick={() => setOpenId(null)} className={`${btnSecondary} mt-4`}>{c.close}</button>
            </>
          )}
        </section>
      </div>

      <section className={card}>
        <SectionHead title={c.enquiries} right={<Chip tone={prices.length + requests.length ? 'due' : 'grey'}>{prices.length + requests.length}</Chip>} />
        {prices.length + requests.length === 0 ? <div className="mt-3"><Empty>{c.noEnq}</Empty></div> : (
          <div className="mt-3 grid gap-5 lg:grid-cols-2">
            {[[c.prices, prices], [c.requests, requests]].map(([title, items]: any) => (
              <div key={title}>
                <h3 className="font-bold">{title}</h3>
                <ul className="mt-1 divide-y divide-line">
                  {[...items].reverse().map((e: any) => (
                    <li key={e.id} className="py-2.5">
                      <div className="font-semibold">{e.fullName || e.name || [e.firstName, e.lastName].filter(Boolean).join(' ') || e.email}</div>
                      <div className="text-sm text-ink-soft">{[e.area || e.region, e.careType || e.serviceType, e.phone, e.email].filter(Boolean).join(' · ')}</div>
                      <div className="text-sm text-ink-mute">{[e.kind === 'booking' ? c.booking : e.kind === 'request' ? c.request : '', e.createdAt ? `${c.when} ${fmtDate(e.createdAt, lang)}` : ''].filter(Boolean).join(' · ')}</div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
        <p className="mt-3 text-sm text-ink-mute">{c.enqNote}</p>
      </section>
    </>
  );
};

export default AppClients;
