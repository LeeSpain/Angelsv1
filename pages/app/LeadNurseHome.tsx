import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import LiveCounts from '../../components/app/LiveCounts';
import { api } from '../../services/api';
import { SAMPLE_LEAD_NURSE_REGION } from '../../config/sampleDay';
import { AlertRow, Btn, Chip, PageHead, SampleNote, SectionHead, Stat, Tone, btnPrimary, btnSecondary, card, dateLabel, L, tx, Bi } from '../../components/app/ui';

/**
 * Lead nurse, today. Built from docs/design/app/Main.dc.html and LeadNursePhone.dc.html.
 * Figures are the canvas's sample day; the recruiting counts are real once applications exist.
 */

const copy = {
  en: {
    accent: 'today', sample: 'sample data', newAssessment: 'New assessment', addShift: 'Add shift',
    todayTag: 'TODAY', nextTitle: 'Initial assessment in 45 minutes',
    nextDetail: 'Enquiry E-1047, Mojácar · leave by 14:35 · 2 more assessments this week',
    openRota: 'Open diary', openEnquiries: 'Open clients',
    visits: 'Visits today', visitsHint: '24 done, 5 under way, 2 to come',
    carers: 'Carers on shift', carersHint: '1 late to clock in',
    noCover: 'Shifts without cover', noCoverHint: 'This week, needs action',
    hours: 'Hours this week', hoursHint: 'of 196 planned',
    needs: 'Needs you now', open: (n: number) => `${n} open`,
    liveIn: 'Live-in homes', liveInWho: 'Sofía V. on duty since 08:02 · tablet online', allRecorded: 'All recorded',
    liveInNext: 'Next handover: Thursday 14:00 · last note 25 minutes ago',
    recruiting: 'Recruiting', pipeline: 'Open pipeline',
    stages: ['Applied', 'Interview', 'Documents', 'Ready'], liveCount: 'From real applications',
    todaysVisits: "Today's visits", showAll: 'Show all 31 visits on the rota',
    cols: ['Time', 'Client', 'Town', 'Carer', 'Clocked in', 'Status'],
    week: 'My region this week',
    onTime: 'On-time arrivals', docs: 'Staff documents complete', docsVal: '22 of 24',
    clients: 'Active clients', clientsHint: '27 hourly, 1 live-in',
    margin: 'Region margin', marginVal: '[margin %]', marginHint: 'Arrives with the money phase',
  },
  es: {
    accent: 'hoy', sample: 'datos de ejemplo', newAssessment: 'Nueva valoración', addShift: 'Añadir turno',
    todayTag: 'HOY', nextTitle: 'Valoración inicial en 45 minutos',
    nextDetail: 'Consulta E-1047, Mojácar · salir a las 14:35 · 2 valoraciones más esta semana',
    openRota: 'Abrir agenda', openEnquiries: 'Abrir clientes',
    visits: 'Visitas de hoy', visitsHint: '24 hechas, 5 en curso, 2 pendientes',
    carers: 'Cuidadores de turno', carersHint: '1 ha fichado tarde',
    noCover: 'Turnos sin cubrir', noCoverHint: 'Esta semana, requiere acción',
    hours: 'Horas esta semana', hoursHint: 'de 196 previstas',
    needs: 'Te necesita ahora', open: (n: number) => `${n} abiertos`,
    liveIn: 'Hogares con interna', liveInWho: 'Sofía V. de turno desde las 08:02 · tableta conectada', allRecorded: 'Todo registrado',
    liveInNext: 'Próximo relevo: jueves 14:00 · última nota hace 25 minutos',
    recruiting: 'Selección', pipeline: 'Abrir candidaturas',
    stages: ['Recibidas', 'Entrevista', 'Documentos', 'Listas'], liveCount: 'De candidaturas reales',
    todaysVisits: 'Visitas de hoy', showAll: 'Ver las 31 visitas en el cuadrante',
    cols: ['Hora', 'Cliente', 'Localidad', 'Cuidador', 'Fichaje', 'Estado'],
    week: 'Mi zona esta semana',
    onTime: 'Llegadas puntuales', docs: 'Documentos del personal completos', docsVal: '22 de 24',
    clients: 'Clientes activos', clientsHint: '27 por horas, 1 interna',
    margin: 'Margen de la zona', marginVal: '[margen %]', marginHint: 'Llega con la fase de finanzas',
  },
};

