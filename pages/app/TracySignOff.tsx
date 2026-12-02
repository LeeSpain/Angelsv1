import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import LiveCounts from '../../components/app/LiveCounts';
import { SAMPLE_WEEK } from '../../config/sampleDay';
import { Btn, Chip, PageHead, SampleNote, SectionHead, Stat, Tone, btnSecondary, card, L, tx, Bi } from '../../components/app/ui';

/**
 * Weekly sign-off: Tracy's home, also the owner's "Weekly sign-off" tab.
 * Built from docs/design/app/Tracy.dc.html and TracyPhone.dc.html. Sample week from the canvas.
 * Approving, amending and charging arrive with the money phase; until then the actions open
 * the existing invoices screen, and nothing here changes an invoice.
 */

const copy = {
  en: {
    title: (n: number) => `Week ${n},`, accent: 'sign-off', sub: 'Monday 9 to Sunday 15 November · sample data',
    exportHours: 'Open invoices and payments', approve: (n: number) => `${n} clean lines ready to approve`,
    clean: 'Clean lines, ready to approve', cleanHint: 'Hours match plan and contract price',
    exceptions: 'Exceptions to check', exceptionsHint: 'Shown first in the table',
    draft: 'Draft invoices this week', draftHint: (n: number) => `Before IVA, ${n} invoices`,
    unpaid: 'Unpaid from earlier weeks', unpaidHint: (n: number) => `${n} invoices, reminders running`,
    table: 'Hours, invoice, payment',
    filters: (all: number, ex: number, clean: number) => [`All ${all}`, `Exceptions ${ex}`, `Clean ${clean}`],
    cols: ['Client', 'Planned', 'Stamped', 'Invoice', 'Pays by', 'Check'],
    showing: (n: number, all: number) => `Showing ${n} sample lines of ${all}. Prices shown before 10% IVA.`,
    reminders: 'Unpaid and reminders', remindersNote: 'Reminders go out every 36 hours, in daytime only.',
    days: (n: number) => `${n} days`,
    cards: 'Card charges', cardDue: 'Automatic, due today', cardWaiting: 'Waiting for payer approval', cardFailed: 'Failed, retry tomorrow',
    moneyPhase: 'Approving lines, credit notes and card charges switch on with the money phase.',
  },
  es: {
    title: (n: number) => `Semana ${n},`, accent: 'cierre', sub: 'Lunes 9 a domingo 15 de noviembre · datos de ejemplo',
    exportHours: 'Abrir facturas y pagos', approve: (n: number) => `${n} líneas correctas listas para aprobar`,
    clean: 'Líneas correctas, listas para aprobar', cleanHint: 'Las horas coinciden con el plan y el precio del contrato',
    exceptions: 'Excepciones por revisar', exceptionsHint: 'Aparecen primero en la tabla',
    draft: 'Facturas en borrador esta semana', draftHint: (n: number) => `Sin IVA, ${n} facturas`,
    unpaid: 'Impagado de semanas anteriores', unpaidHint: (n: number) => `${n} facturas, con recordatorios`,
    table: 'Horas, factura, pago',
    filters: (all: number, ex: number, clean: number) => [`Todas ${all}`, `Excepciones ${ex}`, `Correctas ${clean}`],
    cols: ['Cliente', 'Previsto', 'Fichado', 'Factura', 'Forma de pago', 'Comprobación'],
    showing: (n: number, all: number) => `Se muestran ${n} líneas de ejemplo de ${all}. Precios sin el 10% de IVA.`,
    reminders: 'Impagados y recordatorios', remindersNote: 'Los recordatorios se envían cada 36 horas, solo de día.',
    days: (n: number) => `${n} días`,
    cards: 'Cobros con tarjeta', cardDue: 'Automáticos, vencen hoy', cardWaiting: 'A la espera de que el pagador apruebe', cardFailed: 'Fallidos, se reintenta mañana',
    moneyPhase: 'La aprobación de líneas, los abonos y los cobros con tarjeta se activan con la fase de finanzas.',
  },
};

