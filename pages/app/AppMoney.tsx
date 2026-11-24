import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../services/api';
import { Expense, Invoice } from '../../types';
import { displayRegion } from '../../config/regions';
import { Chip, Empty, FilterPills, PageHead, SectionHead, Stat, Tone, btnPrimary, btnSecondary, card, fmtDate, fmtMoney, tdCls, thCls } from '../../components/app/ui';

/**
 * Money: invoices and expenses. Replaces the old "Finance & ROI" and "Accountant" screens
 * (pages/FinanceROI.tsx, pages/AccountantDashboard.tsx).
 * Lists what services/api.ts holds, which today is demo records, so the screen says "sample
 * data". Totals are added up from the rows shown; no margin, profit or tax figure is invented.
 * The accountant sees the same lists read-only and can download them.
 */

const copy = {
  en: {
    title: 'Money,', accent: 'invoices and expenses', sub: 'What has been invoiced, what is unpaid, and expenses waiting for a decision · sample data',
    signOff: 'Weekly sign-off', s: ['Invoices', 'Invoiced', 'Still to be paid', 'Expenses to decide'], before: 'including IVA',
    inv: 'Invoices', filters: ['All', 'Unpaid', 'Overdue', 'Paid'], cols: ['Number', 'Client', 'Region', 'Date', 'Due', 'Total', 'Status'],
    st: { Draft: 'Draft', Sent: 'Sent', Overdue: 'Overdue', Paid: 'Paid', Void: 'Void', 'Partially Paid': 'Part paid' } as Record<string, string>,
    noInv: 'No invoices in this group.', download: 'Download as a spreadsheet file',
    exp: 'Expenses', ecols: ['Supplier', 'What', 'Date', 'Total', 'Status'], noExp: 'No expenses.',
    est: { Draft: 'Draft', Submitted: 'To decide', Approved: 'Approved', Paid: 'Paid', Rejected: 'Declined' } as Record<string, string>,
    approve: 'Approve', decline: 'Decline', readOnly: 'You can read and download. Only the office approves expenses.',
    later: 'Building invoices from stamped visits, credit notes, card payments, Verifactu and margin arrive with the money phase.',
  },
  es: {
    title: 'Finanzas,', accent: 'facturas y gastos', sub: 'Lo facturado, lo pendiente de cobro y los gastos a la espera de decisión · datos de ejemplo',
    signOff: 'Cierre semanal', s: ['Facturas', 'Facturado', 'Pendiente de cobro', 'Gastos por decidir'], before: 'IVA incluido',
    inv: 'Facturas', filters: ['Todas', 'Pendientes', 'Vencidas', 'Pagadas'], cols: ['Número', 'Cliente', 'Zona', 'Fecha', 'Vence', 'Total', 'Estado'],
    st: { Draft: 'Borrador', Sent: 'Enviada', Overdue: 'Vencida', Paid: 'Pagada', Void: 'Anulada', 'Partially Paid': 'Pago parcial' } as Record<string, string>,
    noInv: 'No hay facturas en este grupo.', download: 'Descargar como hoja de cálculo',
    exp: 'Gastos', ecols: ['Proveedor', 'Concepto', 'Fecha', 'Total', 'Estado'], noExp: 'No hay gastos.',
    est: { Draft: 'Borrador', Submitted: 'Por decidir', Approved: 'Aprobado', Paid: 'Pagado', Rejected: 'Rechazado' } as Record<string, string>,
    approve: 'Aprobar', decline: 'Rechazar', readOnly: 'Puedes consultar y descargar. Solo la oficina aprueba los gastos.',
    later: 'La facturación a partir de los fichajes, los abonos, los pagos con tarjeta, Verifactu y el margen llegan con la fase de finanzas.',
  },
};

const invTone: Record<string, Tone> = { Paid: 'ok', Overdue: 'red', Sent: 'info', Draft: 'grey', Void: 'grey', 'Partially Paid': 'due' };
const expTone: Record<string, Tone> = { Approved: 'ok', Paid: 'ok', Submitted: 'due', Draft: 'grey', Rejected: 'grey' };
const total = (i: Invoice) => Number((i as any).total ?? i.subtotal + (i.taxAmount ?? i.taxTotal ?? 0));
const csvCell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;

