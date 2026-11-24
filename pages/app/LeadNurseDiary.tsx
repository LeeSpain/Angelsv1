import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { Btn, Chip, PageHead, SampleNote, SectionHead, Tone, btnPrimary, btnSecondary, card, L, tx, Bi } from '../../components/app/ui';

/**
 * Lead nurse diary, this week. Built from docs/design/app/LeadNurseDiary.dc.html (laptop and
 * tablet: week grid) and LeadNurseDiaryPhone.dc.html (phone: the same entries as a list by day).
 * Sample week from the canvas. Booking and reminders arrive with the database.
 */

const copy = {
  en: {
    title: 'Diary,', accent: 'this week', sub: 'Monday 16 to Sunday 22 November · sample data', book: 'Open enquiries', review: 'Care review by video',
    todayTag: 'TODAY', nextTitle: 'Initial assessment in 45 minutes',
    nextDetail: "Enquiry E-1047, Mojácar · daughter attending by video · leave by 14:35, 20 minutes' drive",
    openClient: 'Open clients', today: 'today',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], week: 'Week calendar', nothing: 'Nothing booked',
    legend: ['Initial assessment', 'Assessment, not confirmed', 'Care plan review', 'Staff interview', 'My visits and handovers'],
    assessments: 'Assessments this week',
    waiting: 'Waiting for a slot', waitingText: '2 new enquiries in your region have no assessment booked.', offer: 'Open enquiries',
    reminded: 'How you are reminded',
  },
  es: {
    title: 'Agenda,', accent: 'esta semana', sub: 'Lunes 16 a domingo 22 de noviembre · datos de ejemplo', book: 'Abrir consultas', review: 'Revisión por vídeo',
    todayTag: 'HOY', nextTitle: 'Valoración inicial en 45 minutos',
    nextDetail: 'Consulta E-1047, Mojácar · la hija asiste por vídeo · salir a las 14:35, 20 minutos en coche',
    openClient: 'Abrir clientes', today: 'hoy',
    days: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'], week: 'Calendario semanal', nothing: 'Nada reservado',
    legend: ['Valoración inicial', 'Valoración sin confirmar', 'Revisión del plan', 'Entrevista de personal', 'Mis visitas y relevos'],
    assessments: 'Valoraciones esta semana',
    waiting: 'A la espera de hueco', waitingText: '2 consultas nuevas de tu zona no tienen valoración reservada.', offer: 'Abrir consultas',
    reminded: 'Cómo se te avisa',
  },
};

type Kind = 'assessment' | 'unconfirmed' | 'review' | 'interview' | 'visit' | 'leave';
const kindCls: Record<Kind, string> = {
  assessment: 'bg-red-dark text-white',
  unconfirmed: 'border-2 border-dashed border-red-dark bg-white text-red-deep',
  review: 'bg-status-info-soft text-status-info',
  interview: 'bg-status-due-soft text-status-due',
  visit: 'bg-[#E3E5E8] text-ink',
  leave: 'border border-dashed border-red-deep text-red-deep',
};
const LEGEND: Kind[] = ['assessment', 'unconfirmed', 'review', 'interview', 'visit'];
const DATES = [16, 17, 18, 19, 20, 21, 22];
const TODAY = 2; // Wednesday on the canvas

/** day 0 = Monday. from/to are hours as decimals (14.5 = 14:30). */
const EVENTS: Array<{ day: number; from: number; to: number; kind: Kind; time: string; what: Bi; who: Bi; extra?: Bi; focus?: boolean }> = [
  { day: 0, from: 9, to: 10, kind: 'visit', time: '09:00', what: L('Visit', 'Visita'), who: L('CL0577, Mojácar', 'CL0577, Mojácar') },
  { day: 0, from: 11, to: 12, kind: 'assessment', time: '11:00', what: L('Assessment', 'Valoración'), who: L('E-1042, Turre · done', 'E-1042, Turre · hecha') },
  { day: 1, from: 10, to: 11, kind: 'interview', time: '10:00', what: L('Interview', 'Entrevista'), who: L('Carer applicant', 'Candidata a cuidadora') },
  { day: 1, from: 15, to: 16, kind: 'review', time: '15:00', what: L('Plan review', 'Revisión del plan'), who: L('CL0587, Mojácar', 'CL0587, Mojácar') },
  { day: 2, from: 9.5, to: 10.5, kind: 'visit', time: '09:30', what: L('Visit', 'Visita'), who: L('CL0577, Mojácar', 'CL0577, Mojácar') },
  { day: 2, from: 14.5, to: 15, kind: 'leave', time: '14:35', what: L('Leave', 'Salir'), who: L('', '') },
  { day: 2, from: 15, to: 16.5, kind: 'assessment', time: '15:00', what: L('Assessment', 'Valoración'), who: L('E-1047, Mojácar', 'E-1047, Mojácar'), extra: L('Confirmed · video', 'Confirmada · vídeo'), focus: true },
  { day: 3, from: 10, to: 11.5, kind: 'unconfirmed', time: '10:00', what: L('Assessment', 'Valoración'), who: L('E-1049, Vera', 'E-1049, Vera'), extra: L('Family not confirmed', 'Familia sin confirmar') },
  { day: 3, from: 14, to: 15, kind: 'visit', time: '14:00', what: L('Handover', 'Relevo'), who: L('CL0537, live-in', 'CL0537, interna') },
  { day: 4, from: 12, to: 13.5, kind: 'assessment', time: '12:00', what: L('Assessment', 'Valoración'), who: L('E-1051, Albox', 'E-1051, Albox'), extra: L('Confirmed', 'Confirmada') },
  { day: 4, from: 15, to: 16, kind: 'review', time: '15:00', what: L('Plan review', 'Revisión del plan'), who: L('CL0590, Arboleas', 'CL0590, Arboleas') },
];

