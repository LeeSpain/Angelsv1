import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../services/api';
import { Client, LeaveRequest, Shift, Staff, User } from '../../types';
import CarerFrame from '../../components/app/CarerFrame';
import { displayRegion } from '../../config/regions';
import { Chip, Empty, Field, btnPrimary, btnSecondary, card, fmtDate, inputCls } from '../../components/app/ui';

/**
 * Carer phone: "My rota" and "Me". Replaces the old staff portal (pages/StaffPortal.tsx).
 * Real records from services/api.ts for the person signed in: their coming visits, their
 * leave requests (they can ask for leave) and their own details and documents.
 */

const copy = {
  en: {
    rotaTitle: 'My rota', meTitle: 'Me', noRecord: 'Your staff record is not linked to this sign-in yet, so there is nothing to show. The office links it when you join.',
    coming: 'Coming up', noShifts: 'No visits planned for you yet.', past: 'Done', swap: 'Ask to swap', swapAsked: 'Swap asked',
    cantMake: "Can't make it", cantAsked: 'Office told', today: 'Today', unwell: 'I am unwell and cannot work today', unwellSent: 'Sent. The office can see it and will find cover. Get well soon.',
    leave: 'Time off and holiday', ask: 'Ask for time off', cancel: 'Withdraw', days: (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`,
    clash: (n: number) => `You have ${n} ${n === 1 ? 'visit' : 'visits'} in these dates. The office sees them and arranges cover when it answers.`, noClash: 'No visits planned in these dates.',
    sumTitle: 'This year', sumApproved: 'Holiday approved', sumWaiting: 'Waiting for an answer', sumHint: 'Your holiday allowance is in your contract. Ask the office if you are unsure how many days you have left.', msgOffice: 'Message the office',
    leaveSent: 'Request sent. You will see the answer here.', close: 'Close', type: 'Type', from: 'From', to: 'To', reason: 'Reason', send: 'Send request', noLeave: 'You have not asked for any leave.',
    order: 'The last day must be on or after the first day.',
    lt: { Annual: 'Annual leave', Sick: 'Sick leave', Personal: 'Personal', Maternity: 'Maternity or paternity', Unpaid: 'Unpaid' } as Record<string, string>,
    ls: { Pending: 'Waiting', Approved: 'Approved', Rejected: 'Declined' } as Record<string, string>,
    details: 'My details', role: 'Role', region: 'Region', phone: 'Phone', email: 'Email', started: 'Started', change: 'To change your details, message or call the office.',
    docs: 'My documents', noDocs: 'No documents on file.', expires: 'expires', doc: { verified: 'Verified', pending: 'Being checked', rejected: 'Rejected' } as Record<string, string>,
  },
  es: {
    rotaTitle: 'Mi cuadrante', meTitle: 'Yo', noRecord: 'Tu ficha de personal aún no está vinculada a este acceso, así que no hay nada que mostrar. La oficina la vincula cuando te incorporas.',
    coming: 'Próximamente', noShifts: 'Aún no tienes visitas previstas.', past: 'Hecha', swap: 'Pedir cambio', swapAsked: 'Cambio pedido',
    cantMake: 'No puedo ir', cantAsked: 'Oficina avisada', today: 'Hoy', unwell: 'Estoy mala y hoy no puedo trabajar', unwellSent: 'Enviado. La oficina lo ve y buscará cobertura. Que te mejores.',
    leave: 'Ausencias y vacaciones', ask: 'Pedir ausencia', cancel: 'Retirar', days: (n: number) => `${n} ${n === 1 ? 'día' : 'días'}`,
    clash: (n: number) => `Tienes ${n} ${n === 1 ? 'visita' : 'visitas'} en estas fechas. La oficina las ve y organiza la cobertura al responder.`, noClash: 'No hay visitas previstas en estas fechas.',
    sumTitle: 'Este año', sumApproved: 'Vacaciones aprobadas', sumWaiting: 'A la espera de respuesta', sumHint: 'Tus días de vacaciones figuran en tu contrato. Pregunta en la oficina si no sabes cuántos te quedan.', msgOffice: 'Escribir a la oficina',
    leaveSent: 'Solicitud enviada. Verás aquí la respuesta.', close: 'Cerrar', type: 'Tipo', from: 'Desde', to: 'Hasta', reason: 'Motivo', send: 'Enviar solicitud', noLeave: 'No has pedido ninguna ausencia.',
    order: 'El último día debe ser igual o posterior al primero.',
    lt: { Annual: 'Vacaciones', Sick: 'Baja médica', Personal: 'Asuntos propios', Maternity: 'Maternidad o paternidad', Unpaid: 'Sin sueldo' } as Record<string, string>,
    ls: { Pending: 'En espera', Approved: 'Aprobada', Rejected: 'Rechazada' } as Record<string, string>,
    details: 'Mis datos', role: 'Puesto', region: 'Zona', phone: 'Teléfono', email: 'Correo', started: 'Inicio', change: 'Para cambiar tus datos, escribe o llama a la oficina.',
    docs: 'Mis documentos', noDocs: 'No hay documentos archivados.', expires: 'caduca', doc: { verified: 'Verificado', pending: 'En comprobación', rejected: 'Rechazado' } as Record<string, string>,
  },
};

const dayCount = (a: string, b: string) => Math.max(0, Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000) + 1);
const LEAVE_TYPES = ['Annual', 'Sick', 'Personal', 'Maternity', 'Unpaid'];

const CarerMore: React.FC<{ user: User; onLogout: () => void; tab: 'rota' | 'me' }> = ({ user, onLogout, tab }) => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [me, setMe] = useState<Staff | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [leave, setLeave] = useState<LeaveRequest[]>([]);
  const { search } = useLocation();
  const [asking, setAsking] = useState(new URLSearchParams(search).get('leave') === '1');
  const [sent, setSent] = useState(false);
  const [cantMade, setCantMade] = useState<string[]>([]);
  const [sickSent, setSickSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({ type: 'Annual', startDate: today, endDate: today, reason: '' });

  useEffect(() => {
    api.staff.list().then((list) => {
      const mine = list.find((s) => s.email && s.email.toLowerCase() === (user.email || '').toLowerCase()) || null;
      setMe(mine); setLoaded(true);
      if (mine) {
        api.shifts.list().then((all) => setShifts(all.filter((s) => s.staffId === mine.id).sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime)))).catch(() => {});
        api.leaveRequests.list(mine.id).then(setLeave).catch(() => {});
      }
    }).catch(() => setLoaded(true));
    api.clients.list().then(setClients).catch(() => {});
  }, [user.email]);

  const clientName = (id: string) => { const x = clients.find((k) => k.id === id); return x ? `${x.firstName} ${x.lastName} · ${x.city}` : id; };
  const [swapped, setSwapped] = useState<string[]>([]);
  const askSwap = async (s: Shift) => {
    await api.requests.create({ kind: 'swap', from: user.name, fromRole: 'carer', text: `${s.date} ${s.startTime}–${s.endTime}`, about: clientName(s.clientId) });
    setSwapped([...swapped, s.id]);
  };
  const cantMake = async (sh: Shift) => {
    await api.requests.create({ kind: 'cant-make', from: user.name, fromRole: 'carer', text: `${sh.date} ${sh.startTime}–${sh.endTime}`, about: clientName(sh.clientId) });
    setCantMade([...cantMade, sh.id]);
  };
  const sickToday = async () => {
    await api.requests.create({ kind: 'sick-today', from: user.name, fromRole: 'carer', text: today });
    setSickSent(true);
  };
  const cancelLeave = async (id: string) => { await api.leaveRequests.cancel(id); if (me) setLeave(await api.leaveRequests.list(me.id)); };
  useEffect(() => { if (asking && new URLSearchParams(search).get('leave') === '1') document.getElementById('leave')?.scrollIntoView({ block: 'start' }); }, [asking, search, loaded]);
  const thisYear = String(new Date().getFullYear());
  const sumDays = (st: string) => leave.filter((l) => String(l.status) === st && l.type === 'Annual' && l.startDate.slice(0, 4) === thisYear).reduce((n, l) => n + dayCount(l.startDate, l.endDate), 0);
  const approvedDays = sumDays('Approved');
  const waitingDays = sumDays('Pending');
  const clashN = shifts.filter((x) => x.date >= form.startDate && x.date <= form.endDate).length;
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!me) return;
    if (form.endDate < form.startDate) { setError(c.order); return; }
    setError(null);
    await api.leaveRequests.create({ staffId: me.id, staffName: `${me.firstName} ${me.lastName}`, type: form.type as any, startDate: form.startDate, endDate: form.endDate, reason: form.reason });
    setLeave(await api.leaveRequests.list(me.id));
    setAsking(false); setSent(true);
  };


  return (
    <CarerFrame active={tab === 'rota' ? 'rota' : 'me'} onLogout={onLogout}>
        <h1 className="text-[28px] font-extrabold leading-[34px] tracking-[-0.02em]">{tab === 'rota' ? c.rotaTitle : c.meTitle}</h1>
        {loaded && !me && <Empty>{c.noRecord}</Empty>}

        {me && tab === 'rota' && (
          <>
            <section className="rounded-2xl border border-red-tint bg-red-soft p-4">
              {sickSent ? <p role="status" className="font-semibold text-status-ok">{c.unwellSent}</p> : <button type="button" onClick={sickToday} className={`${btnSecondary} w-full border-red-tint text-red-deep`}>{c.unwell}</button>}
            </section>

            <section className={card}>
              <h2 className="text-[20px] font-bold">{c.coming}</h2>
              {shifts.length === 0 ? <p className="mt-2 text-ink-soft">{c.noShifts}</p> : (
                <ul className="mt-2 divide-y divide-line">
                  {shifts.map((s) => (
                    <li key={s.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
                      <div className="w-[92px] shrink-0"><div className="font-bold">{fmtDate(s.date, lang)}</div><div className="text-sm tabular-nums text-ink-soft">{s.startTime} – {s.endTime}</div></div>
                      <div className="min-w-[120px] flex-1 font-semibold">{clientName(s.clientId)}</div>
                      {s.date < today ? <Chip tone="ok">{c.past}</Chip> : (
                        <div className="flex flex-wrap gap-2">
                          {swapped.includes(s.id) ? <Chip tone="due">{c.swapAsked}</Chip> : <button type="button" onClick={() => askSwap(s)} className={`${btnSecondary} min-h-[40px] text-sm`}>{c.swap}</button>}
                          {cantMade.includes(s.id) ? <Chip tone="red">{c.cantAsked}</Chip> : <button type="button" onClick={() => cantMake(s)} className={`${btnSecondary} min-h-[40px] text-sm`}>{c.cantMake}</button>}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section id="leave" className={`${card} scroll-mt-4`}>
              <div className="flex items-center justify-between gap-3"><h2 className="text-[20px] font-bold">{c.leave}</h2><button type="button" onClick={() => setAsking(!asking)} className={`${btnSecondary} min-h-[40px] text-sm`}>{asking ? c.close : c.ask}</button></div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-center">
                <div className="rounded-xl bg-page px-2 py-3"><div className="text-2xl font-bold tabular-nums">{approvedDays}</div><div className="text-[13px] text-ink-soft">{c.sumApproved}</div></div>
                <div className="rounded-xl bg-page px-2 py-3"><div className="text-2xl font-bold tabular-nums">{waitingDays}</div><div className="text-[13px] text-ink-soft">{c.sumWaiting}</div></div>
              </div>
              <p className="mt-2 text-sm text-ink-mute">{c.sumHint}</p>
              {sent && <p role="status" className="mt-2 font-semibold text-status-ok">{c.leaveSent}</p>}
              {asking && (
                <form onSubmit={send} className="mt-3 flex flex-col gap-3">
                  <Field label={c.type}><select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={inputCls}>{LEAVE_TYPES.map((t) => <option key={t} value={t}>{c.lt[t]}</option>)}</select></Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label={c.from}><input type="date" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className={inputCls} /></Field>
                    <Field label={c.to}><input type="date" required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className={inputCls} /></Field>
                  </div>
                  <Field label={c.reason}><input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} className={inputCls} /></Field>
                  <p className="text-sm text-ink-soft"><span className="font-semibold text-ink">{c.days(dayCount(form.startDate, form.endDate))}</span> · {clashN > 0 ? c.clash(clashN) : c.noClash}</p>
                  {error && <p role="alert" className="font-semibold text-red-deep">{error}</p>}
                  <button type="submit" className={btnPrimary}>{c.send}</button>
                </form>
              )}
              {leave.length === 0 ? <p className="mt-2 text-ink-soft">{c.noLeave}</p> : (
                <ul className="mt-2 divide-y divide-line">
                  {leave.map((l) => (
                    <li key={l.id} className="flex items-center justify-between gap-3 py-3">
                      <div><div className="font-semibold">{c.lt[l.type] || l.type}</div><div className="text-sm text-ink-soft">{fmtDate(l.startDate, lang)} – {fmtDate(l.endDate, lang)}</div></div>
                      <div className="flex items-center gap-2">
                        <Chip tone={String(l.status) === 'Pending' ? 'due' : String(l.status) === 'Approved' ? 'ok' : 'grey'}>{c.ls[String(l.status)] || String(l.status)}</Chip>
                        {String(l.status) === 'Pending' && <button type="button" onClick={() => cancelLeave(l.id)} className="min-h-[40px] text-sm font-semibold text-ink-soft underline">{c.cancel}</button>}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <Link to="/carer-messages" className={`${btnSecondary} mt-3 w-full`}>{c.msgOffice}</Link>
            </section>
          </>
        )}

        {me && tab === 'me' && (
          <>
            <section className={card}>
              <h2 className="text-[20px] font-bold">{c.details}</h2>
              <dl className="mt-2 divide-y divide-line">
                {[[c.role, me.role], [c.region, displayRegion(me.region)], [c.phone, me.phone], [c.email, me.email], [c.started, fmtDate(me.startDate, lang)]].filter(([, v]) => v).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3 py-2.5"><dt className="text-ink-soft">{k}</dt><dd className="break-all text-right font-semibold">{v}</dd></div>
                ))}
              </dl>
              <p className="mt-2 text-sm text-ink-mute">{c.change}</p>
            </section>
            <section className={card}>
              <h2 className="text-[20px] font-bold">{c.docs}</h2>
              {(me.documents || []).length === 0 ? <p className="mt-2 text-ink-soft">{c.noDocs}</p> : (
                <ul className="mt-2 divide-y divide-line">
                  {(me.documents || []).map((d) => (
                    <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <span><span className="font-semibold">{d.name || d.type}</span>{d.expiryDate ? <span className="text-sm text-ink-soft"> · {c.expires} {fmtDate(d.expiryDate, lang)}</span> : null}</span>
                      <Chip tone={d.status === 'verified' ? 'ok' : d.status === 'pending' ? 'due' : 'red'}>{c.doc[d.status] || d.status}</Chip>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
    </CarerFrame>
  );
};

export default CarerMore;