const AppMoney: React.FC<{ readOnly?: boolean }> = ({ readOnly }) => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filter, setFilter] = useState(0);

  const loadExp = () => api.expenses.list().then(setExpenses).catch(() => setExpenses([]));
  useEffect(() => { api.invoices.list().then(setInvoices).catch(() => setInvoices([])); loadExp(); }, []);

  const live = invoices.filter((i) => i.status !== 'Void');
  const unpaid = live.filter((i) => i.status !== 'Paid' && i.status !== 'Draft');
  const rows = filter === 1 ? unpaid : filter === 2 ? live.filter((i) => i.status === 'Overdue') : filter === 3 ? live.filter((i) => i.status === 'Paid') : invoices;
  const toDecide = expenses.filter((e) => e.status === 'Submitted');
  const decide = async (id: string, status: 'Approved' | 'Rejected') => { await api.expenses.updateStatus(id, status); await loadExp(); };

  const download = () => {
    const lines = [c.cols.map(csvCell).join(',')].concat(rows.map((i) => [i.number, i.clientName || i.accountName, displayRegion(i.clientRegion || i.accountRegion), i.date, i.dueDate, total(i).toFixed(2), i.status].map(csvCell).join(',')));
    const url = URL.createObjectURL(new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'angels-invoices.csv'; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHead title={c.title} accent={c.accent} sub={c.sub}>
        <button type="button" onClick={download} className={btnSecondary}>{c.download}</button>
        {!readOnly && <Link to="/sign-off" className={btnPrimary}>{c.signOff}</Link>}
      </PageHead>
      {readOnly && <p className="rounded-2xl border border-[#BCD3EE] bg-status-info-soft px-4 py-3 font-semibold text-status-info">{c.readOnly}</p>}

      <section className="flex flex-wrap gap-4">
        <Stat label={c.s[0]} value={String(live.length)} hint=" " />
        <Stat label={c.s[1]} value={fmtMoney(live.reduce((n, i) => n + total(i), 0), lang)} hint={c.before} />
        <Stat label={c.s[2]} value={fmtMoney(unpaid.reduce((n, i) => n + Number(i.balanceRemaining ?? total(i)), 0), lang)} hint={c.before} warn={unpaid.length > 0} />
        <Stat label={c.s[3]} value={String(toDecide.length)} hint=" " warn={toDecide.length > 0} />
      </section>

      <section className={card}>
        <SectionHead title={c.inv} right={<FilterPills label={c.inv} options={c.filters} value={filter} onChange={setFilter} />} />
        {rows.length === 0 ? <div className="mt-3"><Empty>{c.noInv}</Empty></div> : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-[15px]">
              <thead><tr className="border-b border-line">{c.cols.map((h) => <th key={h} scope="col" className={thCls}>{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-line">
                {rows.map((i) => (
                  <tr key={i.id}>
                    <td className={`${tdCls} font-semibold tabular-nums`}>{i.number}</td>
                    <td className={tdCls}>{i.clientName || i.accountName}</td>
                    <td className={tdCls}>{displayRegion(i.clientRegion || i.accountRegion)}</td>
                    <td className={`${tdCls} tabular-nums`}>{fmtDate(i.date, lang)}</td>
                    <td className={`${tdCls} tabular-nums`}>{fmtDate(i.dueDate, lang)}</td>
                    <td className={`${tdCls} font-semibold tabular-nums`}>{fmtMoney(total(i), lang)}</td>
                    <td className={tdCls}><Chip tone={invTone[i.status] || 'grey'}>{c.st[i.status] || i.status}</Chip></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className={card}>
        <SectionHead title={c.exp} right={<Chip tone={toDecide.length ? 'due' : 'grey'}>{toDecide.length}</Chip>} />
        {expenses.length === 0 ? <div className="mt-3"><Empty>{c.noExp}</Empty></div> : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-[15px]">
              <thead><tr className="border-b border-line">{c.ecols.map((h) => <th key={h} scope="col" className={thCls}>{h}</th>)}<td className={thCls} /></tr></thead>
              <tbody className="divide-y divide-line">
                {expenses.map((e) => (
                  <tr key={e.id}>
                    <td className={`${tdCls} font-semibold`}>{e.supplierName}</td>
                    <td className={tdCls}>{e.description}</td>
                    <td className={`${tdCls} tabular-nums`}>{fmtDate(e.date, lang)}</td>
                    <td className={`${tdCls} font-semibold tabular-nums`}>{fmtMoney(e.totalAmount, lang)}</td>
                    <td className={tdCls}><Chip tone={expTone[e.status] || 'grey'}>{c.est[e.status] || e.status}</Chip></td>
                    <td className={tdCls}>
                      {!readOnly && e.status === 'Submitted' && (
                        <div className="flex gap-2">
                          <button type="button" onClick={() => decide(e.id, 'Approved')} className={`${btnPrimary} min-h-[40px] text-sm`}>{c.approve}</button>
                          <button type="button" onClick={() => decide(e.id, 'Rejected')} className={`${btnSecondary} min-h-[40px] text-sm`}>{c.decline}</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="text-sm text-ink-mute">{c.later}</p>
    </>
  );
};

export default AppMoney;