const ALERTS: Array<{ tone: Tone; tag: Bi; title: Bi; detail: Bi; action: Bi; to: string }> = [
  { tone: 'due', tag: L('Late', 'Retraso'), title: L('Carer 12 minutes late to clock in', 'Cuidadora con 12 minutos de retraso al fichar'), detail: L('Client CL0604, Arboleas · due 09:00 · Carer: Ana M.', 'Cliente CL0604, Arboleas · previsto 09:00 · Cuidadora: Ana M.'), action: L('Open rota', 'Abrir cuadrante'), to: '/rota' },
  { tone: 'red', tag: L('No cover', 'Sin cubrir'), title: L('Saturday morning visit has no carer', 'La visita del sábado por la mañana no tiene cuidador'), detail: L('Client CL0611, Albox · 08:00 to 10:00 · 3 carers available nearby', 'Cliente CL0611, Albox · 08:00 a 10:00 · 3 cuidadores disponibles cerca'), action: L('Find cover', 'Buscar cobertura'), to: '/rota' },
  { tone: 'red', tag: L('Medication', 'Medicación'), title: L('Lunchtime dose not recorded', 'Dosis del mediodía sin registrar'), detail: L('Client CL0598, Vera · due 13:00 · Carer: Lucía R.', 'Cliente CL0598, Vera · prevista 13:00 · Cuidadora: Lucía R.'), action: L('Review', 'Revisar'), to: '/clients' },
  { tone: 'due', tag: L('Document', 'Documento'), title: L('Food-handling certificate expires in 9 days', 'El carné de manipulador de alimentos caduca en 9 días'), detail: L('Carer: Carmen P. · 2 automatic reminders sent', 'Cuidadora: Carmen P. · 2 recordatorios automáticos enviados'), action: L('Open staff', 'Abrir personal'), to: '/team' },
  { tone: 'info', tag: L('Care plan', 'Plan'), title: L('Care plan review due this week', 'Revisión del plan de cuidados esta semana'), detail: L('Client CL0587, Mojácar · last reviewed 6 months ago', 'Cliente CL0587, Mojácar · última revisión hace 6 meses'), action: L('Open client', 'Abrir cliente'), to: '/clients' },
];

const VISITS: Array<{ time: string; client: string; town: string; carer: string; clock: Bi; status: Bi; tone: Tone }> = [
  { time: '08:00 – 09:00', client: 'CL0590', town: 'Arboleas', carer: 'Ana M.', clock: L('07:58', '07:58'), status: L('Done', 'Hecha'), tone: 'ok' },
  { time: '09:00 – 10:00', client: 'CL0604', town: 'Arboleas', carer: 'Ana M.', clock: L('Not yet', 'Aún no'), status: L('Late 12 min', 'Retraso 12 min'), tone: 'due' },
  { time: '09:00 – 11:00', client: 'CL0612', town: 'Albox', carer: 'Carmen P.', clock: L('08:57', '08:57'), status: L('Under way', 'En curso'), tone: 'info' },
  { time: '09:30 – 10:30', client: 'CL0577', town: 'Mojácar', carer: 'Lead Nurse 1', clock: L('09:31', '09:31'), status: L('Under way', 'En curso'), tone: 'info' },
  { time: '12:30 – 13:30', client: 'CL0598', town: 'Vera', carer: 'Lucía R.', clock: L('12:28', '12:28'), status: L('Dose not recorded', 'Dosis sin registrar'), tone: 'red' },
  { time: '18:00 – 19:00', client: 'CL0583', town: 'Turre', carer: 'Carmen P.', clock: L('Not due', 'Sin empezar'), status: L('To come', 'Pendiente'), tone: 'grey' },
];

const SAMPLE_PIPELINE = [4, 2, 1, 1];
const STAGE_KEYS = [['received', 'read', 'called'], ['meeting'], ['offered', 'joining'], ['cleared']];