const ASSESSMENTS: Array<{ when: Bi; chip: Bi; tone: Tone; detail: Bi; action?: Bi; to?: string }> = [
  { when: L('Today 15:00 · E-1047', 'Hoy 15:00 · E-1047'), chip: L('Confirmed', 'Confirmada'), tone: 'ok', detail: L('Mojácar · contract and consents ready to sign on the day', 'Mojácar · contrato y consentimientos listos para firmar ese día') },
  { when: L('Thu 10:00 · E-1049', 'Jue 10:00 · E-1049'), chip: L('Not confirmed', 'Sin confirmar'), tone: 'due', detail: L('Vera · family reminded twice, no reply yet', 'Vera · dos recordatorios a la familia, sin respuesta'), action: L('Open messages', 'Abrir mensajes'), to: '/messages' },
  { when: L('Fri 12:00 · E-1051', 'Vie 12:00 · E-1051'), chip: L('Confirmed', 'Confirmada'), tone: 'ok', detail: L('Albox · hospital discharge on Saturday, urgent start', 'Albox · alta hospitalaria el sábado, inicio urgente') },
  { when: L('Mon 11:00 · E-1042', 'Lun 11:00 · E-1042'), chip: L('Write-up due', 'Informe pendiente'), tone: 'red', detail: L('Turre · assessment done, care plan and quote not sent', 'Turre · valoración hecha, plan y presupuesto sin enviar'), action: L('Open clients', 'Abrir clientes'), to: '/clients' },
];

const REMINDERS: Array<[Bi, Bi]> = [
  [L('When booked', 'Al reservar'), L('Phone alert and email, added to your diary', 'Aviso en el móvil y correo, añadida a tu agenda')],
  [L('Evening before', 'La tarde anterior'), L("Tomorrow's assessments in one message", 'Las valoraciones de mañana en un solo mensaje')],
  [L('2 hours before', '2 horas antes'), L('Phone alert with the enquiry notes', 'Aviso en el móvil con las notas de la consulta')],
  [L('Time to leave', 'Hora de salir'), L('Alert based on the drive time', 'Aviso según el tiempo de trayecto')],
  [L('Not opened', 'Sin abrir'), L('If you have not started 10 minutes after the time, the office is told', 'Si no has empezado 10 minutos después de la hora, se avisa a la oficina')],
  [L('Afterwards', 'Después'), L('Write-up reminder until the care plan and quote are sent', 'Recordatorio del informe hasta enviar el plan y el presupuesto')],
];

const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
const row = (h: number) => Math.round((h - 8) * 2) + 2;

