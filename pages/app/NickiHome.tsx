import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import LiveCounts from '../../components/app/LiveCounts';
import { SAMPLE_OPENING, SAMPLE_REGIONS, SAMPLE_TOTALS } from '../../config/sampleDay';
import { AlertRow, Btn, Chip, PageHead, SampleNote, SectionHead, Stat, Tone, btnSecondary, card, dateLabel, L, tx, Bi, ValueRow } from '../../components/app/ui';

/**
 * All regions: Nicki's overview, also the owner's "Regions" tab.
 * Built from docs/design/app/Nicki.dc.html. Sample day from the canvas.
 */

const copy = {
  en: {
    title: 'All regions,', accent: 'today', sample: 'sample data', messageAll: 'Message all lead nurses', stepThrough: 'Open clients',
    role: 'You oversee the lead nurses. They make the clinical decisions and speak to clients and families; you see everything and step in through them.',
    visits: 'Visits today', visitsHint: 'Across 3 regions',
    exceptions: 'Open exceptions', exceptionsHint: (n: number) => `${n} need a senior eye`,
    assessments: 'Assessments this week', assessmentsHint: (n: number) => `${n} write-ups overdue`,
    family: 'Family messages waiting', familyHint: (h: number) => `Longest wait ${h} hours`,
    liveIn: 'Live-in homes', liveInHint: 'All tablets online',
    regions: 'Regions and lead nurses', open: (n: number) => `${n} open`,
    kVisits: 'Visits', kCarers: 'Carers on', kLiveIn: 'Live-in', kOnTime: 'On time',
    openRegion: 'Open rota', message: 'Message lead nurse',
    soon: 'Opening soon', gates: (n: number) => `Launch gates passed: ${n} of 5`, needed: 'Still needed:',
    senior: 'Needs a senior eye',
    quality: 'Care quality this month',
    q: ['Care plan reviews overdue', 'Incidents logged', 'Complaints open', 'Medication doses recorded', 'Client check-in score'],
    score: '[score]',
  },
  es: {
    title: 'Todas las zonas,', accent: 'hoy', sample: 'datos de ejemplo', messageAll: 'Escribir a todas las enfermeras', stepThrough: 'Abrir clientes',
    role: 'Supervisas a las enfermeras responsables. Ellas toman las decisiones clínicas y hablan con clientes y familias; tú lo ves todo e intervienes a través de ellas.',
    visits: 'Visitas de hoy', visitsHint: 'En 3 zonas',
    exceptions: 'Incidencias abiertas', exceptionsHint: (n: number) => `${n} requieren supervisión`,
    assessments: 'Valoraciones esta semana', assessmentsHint: (n: number) => `${n} informes con retraso`,
    family: 'Mensajes de familias en espera', familyHint: (h: number) => `Mayor espera: ${h} horas`,
    liveIn: 'Hogares con interna', liveInHint: 'Todas las tabletas conectadas',
    regions: 'Zonas y enfermeras responsables', open: (n: number) => `${n} abiertos`,
    kVisits: 'Visitas', kCarers: 'De turno', kLiveIn: 'Internas', kOnTime: 'Puntualidad',
    openRegion: 'Abrir cuadrante', message: 'Escribir a la enfermera',
    soon: 'Próxima apertura', gates: (n: number) => `Requisitos de apertura cumplidos: ${n} de 5`, needed: 'Falta:',
    senior: 'Requiere supervisión',
    quality: 'Calidad del cuidado este mes',
    q: ['Revisiones de plan con retraso', 'Incidentes registrados', 'Quejas abiertas', 'Dosis de medicación registradas', 'Valoración de los clientes'],
    score: '[valoración]',
  },
};

const SENIOR: Array<{ tone: Tone; tag: Bi; title: Bi; detail: Bi; action: Bi; to: string }> = [
  { tone: 'red', tag: L('Medication', 'Medicación'), title: L('Dose not recorded for 2 hours', 'Dosis sin registrar desde hace 2 horas'), detail: L('Alicante · CL0623 · Lead Nurse 3 is on a visit', 'Alicante · CL0623 · Lead Nurse 3 está en una visita'), action: L('Message lead nurse', 'Escribir a la enfermera'), to: '/messages' },
  { tone: 'due', tag: L('Family', 'Familia'), title: L('Family message waiting 5 hours', 'Mensaje de una familia en espera 5 horas'), detail: L('Almería · family of CL0611 · written in Spanish', 'Almería · familia de CL0611 · escrito en español'), action: L('Read conversation', 'Leer conversación'), to: '/messages' },
  { tone: 'red', tag: L('Incident', 'Incidente'), title: L('Fall reported, no injury, review due', 'Caída comunicada, sin lesión, pendiente de revisión'), detail: L('Murcia · live-in client CL0634 · logged 07:40', 'Murcia · cliente con interna CL0634 · registrada 07:40'), action: L('Open client', 'Abrir cliente'), to: '/clients' },
  { tone: 'due', tag: L('Assessment', 'Valoración'), title: L('Write-up 2 days late', 'Informe con 2 días de retraso'), detail: L('Almería · enquiry E-1042 · care plan and quote not sent', 'Almería · consulta E-1042 · plan y presupuesto sin enviar'), action: L('Message lead nurse', 'Escribir a la enfermera'), to: '/messages' },
  { tone: 'red', tag: L('Complaint', 'Queja'), title: L('Complaint opened by a family', 'Queja abierta por una familia'), detail: L('Alicante · client CL0619 · about carer changes', 'Alicante · cliente CL0619 · por cambios de cuidadora'), action: L('Open client', 'Abrir cliente'), to: '/clients' },
];

