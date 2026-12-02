import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { Client, LeaveRequest, Shift, User } from '../../types';
import CarerFrame from '../../components/app/CarerFrame';
import { api } from '../../services/api';
import { Chip, Tone, btnPrimary, btnSecondary, card, dateLabel, L, tx, Bi } from '../../components/app/ui';

/**
 * Carer phone, today. Built from docs/design/app/CarerToday.dc.html.
 * Sample day from the canvas. "Clock in" opens the existing visit screen until the five-part
 * visit (CarerVisit.dc.html) is rebuilt; "My rota" and "Me" open the existing staff portal.
 */

const copy = {
  en: {
    hello: 'Hello,', sub: (d: string) => `${d} · 4 visits today · sample data`,
    next: 'NEXT VISIT', drive: "12 minutes' drive", client: 'Client CL0604 · Arboleas',
    tasks: 'Wash and dress, breakfast, morning tablets', clockIn: 'Clock in', rota: 'My rota',
    finishTitle: '1 thing to finish', finish: 'Yesterday 18:00, CL0583: the visit note is missing.', finishBtn: 'Finish it now',
    today: 'Today', hours: 'My hours this week', hoursHint: 'All visits complete',
    docs: 'My documents', docsVal: 'All in date', docsHint: 'Next renewal in 4 months',
    realSub: (d: string, n: number) => `${d} · ${n} ${n === 1 ? 'visit' : 'visits'} today`, noneToday: 'No visits planned for you today.', timeOff: 'Time off', timeOffNone: 'Ask for holiday or time off', timeOffWaiting: (n: number) => `${n} waiting for an answer`, timeOffNext: (d: string) => `Next approved: ${d}`, unwell: 'I am unwell today', unwellSent: 'Sent. The office will find cover.',
    lateTitle: 'Running late?', lateMins: (m: number) => `${m} min`, lateSent: (m: number) => `Sent: you are about ${m} minutes late. Your lead nurse can see it.`, incident: 'Report an incident',
  },
  es: {
    hello: 'Hola,', sub: (d: string) => `${d} · 4 visitas hoy · datos de ejemplo`,
    next: 'PRÓXIMA VISITA', drive: '12 minutos en coche', client: 'Cliente CL0604 · Arboleas',
    tasks: 'Aseo y vestido, desayuno, pastillas de la mañana', clockIn: 'Fichar entrada', rota: 'Mi cuadrante',
    finishTitle: '1 cosa por terminar', finish: 'Ayer 18:00, CL0583: falta la nota de la visita.', finishBtn: 'Terminarla ahora',
    today: 'Hoy', hours: 'Mis horas esta semana', hoursHint: 'Todas las visitas completas',
    docs: 'Mis documentos', docsVal: 'Todos en vigor', docsHint: 'Próxima renovación en 4 meses',
    realSub: (d: string, n: number) => `${d} · ${n} ${n === 1 ? 'visita' : 'visitas'} hoy`, noneToday: 'Hoy no tienes visitas previstas.', timeOff: 'Ausencias', timeOffNone: 'Pedir vacaciones o ausencia', timeOffWaiting: (n: number) => `${n} a la espera de respuesta`, timeOffNext: (d: string) => `Próxima aprobada: ${d}`, unwell: 'Hoy estoy mala', unwellSent: 'Enviado. La oficina buscará cobertura.',
    lateTitle: '¿Llegas tarde?', lateMins: (m: number) => `${m} min`, lateSent: (m: number) => `Enviado: llegas unos ${m} minutos tarde. Tu enfermera responsable puede verlo.`, incident: 'Comunicar un incidente',
  },
};

const VISITS: Array<{ time: string; client: string; detail: Bi; status: Bi; tone: Tone }> = [
  { time: '08:00', client: 'CL0590 · Arboleas', detail: L('In 07:58, out 08:58', 'Entrada 07:58, salida 08:58'), status: L('Complete', 'Completa'), tone: 'ok' },
  { time: '09:00', client: 'CL0604 · Arboleas', detail: L('1 hour', '1 hora'), status: L('Next', 'Siguiente'), tone: 'red' },
  { time: '12:30', client: 'CL0598 · Vera', detail: L('1 hour · lunchtime tablets', '1 hora · pastillas del mediodía'), status: L('Later', 'Después'), tone: 'grey' },
  { time: '18:00', client: 'CL0583 · Turre', detail: L('1 hour', '1 hora'), status: L('Later', 'Después'), tone: 'grey' },
];