const LeadNurseDiary: React.FC = () => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];

  const Entry: React.FC<{ e: (typeof EVENTS)[number] }> = ({ e }) => (
    <>
      <div className="font-bold">{e.time} {tx(e.what, lang)}</div>
      {tx(e.who, lang) && <div>{tx(e.who, lang)}</div>}
      {e.extra && <div>{tx(e.extra, lang)}</div>}
    </>
  );

  return (
    <>
      <PageHead title={c.title} accent={c.accent} sub={c.sub}>
        <Btn to="/care-review">{c.review}</Btn>
        <Btn to="/enquiries" primary>{c.book}</Btn>
      </PageHead>

      <section aria-label={c.nextTitle} className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border border-red-tint bg-red-soft px-5 py-4">
        <div className="rounded-xl bg-red-dark px-3.5 py-2.5 text-center text-white">
          <div className="text-xs font-bold">{c.todayTag}</div>
          <div className="text-2xl font-extrabold tabular-nums">15:00</div>
        </div>
        <div className="min-w-[240px] flex-1">
          <div className="text-[17px] font-bold text-red-deep">{c.nextTitle}</div>
          <div className="text-sm text-red-deep">{c.nextDetail}</div>
        </div>
        <Link to="/clients" className={btnPrimary}>{c.openClient}</Link>
      </section>

      <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm" aria-label={c.week}>
        {LEGEND.map((k, i) => (
          <li key={k} className="flex items-center gap-2">
            <span aria-hidden="true" className={`inline-block h-4 w-4 rounded ${kindCls[k]}`} />{c.legend[i]}
          </li>
        ))}
      </ul>

      {/* Laptop and tablet: the week grid */}
      <section aria-label={c.week} className={`${card} hidden overflow-x-auto p-0 md:block`}>
        <div className="grid min-w-[860px]" style={{ gridTemplateColumns: '64px repeat(7, minmax(0, 1fr))', gridTemplateRows: `auto repeat(${HOURS.length * 2}, 30px)` }}>
          {DATES.map((d, i) => (
            <div key={d} style={{ gridColumn: i + 2, gridRow: 1 }} className="border-l border-line px-2.5 py-2">
              <div className={`text-xs ${i === TODAY ? 'font-bold text-red-deep' : 'font-semibold text-ink-soft'}`}>{c.days[i]}{i === TODAY ? ` · ${c.today}` : ''}</div>
              <div className={`text-xl font-extrabold tabular-nums ${i === TODAY ? 'text-red-deep' : ''}`}>{d}</div>
            </div>
          ))}
          {HOURS.map((h) => (
            <React.Fragment key={h}>
              <div style={{ gridColumn: 1, gridRow: row(h) }} className="px-2 py-1 text-xs tabular-nums text-ink-soft">{String(h).padStart(2, '0')}:00</div>
              <div style={{ gridColumn: '1 / 9', gridRow: row(h) }} className="pointer-events-none border-t border-line" />
            </React.Fragment>
          ))}
          {DATES.map((d, i) => (
            <div key={`col${d}`} style={{ gridColumn: i + 2, gridRow: `2 / ${HOURS.length * 2 + 2}` }} className={`pointer-events-none border-l border-line ${i === TODAY ? 'bg-red-soft/40' : ''}`} />
          ))}
          {EVENTS.map((e) => (
            <div
              key={`${e.day}-${e.time}`}
              style={{ gridColumn: e.day + 2, gridRow: `${row(e.from)} / ${row(e.to)}` }}
              className={`z-[1] mx-1 my-0.5 overflow-hidden rounded-lg px-2 py-1 text-xs leading-[15px] ${kindCls[e.kind]} ${e.focus ? 'outline outline-[3px] outline-red-tint' : ''}`}
            >
              <Entry e={e} />
            </div>
          ))}
        </div>
      </section>

      {/* Phone: the same entries, as a list by day */}
      <section aria-label={c.week} className="flex flex-col gap-3 md:hidden">
        {DATES.map((d, i) => {
          const list = EVENTS.filter((e) => e.day === i);
          return (
            <div key={d} className={card}>
              <div className={`font-bold ${i === TODAY ? 'text-red-deep' : ''}`}>{c.days[i]} {d}{i === TODAY ? ` · ${c.today}` : ''}</div>
              {list.length === 0 ? <p className="mt-1 text-sm text-ink-mute">{c.nothing}</p> : (
                <ul className="mt-2 flex flex-col gap-2">
                  {list.map((e) => <li key={e.time} className={`rounded-lg px-3 py-2 text-sm ${kindCls[e.kind]}`}><Entry e={e} /></li>)}
                </ul>
              )}
            </div>
          );
        })}
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <section className={card}>
          <SectionHead title={c.assessments} right={<Chip>{ASSESSMENTS.length}</Chip>} />
          <ul className="mt-2 divide-y divide-line">
            {ASSESSMENTS.map((a) => (
              <li key={a.when.en} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5">
                <div className="min-w-[220px] flex-1">
                  <div className="font-semibold">{tx(a.when, lang)}</div>
                  <div className="text-sm text-ink-soft">{tx(a.detail, lang)}</div>
                </div>
                <Chip tone={a.tone}>{tx(a.chip, lang)}</Chip>
                {a.action && a.to && <Link to={a.to} className={`${btnSecondary} min-h-[40px] text-sm`}>{tx(a.action, lang)}</Link>}
              </li>
            ))}
          </ul>
          <div className="mt-3 rounded-xl bg-page p-4">
            <div className="font-semibold">{c.waiting}</div>
            <p className="text-sm text-ink-soft">{c.waitingText}</p>
            <Link to="/enquiries" className={`${btnSecondary} mt-3 min-h-[40px] text-sm`}>{c.offer}</Link>
          </div>
        </section>

        <section className={card}>
          <SectionHead title={c.reminded} />
          <dl className="mt-2 divide-y divide-line">
            {REMINDERS.map(([k, v]) => (
              <div key={k.en} className="py-3">
                <dt className="font-semibold">{tx(k, lang)}</dt>
                <dd className="text-sm text-ink-soft">{tx(v, lang)}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <SampleNote lang={lang} />
    </>
  );
};

export default LeadNurseDiary;