const hourly = L('Hourly', 'Por horas');
const liveIn = L('Live-in', 'Interna');
const card1 = L('Card, confirm first', 'Tarjeta, confirmar antes');
const cardAuto = L('Card, automatic', 'Tarjeta, automático');
const bank = L('Bank transfer', 'Transferencia');
const cleanChip = L('Clean', 'Correcta');

const LINES: Array<{ id: string; kind: Bi; note: Bi; planned: Bi; stamped: Bi; invoice: string; pays: Bi; check: Bi; tone: Tone; clean: boolean }> = [
  { id: 'CL0604', kind: hourly, note: L("No clock-out on Tuesday's visit", 'Falta el fichaje de salida del martes'), planned: L('14 h', '14 h'), stamped: L('13 h', '13 h'), invoice: '€247.00', pays: card1, check: L('Check hours', 'Revisar horas'), tone: 'due', clean: false },
  { id: 'CL0598', kind: hourly, note: L('1.5 hours over the plan', '1,5 horas por encima del plan'), planned: L('7 h', '7 h'), stamped: L('8.5 h', '8,5 h'), invoice: '€161.50', pays: bank, check: L('Check hours', 'Revisar horas'), tone: 'due', clean: false },
  { id: 'CL0611', kind: hourly, note: L('Late cancellation, chargeable under contract', 'Cancelación tardía, facturable según contrato'), planned: L('6 h', '6 h'), stamped: L('4 h', '4 h'), invoice: '€76.00', pays: cardAuto, check: L('Decide charge', 'Decidir cobro'), tone: 'red', clean: false },
  { id: 'CL0537', kind: liveIn, note: L('One day corrected by hand by Lead Nurse 1', 'Un día corregido a mano por Lead Nurse 1'), planned: L('7 days', '7 días'), stamped: L('7 days', '7 días'), invoice: '€945.00', pays: cardAuto, check: L('See change', 'Ver cambio'), tone: 'info', clean: false },
  { id: 'CL0590', kind: hourly, note: L('7 visits, all stamped', '7 visitas, todas fichadas'), planned: L('7 h', '7 h'), stamped: L('7 h', '7 h'), invoice: '€133.00', pays: cardAuto, check: cleanChip, tone: 'ok', clean: true },
  { id: 'CL0612', kind: hourly, note: L('7 visits, all stamped', '7 visitas, todas fichadas'), planned: L('14 h', '14 h'), stamped: L('14 h', '14 h'), invoice: '€266.00', pays: bank, check: cleanChip, tone: 'ok', clean: true },
  { id: 'CL0577', kind: hourly, note: L('3 visits, all stamped', '3 visitas, todas fichadas'), planned: L('3 h', '3 h'), stamped: L('3 h', '3 h'), invoice: '€57.00', pays: card1, check: cleanChip, tone: 'ok', clean: true },
];

const UNPAID: Array<{ id: string; amount: string; days: number; note: Bi; tone: Tone }> = [
  { id: 'CL0571', amount: '€945.00', days: 13, note: L('Final notice sent. Goes to Lee tomorrow.', 'Último aviso enviado. Pasa a Lee mañana.'), tone: 'red' },
  { id: 'CL0583', amount: '€190.00', days: 5, note: L('Reminder 3 sent. Next one tomorrow at 09:00.', 'Recordatorio 3 enviado. El siguiente, mañana a las 09:00.'), tone: 'due' },
];