const CarerToday: React.FC<{ user: User; onLogout: () => void }> = ({ user, onLogout }) => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const first = (user.name || '').split(' ')[0] || '';

  const [late, setLate] = useState<string | null>(null);
  const [real, setReal] = useState<Array<{ shift: Shift; client: Client | undefined }> | null>(null);
  const [leave, setLeave] = useState<LeaveRequest[]>([]);
  const [sick, setSick] = useState(false);
  const todayIso = new Date().toISOString().slice(0, 10);
  useEffect(() => {
    Promise.all([api.staff.list(), api.shifts.list(), api.clients.list()]).then(([staff, shifts, clients]) => {
      const mine = staff.find((x) => x.email && x.email.toLowerCase() === (user.email || '').toLowerCase());
      if (!mine) return;
      api.leaveRequests.list(mine.id).then(setLeave).catch(() => {});
      const todays = shifts.filter((x) => x.staffId === mine.id && x.date === todayIso).sort((a, b) => a.startTime.localeCompare(b.startTime));
      if (todays.length) setReal(todays.map((x) => ({ shift: x, client: clients.find((k) => k.id === x.clientId) })));
    }).catch(() => {});
  }, [user.email, todayIso]);
  const sickToday = async () => { await api.requests.create({ kind: 'sick-today', from: user.name, fromRole: 'carer', text: todayIso }); setSick(true); };
  const waiting = leave.filter((l) => String(l.status) === 'Pending').length;
  const nextApproved = leave.filter((l) => String(l.status) === 'Approved' && l.endDate >= todayIso).sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
  const runningLate = async (mins: number) => {
    await api.requests.create({ kind: 'late', from: user.name, fromRole: 'carer', text: String(mins), about: 'CL0604 · Arboleas · 09:00' });
    setLate(c.lateSent(mins));
  };

  return (
    <CarerFrame active="today" onLogout={onLogout}>
      <div>
          <h1 className="text-[28px] font-extrabold leading-[34px] tracking-[-0.02em]">
            {c.hello} <span className="font-display font-normal italic text-red-deep">{first}</span>
          </h1>
          <p className="mt-1 text-[15px] text-ink-soft">{real ? c.realSub(dateLabel(lang), real.length) : c.sub(dateLabel(lang))}</p>
        </div>

        <section className="rounded-2xl bg-char p-5 text-white shadow-soft">
          <div className="flex items-center justify-between gap-3 text-[13px] font-bold">
            <span>{c.next}</span><span className="font-semibold text-[#C9CDD2]">{c.drive}</span>
          </div>
          <div className="mt-2 text-[28px] font-extrabold tabular-nums">09:00 – 10:00</div>
          <div className="mt-1 font-semibold">{c.client}</div>
          <div className="text-sm text-[#C9CDD2]">{c.tasks}</div>
          <div className="mt-4 flex gap-2">
            <Link to="/visit-app" className={`${btnPrimary} min-h-[48px] flex-1`}>{c.clockIn}</Link>
            <Link to="/my-rota" className="inline-flex min-h-[48px] items-center justify-center rounded-[14px] border border-[#5B616B] px-4 text-[15px] font-semibold text-white">{c.rota}</Link>
          </div>
        </section>

        <section className={card}>
          <h2 className="font-bold">{c.lateTitle}</h2>
          <div className="mt-2 flex gap-2" role="group" aria-label={c.lateTitle}>
            {[10, 20, 30].map((m) => <button key={m} type="button" onClick={() => runningLate(m)} className={`${btnSecondary} flex-1`}>{c.lateMins(m)}</button>)}
          </div>
          {late && <p role="status" className="mt-2 text-sm font-semibold text-status-ok">{late}</p>}
          <Link to="/report-incident" className={`${btnSecondary} mt-3 w-full border-red-tint text-red-deep`}>{c.incident}</Link>
        </section>

        <section className="rounded-2xl border border-[#EBD3A0] bg-status-due-soft p-4">
          <div className="font-bold text-status-due">{c.finishTitle}</div>
          <p className="mt-1 text-[15px] text-ink">{c.finish}</p>
          <Link to="/visit-app" className={`${btnSecondary} mt-3`}>{c.finishBtn}</Link>
        </section>

        <section className={card}>
          <h2 className="text-[20px] font-bold">{c.today}</h2>
          <ul className="mt-2 divide-y divide-line">
            {(real ? real.map(({ shift, client }) => ({ time: shift.startTime, client: client ? `${client.firstName} ${client.lastName} · ${client.city}` : shift.clientId, detail: L(`${shift.startTime} – ${shift.endTime}`, `${shift.startTime} – ${shift.endTime}`), status: L(shift.status === 'Completed' ? 'Complete' : 'Planned', shift.status === 'Completed' ? 'Completa' : 'Prevista'), tone: (shift.status === 'Completed' ? 'ok' : 'grey') as Tone })) : VISITS).map((v) => (
              <li key={v.time}>
                <Link to="/visit-app" className="flex items-center gap-3 py-3 hover:text-red-dark">
                  <div className="w-[52px] shrink-0 text-[17px] font-bold tabular-nums">{v.time}</div>
                  <div className="flex-1">
                    <div className="font-semibold">{v.client}</div>
                    <div className="text-sm text-ink-soft">{tx(v.detail, lang)}</div>
                  </div>
                  <Chip tone={v.tone}>{tx(v.status, lang)}</Chip>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className={card}>
          <h2 className="text-[20px] font-bold">{c.timeOff}</h2>
          <p className="mt-1 text-[15px] text-ink-soft">
            {waiting > 0 ? c.timeOffWaiting(waiting) : nextApproved ? c.timeOffNext(`${nextApproved.startDate} – ${nextApproved.endDate}`) : c.timeOffNone}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to="/my-rota?leave=1" className={`${btnPrimary} min-h-[48px] flex-1`}>{c.timeOffNone}</Link>
            {sick ? <p role="status" className="w-full text-sm font-semibold text-status-ok">{c.unwellSent}</p> : <button type="button" onClick={sickToday} className={`${btnSecondary} flex-1`}>{c.unwell}</button>}
          </div>
        </section>

        <div className="grid grid-cols-2 gap-3">
          <Link to="/my-rota" className={`${card} block hover:border-red-dark`}>
            <div className="text-sm font-semibold text-ink-soft">{c.hours}</div>
            <div className="mt-1 text-[28px] font-bold tabular-nums">21 h</div>
            <div className="text-sm text-ink-mute">{c.hoursHint}</div>
          </Link>
          <Link to="/me" className={`${card} block hover:border-red-dark`}>
            <div className="text-sm font-semibold text-ink-soft">{c.docs}</div>
            <div className="mt-1 text-[20px] font-bold leading-9">{c.docsVal}</div>
            <div className="text-sm text-ink-mute">{c.docsHint}</div>
          </Link>
        </div>
    </CarerFrame>
  );
};

export default CarerToday;
