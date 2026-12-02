import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../services/api';
import { LeaveRequest, Shift, Staff, User } from '../../types';
import { STAFF_REGIONS, displayRegion } from '../../config/regions';
import { Chip, Empty, Field, FilterPills, PageHead, SectionHead, Stat, Tone, btnPrimary, btnSecondary, card, fmtDate, inputCls, tdCls, thCls } from '../../components/app/ui';

/**
 * Team: staff records, documents and leave. Replaces the old "HR Personnel" screen
 * (pages/HRPersonnel.tsx). Real records from services/api.ts. Pay rates are not shown here;
 * they belong with the rate card and pay bands in the money phase.
 */

const copy = {
  en: {
    title: 'Team,', accent: 'people and documents', sub: 'Who works for Angels, whether their documents are in order, and leave waiting for an answer.',
    add: 'Add a staff member', close: 'Close', joining: 'Staff joining', recruiting: 'Recruiting',
    s: ['Active staff', 'Documents in order', 'Need attention', 'Leave to answer'],
    search: 'Search by name', all: 'All regions', region: 'Region', cols: ['Name', 'Role', 'Region', 'Documents'],
    comp: { Compliant: 'In order', 'Docs Expiring': 'Expiring soon', 'Non-Compliant': 'Not in order', 'Missing Docs': 'Missing', Unknown: 'Not checked' } as Record<string, string>,
    none: 'No staff match.', pick: 'Choose a person from the list to see their record.',
    first: 'First name', last: 'Last name', email: 'Email', phone: 'Phone', role: 'Role', roles: ['Carer', 'Live-in carer', 'Night carer', 'Registered nurse', 'Lead nurse'], save: 'Save', saving: 'Saving…',
    newNote: 'A new person starts as "Not checked" and cannot go on the rota until their documents are verified.',
    contact: 'Contact', started: 'Started', employment: 'Contract', docs: 'Documents', noDocs: 'No documents on file.', expires: 'expires', doc: { verified: 'Verified', pending: 'To check', rejected: 'Rejected' } as Record<string, string>,
    canRota: 'Can go on the rota', cannotRota: 'Cannot go on the rota yet',
    leave: 'Leave requests', noLeave: 'No leave requests.', approve: 'Approve', decline: 'Decline', clash: (n: number) => `${n} ${n === 1 ? 'visit' : 'visits'} to cover`, noClash: 'No visits affected', openRota: 'Open rota',
    lt: { Annual: 'Annual leave', Sick: 'Sick leave', Personal: 'Personal', Maternity: 'Maternity or paternity', Unpaid: 'Unpaid' } as Record<string, string>,
    ls: { Pending: 'Waiting', Approved: 'Approved', Rejected: 'Declined' } as Record<string, string>,
  },
  es: {
    title: 'Equipo,', accent: 'personas y documentos', sub: 'Quién trabaja en Angels, si sus documentos están en regla y las ausencias pendientes de respuesta.',
    add: 'Añadir personal', close: 'Cerrar', joining: 'Incorporaciones', recruiting: 'Selección',
    s: ['Personal activo', 'Documentos en regla', 'Requieren atención', 'Ausencias por responder'],
    search: 'Buscar por nombre', all: 'Todas las zonas', region: 'Zona', cols: ['Nombre', 'Puesto', 'Zona', 'Documentos'],
    comp: { Compliant: 'En regla', 'Docs Expiring': 'Caducan pronto', 'Non-Compliant': 'No en regla', 'Missing Docs': 'Faltan', Unknown: 'Sin comprobar' } as Record<string, string>,
    none: 'Nadie coincide.', pick: 'Elige una persona de la lista para ver su ficha.',
    first: 'Nombre', last: 'Apellidos', email: 'Correo', phone: 'Teléfono', role: 'Puesto', roles: ['Cuidador/a', 'Cuidador/a interno/a', 'Cuidador/a de noche', 'Enfermero/a', 'Enfermera responsable'], save: 'Guardar', saving: 'Guardando…',
    newNote: 'Una persona nueva empieza como «Sin comprobar» y no puede entrar en el cuadrante hasta verificar sus documentos.',
    contact: 'Contacto', started: 'Inicio', employment: 'Contrato', docs: 'Documentos', noDocs: 'No hay documentos archivados.', expires: 'caduca', doc: { verified: 'Verificado', pending: 'Por comprobar', rejected: 'Rechazado' } as Record<string, string>,
    canRota: 'Puede entrar en el cuadrante', cannotRota: 'Aún no puede entrar en el cuadrante',
    leave: 'Solicitudes de ausencia', noLeave: 'No hay solicitudes de ausencia.', approve: 'Aprobar', decline: 'Rechazar', clash: (n: number) => `${n} ${n === 1 ? 'visita' : 'visitas'} por cubrir`, noClash: 'Ninguna visita afectada', openRota: 'Abrir cuadrante',
    lt: { Annual: 'Vacaciones', Sick: 'Baja médica', Personal: 'Asuntos propios', Maternity: 'Maternidad o paternidad', Unpaid: 'Sin sueldo' } as Record<string, string>,
    ls: { Pending: 'En espera', Approved: 'Aprobada', Rejected: 'Rechazada' } as Record<string, string>,
  },
};

