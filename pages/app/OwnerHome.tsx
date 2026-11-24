import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import LiveCounts from '../../components/app/LiveCounts';
import { api } from '../../services/api';
import { User } from '../../types';
import { SAMPLE_JOINING, SAMPLE_OPENING, SAMPLE_REGIONS, SAMPLE_TOTALS, SAMPLE_WEEK } from '../../config/sampleDay';
import { AlertRow, Btn, Chip, PageHead, SampleNote, SectionHead, Stat, Tone, btnSecondary, card, dateLabel, L, tx, Bi } from '../../components/app/ui';

/**
 * The owner's overview: the business in one screen, for the person running it.
 *
 * This screen is not on the "Angels dashboards" canvas (the brief lists "Lee's own overview"
 * as not drawn). It was designed here, in the same layout as the Nicki and Tracy screens, and
 * uses only their sample figures. The "From the website" block is real: it counts what
 * visitors have actually sent.
 */

const copy = {
  en: {
    title: 'Angels,', accent: 'today', sample: 'sample data', hello: (n: string) => `Good to see you, ${n}.`,
    signOff: 'Weekly sign-off', regionsBtn: 'All regions',
    visits: 'Visits today', visitsHint: 'Across 3 regions',
    draft: 'Draft invoices this week', draftHint: (n: number) => `Before IVA, ${n} invoices`,
    unpaid: 'Unpaid from earlier weeks', unpaidHint: (n: number) => `${n} invoices, reminders running`,
    exceptions: 'Open exceptions', exceptionsHint: (n: number) => `${n} need a senior eye`,
    margin: 'Margin', marginVal: '[margin %]', marginHint: 'Arrives with the money phase',
    decisions: 'Decisions for you', decisionsNote: 'Only you approve credit notes, write-offs and prices below the floor. None are waiting.',
    regions: 'Regions', open: (n: number) => `${n} open`,
    cols: ['Region', 'Lead nurse', 'Visits', 'Carers on', 'Live-in', 'On time', 'Open'],
    soon: 'Opening soon', gates: (n: number) => `${n} of 5 launch gates passed`,
    money: 'Money this week', moneyLink: 'Open sign-off',
    m: ['Clean lines, ready to approve', 'Exceptions to check', 'Card charges due today', 'Card charges failed'],
    people: 'People', peopleLink: 'Open team',
    p: ['Joining in progress', 'Waiting for a company signature', 'Starting within 7 days, not cleared', 'With the lawyer'],
    web: 'From the website', live: 'Live', webNote: 'Counted from what visitors have sent on this device. They reach the whole team once the database is connected.',
    w: ['Price enquiries', 'Assessment requests', 'Job applications to read'],
    openEnquiries: 'Open enquiries', openApps: 'Open recruiting',
  },
  es: {
    title: 'Angels,', accent: 'hoy', sample: 'datos de ejemplo', hello: (n: string) => `Hola, ${n}.`,
    signOff: 'Cierre semanal', regionsBtn: 'Todas las zonas',
    visits: 'Visitas de hoy', visitsHint: 'En 3 zonas',
    draft: 'Facturas en borrador esta semana', draftHint: (n: number) => `Sin IVA, ${n} facturas`,
    unpaid: 'Impagado de semanas anteriores', unpaidHint: (n: number) => `${n} facturas, con recordatorios`,
    exceptions: 'Incidencias abiertas', exceptionsHint: (n: number) => `${n} requieren supervisión`,
    margin: 'Margen', marginVal: '[margen %]', marginHint: 'Llega con la fase de finanzas',
    decisions: 'Decisiones para ti', decisionsNote: 'Solo tú apruebas abonos, cancelaciones de deuda y precios por debajo del mínimo. No hay ninguno pendiente.',
    regions: 'Zonas', open: (n: number) => `${n} abiertos`,
    cols: ['Zona', 'Enfermera responsable', 'Visitas', 'De turno', 'Internas', 'Puntualidad', 'Abiertos'],
    soon: 'Próxima apertura', gates: (n: number) => `${n} de 5 requisitos de apertura cumplidos`,
    money: 'Finanzas de la semana', moneyLink: 'Abrir cierre',
    m: ['Líneas correctas, listas para aprobar', 'Excepciones por revisar', 'Cobros con tarjeta que vencen hoy', 'Cobros con tarjeta fallidos'],
    people: 'Equipo', peopleLink: 'Abrir equipo',
    p: ['Incorporaciones en curso', 'A la espera de firma de la empresa', 'Empiezan en 7 días, sin autorizar', 'Con el abogado'],
    web: 'Desde la web', live: 'Real', webNote: 'Contado a partir de lo enviado por los visitantes en este dispositivo. Llegará a todo el equipo cuando se conecte la base de datos.',
    w: ['Consultas de precios', 'Solicitudes de valoración', 'Candidaturas por leer'],
    openEnquiries: 'Abrir consultas', openApps: 'Abrir selección',
  },
};