const TracySignOff: React.FC = () => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const w = SAMPLE_WEEK;
  const [filter, setFilter] = useState(0);
  const showTable = (i: number) => {
    setFilter(i);
    document.getElementById('signoff-table')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const rows = LINES.filter((l) => (filter === 1 ? !l.clean : filter === 2 ? l.clean : true));

  return (
    <>
      <PageHead title={c.title(w.number)} accent={c.accent} sub={c.sub}>
        <Btn to="/money" primary>{c.exportHours}</Btn>
      </PageHead>

      <LiveCounts lang={lang} />

      <section className="flex flex-wrap gap-4">
        <Stat label={c.clean} value={String(w.cleanLines)} hint={c.cleanHint} onClick={() => showTable(2)} />
        <Stat label={c.exceptions} value={String(w.exceptions)} hint={c.exceptionsHint} warn onClick={() => showTable(1)} />
        <Stat label={c.draft} value={w.draftTotal} hint={c.draftHint(w.lines)} to="/money" />
        <Stat label={c.unpaid} value={w.unpaidTotal} hint={c.unpaidHint(w.unpaidCount)} to="/money" />
      </section>

      <section id="signoff-table" className={`${card} scroll-mt-24`}>
        <SectionHead
          title={c.table}
          right={
            <div className="flex flex-wrap gap-2" role="group" aria-label={c.table}>
              {c.filters(w.lines, w.exceptions, w.cleanLines).map((label, i) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={filter === i}
                  onClick={() => setFilter(i)}
                  className={`min-h-[40px] rounded-full border px-4 text-sm font-semibold ${filter === i ? 'border-char bg-char text-white' : 'border-[#C9CDD2] bg-white text-ink-soft hover:text-ink'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          }
        />
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[15px]">
            <thead>
              <tr className="border-b border-line text-sm text-ink-soft">
                {c.cols.map((h) => <th key={h} scope="col" className="px-2 py-2 font-semibold">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((l) => (
                <tr key={l.id} className={l.clean ? '' : 'bg-[#FFFCF5]'}>
                  <td className="px-2 py-3">
                    <Link to="/clients" className="font-semibold underline decoration-[#C9CDD2] underline-offset-4 hover:text-red-dark">{l.id} · {tx(l.kind, lang)}</Link>
                    <div className="text-sm text-ink-soft">{tx(l.note, lang)}</div>
                  </td>
                  <td className="px-2 py-3 tabular-nums">{tx(l.planned, lang)}</td>
                  <td className="px-2 py-3 tabular-nums">{tx(l.stamped, lang)}</td>
                  <td className="px-2 py-3 font-semibold tabular-nums">{l.invoice}</td>
                  <td className="px-2 py-3">{tx(l.pays, lang)}</td>
                  <td className="px-2 py-3"><Chip tone={l.tone} to={l.clean ? undefined : l.tone === 'red' ? '/money' : l.tone === 'info' ? '/clients' : '/rota'}>{tx(l.check, lang)}</Chip></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-ink-mute">{c.showing(LINES.length, w.lines)}</p>
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <section className={card}>
          <SectionHead title={c.reminders} right={<Chip>{w.unpaidCount}</Chip>} />
          <ul className="mt-2 divide-y divide-line">
            {UNPAID.map((u) => (
              <li key={u.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5">
                <div className="min-w-[200px] flex-1">
                  <Link to="/money" className="font-semibold tabular-nums underline decoration-[#C9CDD2] underline-offset-4 hover:text-red-dark">{u.id} · {u.amount}</Link>
                  <div className="text-sm text-ink-soft">{tx(u.note, lang)}</div>
                </div>
                <Chip tone={u.tone}>{c.days(u.days)}</Chip>
                <Link to="/money" className={`${btnSecondary} min-h-[40px] text-sm`}>{c.exportHours}</Link>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-ink-mute">{c.remindersNote}</p>
        </section>

        <section className={card}>
          <SectionHead title={c.cards} />
          <ul className="mt-2 divide-y divide-line">
            {[[c.cardDue, w.cardDue], [c.cardWaiting, w.cardWaiting], [c.cardFailed, w.cardFailed]].map(([label, v]: any) => (
              <li key={label}>
                <Link to="/money" className="flex items-center justify-between gap-3 py-3 hover:text-red-dark">
                  <span>{label}</span>
                  <span className="font-bold tabular-nums">{v.n} · {v.total} →</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <p className="text-sm text-ink-mute">{c.moneyPhase}</p>
      <SampleNote lang={lang} />
    </>
  );
};

export default TracySignOff;