const LeadNurseHome: React.FC = () => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [apps, setApps] = useState<any[]>([]);

  useEffect(() => { api.application.list().then(setApps).catch(() => setApps([])); }, []);

  const real = apps.length > 0;
  const pipeline = real ? STAGE_KEYS.map((keys) => apps.filter((a) => keys.includes(a.status)).length) : SAMPLE_PIPELINE;

  return (
    <>
      <PageHead title={`${SAMPLE_LEAD_NURSE_REGION},`} accent={c.accent} sub={`${dateLabel(lang)} · ${c.sample}`}>
        <Btn to="/clients">{c.newAssessment}</Btn>
        <Btn to="/rota" primary>{c.addShift}</Btn>
      </PageHead>

      <LiveCounts lang={lang} />

      <section aria-label={c.nextTitle} className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border border-red-tint bg-red-soft px-5 py-4">
        <div className="rounded-xl bg-red-dark px-3.5 py-2.5 text-center text-white">
          <div className="text-xs font-bold">{c.todayTag}</div>
          <div className="text-2xl font-extrabold tabular-nums">15:00</div>
        </div>
        <div className="min-w-[240px] flex-1">
          <div className="text-[17px] font-bold text-red-deep">{c.nextTitle}</div>
          <div className="text-sm text-red-deep">{c.nextDetail}</div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/diary" className={btnSecondary}>{c.openRota}</Link>
          <Link to="/clients" className={btnPrimary}>{c.openEnquiries}</Link>
        </div>
      </section>

      <section className="flex flex-wrap gap-4">
        <Stat label={c.visits} value="31" hint={c.visitsHint} to="/diary" />
        <Stat label={c.carers} value="9" hint={c.carersHint} to="/team" />
        <Stat label={c.noCover} value="3" hint={c.noCoverHint} warn to="/rota" />
        <Stat label={c.hours} value="188" hint={c.hoursHint} to="/rota" />
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <section className={card}>
          <SectionHead title={c.needs} right={<Chip tone="red">{c.open(ALERTS.length)}</Chip>} />
          <ul className="mt-2 divide-y divide-line">
            {ALERTS.map((a) => (
              <AlertRow key={a.title.en} tone={a.tone} tag={tx(a.tag, lang)} title={tx(a.title, lang)} detail={tx(a.detail, lang)} action={tx(a.action, lang)} to={a.to} />
            ))}
          </ul>
        </section>

        <div className="flex min-w-0 flex-col gap-5">
          <section className={card}>
            <SectionHead title={c.liveIn} />
            <div className="mt-3 flex items-start gap-3">
              <div aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-page text-sm font-bold text-ink-soft">SV</div>
              <div className="flex-1">
                <Link to="/clients" className="font-semibold underline decoration-[#C9CDD2] underline-offset-4 hover:text-red-dark">CL0537, Los Gallardos</Link>
                <div className="text-sm text-ink-soft">{c.liveInWho}</div>
                <div className="mt-2"><Chip tone="ok">{c.allRecorded}</Chip></div>
                <div className="mt-2 text-sm text-ink-mute">{c.liveInNext}</div>
              </div>
            </div>
          </section>

          <section className={card}>
            <SectionHead title={c.recruiting} right={<Link to="/recruiting" className="inline-flex min-h-[44px] items-center text-sm font-bold text-red-dark hover:text-red-deep">{c.pipeline}</Link>} />
            <div className="mt-3 grid grid-cols-4 gap-2 text-center">
              {c.stages.map((s, i) => (
                <div key={s} className="rounded-xl bg-page px-1 py-3">
                  <div className="text-2xl font-bold tabular-nums">{pipeline[i]}</div>
                  <div className="text-[13px] text-ink-soft">{s}</div>
                </div>
              ))}
            </div>
            {real && <p className="mt-2 text-sm text-ink-mute">{c.liveCount}</p>}
          </section>
        </div>
      </div>

      <section className={card}>
        <SectionHead title={c.todaysVisits} />
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-[15px]">
            <thead>
              <tr className="border-b border-line text-sm text-ink-soft">
                {c.cols.map((h) => <th key={h} scope="col" className="px-2 py-2 font-semibold">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {VISITS.map((v) => (
                <tr key={v.client + v.time}>
                  <td className="whitespace-nowrap px-2 py-3 tabular-nums">{v.time}</td>
                  <td className="px-2 py-3 font-semibold"><Link to="/clients" className="underline decoration-[#C9CDD2] underline-offset-4 hover:text-red-dark">{v.client}</Link></td>
                  <td className="px-2 py-3">{v.town}</td>
                  <td className="px-2 py-3">{v.carer}</td>
                  <td className="px-2 py-3 tabular-nums">{tx(v.clock, lang)}</td>
                  <td className="px-2 py-3"><Chip tone={v.tone} to="/diary">{tx(v.status, lang)}</Chip></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Link to="/rota" className={`${btnSecondary} mt-4`}>{c.showAll}</Link>
      </section>

      <section>
        <SectionHead title={c.week} />
        <div className="mt-3 flex flex-wrap gap-4">
          <Stat label={c.onTime} value="94%" hint=" " to="/rota" />
          <Stat label={c.docs} value={c.docsVal} hint=" " to="/documents" />
          <Stat label={c.clients} value="28" hint={c.clientsHint} to="/clients" />
          <Stat label={c.margin} value={c.marginVal} hint={c.marginHint} />
        </div>
      </section>

      <SampleNote lang={lang} />
    </>
  );
};

export default LeadNurseHome;