const QUALITY = ['2', '6', '1', '99%'];

const NickiHome: React.FC<{ owner?: boolean }> = ({ owner }) => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const t = SAMPLE_TOTALS;

  return (
    <>
      <PageHead title={c.title} accent={c.accent} sub={`${dateLabel(lang)} · ${c.sample}`}>
        <Btn to="/clients">{c.stepThrough}</Btn>
        <Btn to="/messages" primary>{c.messageAll}</Btn>
      </PageHead>

      <LiveCounts lang={lang} />

      {!owner && <p className="rounded-2xl border border-[#BCD3EE] bg-status-info-soft px-4 py-3 text-status-info">{c.role}</p>}

      <section className="flex flex-wrap gap-4">
        <Stat label={c.visits} value={String(t.visitsToday)} hint={c.visitsHint} to="/rota" />
        <Stat label={c.exceptions} value={String(t.openExceptions)} hint={c.exceptionsHint(t.seniorEye)} warn to="/incidents" />
        <Stat label={c.assessments} value={String(t.assessmentsThisWeek)} hint={c.assessmentsHint(t.writeUpsOverdue)} to="/clients" />
        <Stat label={c.family} value={String(t.familyWaiting)} hint={c.familyHint(t.longestWaitHours)} to="/messages" />
        <Stat label={c.liveIn} value={String(t.liveInHomes)} hint={c.liveInHint} to="/clients" />
      </section>

      <section>
        <SectionHead title={c.regions} />
        <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {SAMPLE_REGIONS.map((r) => (
            <article key={r.name} className={card}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold">{r.name}</h3>
                  <p className="text-sm text-ink-soft">{r.leadNurse} · {r.where[lang]}</p>
                </div>
                <Chip tone={r.open >= 4 ? 'red' : 'due'} to="/incidents">{c.open(r.open)}</Chip>
              </div>
              <dl className="mt-4 grid grid-cols-4 gap-2 text-center">
                {[[c.kVisits, r.visits], [c.kCarers, r.carersOn], [c.kLiveIn, r.liveIn], [c.kOnTime, r.onTime]].map(([k, v]) => (
                  <div key={String(k)} className="rounded-xl bg-page px-1 py-2.5">
                    <dd className="text-xl font-bold tabular-nums">{v}</dd>
                    <dt className="text-[13px] text-ink-soft">{k}</dt>
                  </div>
                ))}
              </dl>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to="/rota" className={`${btnSecondary} min-h-[40px] text-sm`}>{c.openRegion}</Link>
                <Link to="/messages" className={`${btnSecondary} min-h-[40px] text-sm`}>{c.message}</Link>
              </div>
            </article>
          ))}
          {SAMPLE_OPENING.map((r) => (
            <article key={r.name} className="rounded-2xl border border-dashed border-[#C9CDD2] bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-bold">{r.name}</h3>
                <Chip>{c.soon}</Chip>
              </div>
              <p className="mt-3 font-semibold">{c.gates(r.passed)}</p>
              <p className="mt-1 text-sm text-ink-soft">{c.needed} {r.needed[lang]}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <section className={card}>
          <SectionHead title={c.senior} right={<Chip tone="red">{SENIOR.length}</Chip>} />
          <ul className="mt-2 divide-y divide-line">
            {SENIOR.map((a) => (
              <AlertRow key={a.title.en} tone={a.tone} tag={tx(a.tag, lang)} title={tx(a.title, lang)} detail={tx(a.detail, lang)} action={tx(a.action, lang)} to={a.to} />
            ))}
          </ul>
        </section>

        <section className={card}>
          <SectionHead title={c.quality} />
          <ul className="mt-2 divide-y divide-line">
            {c.q.map((label, i) => (
              <ValueRow key={label} to={['/clients', '/incidents', '/incidents', '/documents', '/messages'][i]} label={label} value={QUALITY[i] ?? c.score} />
            ))}
          </ul>
        </section>
      </div>

      <SampleNote lang={lang} />
    </>
  );
};

export default NickiHome;