const DECISIONS: Array<{ tone: Tone; tag: Bi; title: Bi; detail: Bi; action: Bi; to: string }> = [
  { tone: 'red', tag: L('Unpaid', 'Impago'), title: L('€945.00 unpaid for 13 days', '945,00 € sin pagar desde hace 13 días'), detail: L('Client CL0571 · final notice sent · comes to you at 14 days, tomorrow', 'Cliente CL0571 · último aviso enviado · pasa a ti a los 14 días, mañana'), action: L('Open sign-off', 'Abrir cierre'), to: '/sign-off' },
  { tone: 'due', tag: L('Signature', 'Firma'), title: L('A staff contract needs a company signature', 'Un contrato de personal necesita la firma de la empresa'), detail: L('Rosa L. · carer, Almería · starts 23 Nov · you, Nicki or Tracy can sign', 'Rosa L. · cuidadora, Almería · empieza el 23 nov · puedes firmar tú, Nicki o Tracy'), action: L('Open team', 'Abrir equipo'), to: '/team' },
  { tone: 'red', tag: L('Complaint', 'Queja'), title: L('Complaint opened by a family', 'Queja abierta por una familia'), detail: L('Alicante · client CL0619 · about carer changes · with Nicki', 'Alicante · cliente CL0619 · por cambios de cuidadora · la lleva Nicki'), action: L('Open regions', 'Abrir zonas'), to: '/all-regions' },
];