const ROLE_KEYS = ['Carer', 'Live-in Carer', 'Night Carer', 'Registered Nurse', 'Lead Nurse'];
const compTone: Record<string, Tone> = { Compliant: 'ok', 'Docs Expiring': 'due', 'Non-Compliant': 'red', 'Missing Docs': 'red', Unknown: 'grey' };
const docTone: Record<string, Tone> = { verified: 'ok', pending: 'due', rejected: 'red' };

const AppTeam: React.FC<{ user: User }> = ({ user }) => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [staff, setStaff] = useState<Staff[]>([]);
  const [leave, setLeave] = useState<LeaveRequest[]>([]);
  const [q, setQ] = useState('');
  const [region, setRegion] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', role: 0, region: STAFF_REGIONS[0] as string });

  const load = () => api.staff.list().then(setStaff).catch(() => setStaff([]));
  const [shiftList, setShiftList] = useState<Shift[]>([]);
  useEffect(() => { api.shifts.list().then(setShiftList).catch(() => {}); }, []);
  const loadLeave = () => api.leaveRequests.list().then(setLeave).catch(() => setLeave([]));
  useEffect(() => { load(); loadLeave(); }, []);

  const shown = useMemo(() => staff.filter((x) => `${x.firstName} ${x.lastName}`.toLowerCase().includes(q.toLowerCase()) && (region === 0 || displayRegion(x.region) === STAFF_REGIONS[region - 1])), [staff, q, region]);
  const open = staff.find((x) => x.id === openId);
  const active = staff.filter((x) => x.status === 'Active');
  const ok = active.filter((x) => x.complianceStatus === 'Compliant').length;
  const pending = leave.filter((l) => String(l.status) === 'Pending');

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await api.staff.create({ firstName: form.firstName, lastName: form.lastName, email: form.email, phone: form.phone, role: ROLE_KEYS[form.role], region: form.region as any, status: 'Active', complianceStatus: 'Unknown', startDate: new Date().toISOString().slice(0, 10), availability: [] } as any);
      await load(); setOpenId(created.id); setAdding(false);
      setForm({ firstName: '', lastName: '', email: '', phone: '', role: 0, region: STAFF_REGIONS[0] });
    } finally { setSaving(false); }
  };
  const answer = async (id: string, status: 'Approved' | 'Rejected') => { await api.leaveRequests.updateStatus(id, status as any, user.name); await loadLeave(); };
  const roleLabel = (r: string) => { const i = ROLE_KEYS.findIndex((k) => k.toLowerCase() === (r || '').toLowerCase()); return i >= 0 ? c.roles[i] : r; };

  return (
    <>
      <PageHead title={c.title} accent={c.accent} sub={c.sub}>
        <Link to="/recruiting" className={btnSecondary}>{c.recruiting}</Link>
        <Link to="/joining" className={btnSecondary}>{c.joining}</Link>
        <button type="button" onClick={() => setAdding(!adding)} className={btnPrimary}>{adding ? c.close : c.add}</button>
      </PageHead>

      <section className="flex flex-wrap gap-4">
        <Stat label={c.s[0]} value={String(active.length)} hint=" " />
        <Stat label={c.s[1]} value={String(ok)} hint=" " />
        <Stat label={c.s[2]} value={String(active.length - ok)} hint=" " warn={active.length - ok > 0} />
        <Stat label={c.s[3]} value={String(pending.length)} hint=" " warn={pending.length > 0} />
      </section>

      {adding && (
        <form onSubmit={save} className={`${card} grid gap-4 sm:grid-cols-2 lg:grid-cols-3`}>
          <Field label={c.first}><input required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className={inputCls} /></Field>
          <Field label={c.last}><input required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className={inputCls} /></Field>
          <Field label={c.email}><input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} /></Field>
          <Field label={c.phone}><input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} /></Field>
          <Field label={c.role}><select value={form.role} onChange={(e) => setForm({ ...form, role: Number(e.target.value) })} className={inputCls}>{c.roles.map((r, i) => <option key={r} value={i}>{r}</option>)}</select></Field>
          <Field label={c.region}><select value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} className={inputCls}>{STAFF_REGIONS.map((r) => <option key={r} value={r}>{displayRegion(r, lang)}</option>)}</select></Field>
          <p className="text-sm text-ink-mute sm:col-span-2 lg:col-span-3">{c.newNote}</p>
          <div className="sm:col-span-2 lg:col-span-3"><button type="submit" disabled={saving} className={btnPrimary}>{saving ? c.saving : c.save}</button></div>
        </form>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <section className={card}>
          <div className="flex flex-wrap items-center gap-3">
            <label className="min-w-[220px] flex-1"><span className="sr-only">{c.search}</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={c.search} className={inputCls} /></label>
            <FilterPills label={c.region} options={[c.all, ...STAFF_REGIONS.map((r) => displayRegion(r, lang))]} value={region} onChange={setRegion} />
          </div>
          {shown.length === 0 ? <div className="mt-4"><Empty>{c.none}</Empty></div> : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-[15px]">
                <thead><tr className="border-b border-line">{c.cols.map((h) => <th key={h} scope="col" className={thCls}>{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-line">
                  {shown.map((x) => (
                    <tr key={x.id} className={openId === x.id ? 'bg-red-soft' : ''}>
                      <td className={tdCls}><button type="button" onClick={() => setOpenId(x.id)} className="text-left font-semibold underline decoration-[#C9CDD2] underline-offset-4 hover:text-red-dark">{x.firstName} {x.lastName}</button></td>
                      <td className={tdCls}>{roleLabel(x.role)}</td>
                      <td className={tdCls}>{displayRegion(x.region, lang)}</td>
                      <td className={tdCls}><Chip tone={compTone[x.complianceStatus] || 'grey'}>{c.comp[x.complianceStatus] || x.complianceStatus}</Chip></td>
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
              <SectionHead title={`${open.firstName} ${open.lastName}`} right={<Chip tone={open.complianceStatus === 'Compliant' ? 'ok' : 'red'}>{open.complianceStatus === 'Compliant' ? c.canRota : c.cannotRota}</Chip>} />
              <p className="text-ink-soft">{roleLabel(open.role)} · {displayRegion(open.region, lang)}</p>
              <dl className="mt-3 divide-y divide-line">
                {[[c.contact, [open.phone, open.email].filter(Boolean).join(' · ')], [c.started, fmtDate(open.startDate, lang)], [c.employment, String(open.employmentType || '')]].filter(([, v]) => v).map(([k, v]) => (
                  <div key={k} className="grid gap-1 py-2.5 sm:grid-cols-[120px_1fr]"><dt className="text-sm font-semibold text-ink-soft">{k}</dt><dd className="break-words">{v}</dd></div>
                ))}
              </dl>
              <h3 className="mt-4 font-bold">{c.docs}</h3>
              {(open.documents || []).length === 0 ? <p className="text-ink-soft">{c.noDocs}</p> : (
                <ul className="mt-1 divide-y divide-line">
                  {(open.documents || []).map((d) => (
                    <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <span><span className="font-semibold">{d.name || d.type}</span>{d.expiryDate ? <span className="text-sm text-ink-soft"> · {c.expires} {fmtDate(d.expiryDate, lang)}</span> : null}</span>
                      <Chip tone={docTone[d.status] || 'grey'}>{c.doc[d.status] || d.status}</Chip>
                    </li>
                  ))}
                </ul>
              )}
              <button type="button" onClick={() => setOpenId(null)} className={`${btnSecondary} mt-4`}>{c.close}</button>
            </>
          )}
        </section>
      </div>

      <section className={card}>
        <SectionHead title={c.leave} right={<Chip tone={pending.length ? 'due' : 'grey'}>{pending.length}</Chip>} />
        {leave.length === 0 ? <div className="mt-3"><Empty>{c.noLeave}</Empty></div> : (
          <ul className="mt-2 divide-y divide-line">
            {leave.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                <div className="min-w-[220px] flex-1">
                  <div className="font-semibold">{l.staffName} · {c.lt[l.type] || l.type}</div>
                  <div className="text-sm text-ink-soft">{fmtDate(l.startDate, lang)} – {fmtDate(l.endDate, lang)}{l.reason ? ` · ${l.reason}` : ''}</div>
                  {(() => { const n = shiftList.filter((x) => x.staffId === l.staffId && x.date >= l.startDate && x.date <= l.endDate).length; return n > 0 ? <Link to="/rota" className="text-sm font-semibold text-status-due underline">{c.clash(n)} · {c.openRota}</Link> : <div className="text-sm text-ink-mute">{c.noClash}</div>; })()}
                </div>
                <Chip tone={String(l.status) === 'Pending' ? 'due' : String(l.status) === 'Approved' ? 'ok' : 'grey'}>{c.ls[String(l.status)] || String(l.status)}</Chip>
                {String(l.status) === 'Pending' && (
                  <>
                    <button type="button" onClick={() => answer(l.id, 'Approved')} className={`${btnPrimary} min-h-[40px] text-sm`}>{c.approve}</button>
                    <button type="button" onClick={() => answer(l.id, 'Rejected')} className={`${btnSecondary} min-h-[40px] text-sm`}>{c.decline}</button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
};

export default AppTeam;