const OwnerHome: React.FC<{ user: User }> = ({ user }) => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const t = SAMPLE_TOTALS;
  const w = SAMPLE_WEEK;
  const j = SAMPLE_JOINING;
  const [web, setWeb] = useState<[number, number, number]>([0, 0, 0]);

  useEffect(() => {
    Promise.all([api.priceRequest.list(), api.appointment.list(), api.application.list()])
      .then(([prices, requests, apps]) => setWeb([prices.length, requests.length, apps.filter((a: any) => a.status === 'received').length]))
      .catch(() => setWeb([0, 0, 0]));
  }, []);

  const first = (user.name || '').split(' ')[0];
  const money = [String(w.cleanLines), String(w.exceptions), `${w.cardDue.n} · ${w.cardDue.total}`, `${w.cardFailed.n} · ${w.cardFailed.total}`];
  const people = [j.inProgress, j.needsSignature, j.startingNotCleared, j.withLawyer];

  return (
    <>
      <PageHead title={c.title} accent={c.accent} sub={`${first ? c.hello(first) + ' ' : ''}${dateLabel(lang)} · ${c.sample}`}>
        <Btn to="/all-regions">{c.regionsBtn}</Btn>
        <Btn to="/sign-off" primary>{c.signOff}</Btn>
      </PageHead>

      <LiveCounts lang={lang} />

      <section className="flex flex-wrap gap-4">
        <Stat label={c.visits} value={String(t.visitsToday)} hint={c.visitsHint} />
        <Stat label={c.draft} value={w.draftTotal} hint={c.draftHint(w.lines)} />
        <Stat label={c.unpaid} value={w.unpaidTotal} hint={c.unpaidHint(w.unpaidCount)} warn />
        <Stat label={c.exceptions} value={String(t.openExceptions)} hint={c.exceptionsHint(t.seniorEye)} />
        <Stat label={c.margin} value={c.marginVal} hint={c.marginHint} />
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <section className={card}>
          <SectionHead title={c.decisions} right={<Chip tone="red">{DECISIONS.length}</Chip>} />
          <ul className="mt-2 divide-y divide-line">
            {DECISIONS.map((a) => (
              <AlertRow key={a.title.en} tone={a.tone} tag={tx(a.tag, lang)} title={tx(a.title, lang)} detail={tx(a.detail, lang)} action={tx(a.action, lang)} to={a.to} />
            ))}
          </ul>
          <p className="mt-2 text-sm text-ink-mute">{c.decisionsNote}</p>
        </section>

        <section className={card}>
          <SectionHead title={c.web} right={<Chip tone="ok">{c.live}</Chip>} />
          <ul className="mt-2 divide-y divide-line">
            {c.w.map((label, i) => (
              <li key={label} className="flex items-center justify-between gap-3 py-3">
                <span>{label}</span>
                <span className="text-lg font-bold tabular-nums">{web[i]}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to="/enquiries" className={`${btnSecondary} min-h-[40px] text-sm`}>{c.openEnquiries}</Link>
            <Link to="/recruiting" className={`${btnSecondary} min-h-[40px] text-sm`}>{c.openApps}</Link>
          </div>
          <p className="mt-3 text-sm text-ink-mute">{c.webNote}</p>
        </section>
      </div>

      <section className={card}>
        <SectionHead title={c.regions} right={<Link to="/all-regions" className="inline-flex min-h-[44px] items-center text-sm font-bold text-red-dark hover:text-red-deep">{c.regionsBtn}</Link>} />
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-[15px]">
            <thead>
              <tr className="border-b border-line text-sm text-ink-soft">
                {c.cols.map((h) => <th key={h} scope="col" className="px-2 py-2 font-semibold">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {SAMPLE_REGIONS.map((r) => (
                <tr key={r.name}>
                  <td className="px-2 py-3 font-semibold">{r.name}</td>
                  <td className="px-2 py-3">{r.leadNurse}</td>
                  <td className="px-2 py-3 tabular-nums">{r.visits}</td>
                  <td className="px-2 py-3 tabular-nums">{r.carersOn}</td>
                  <td className="px-2 py-3 tabular-nums">{r.liveIn}</td>
                  <td className="px-2 py-3 tabular-nums">{r.onTime}</td>
                  <td className="px-2 py-3"><Chip tone={r.open >= 4 ? 'red' : 'due'}>{c.open(r.open)}</Chip></td>
                </tr>
              ))}
              {SAMPLE_OPENING.map((r) => (
                <tr key={r.name} className="text-ink-soft">
                  <td className="px-2 py-3 font-semibold">{r.name}</td>
                  <td className="px-2 py-3" colSpan={5}>{c.gates(r.passed)}</td>
                  <td className="px-2 py-3"><Chip>{c.soon}</Chip></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <section className={card}>
          <SectionHead title={c.money} right={<Link to="/sign-off" className="inline-flex min-h-[44px] items-center text-sm font-bold text-red-dark hover:text-red-deep">{c.moneyLink}</Link>} />
          <ul className="mt-2 divide-y divide-line">
            {c.m.map((label, i) => (
              <li key={label} className="flex items-center justify-between gap-3 py-3">
                <span>{label}</span><span className="font-bold tabular-nums">{money[i]}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className={card}>
          <SectionHead title={c.people} right={<Link to="/team" className="inline-flex min-h-[44px] items-center text-sm font-bold text-red-dark hover:text-red-deep">{c.peopleLink}</Link>} />
          <ul className="mt-2 divide-y divide-line">
            {c.p.map((label, i) => (
              <li key={label} className="flex items-center justify-between gap-3 py-3">
                <span>{label}</span><span className="font-bold tabular-nums">{people[i]}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <SampleNote lang={lang} />
    </>
  );
};

export default OwnerHome;
