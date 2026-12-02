import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { Lang } from './ui';

/**
 * The real things waiting for a person, shown at the top of each office home screen:
 * enquiries not called yet, requests to answer, incidents still open. Counted from
 * services/api.ts, so these are live numbers, unlike the sample day below them.
 */
const copy = {
  en: { label: 'Waiting for a person now', enquiries: 'New enquiries', requests: 'Requests to answer', incidents: 'Incidents open', leave: 'Time off to answer', live: 'Live' },
  es: { label: 'A la espera de una persona ahora', enquiries: 'Consultas nuevas', requests: 'Peticiones por responder', incidents: 'Incidentes abiertos', leave: 'Ausencias por responder', live: 'Real' },
};

const LiveCounts: React.FC<{ lang: Lang }> = ({ lang }) => {
  const c = copy[lang];
  const [n, setN] = useState<[number, number, number, number]>([0, 0, 0, 0]);
  useEffect(() => {
    Promise.all([api.priceRequest.list(), api.appointment.list(), api.enquiry.states(), api.requests.list(), api.incidents.list(), api.incidentLog.states(), api.leaveRequests.list()])
      .then(([p, a, es, rq, inc, is, lv]) => setN([
        [...p, ...a].filter((x: any) => !es[x.id] || es[x.id] === 'new').length,
        rq.filter((r: any) => r.status === 'open').length,
        inc.filter((i: any) => (is[i.id]?.status || 'open') !== 'closed').length,
        lv.filter((l: any) => String(l.status) === 'Pending').length,
      ])).catch(() => {});
  }, []);
  const item = (to: string, label: string, value: number) => (
    <Link to={to} className={`flex min-h-[56px] flex-1 basis-[200px] items-center justify-between gap-3 rounded-2xl border px-4 ${value > 0 ? 'border-red-tint bg-red-soft text-red-deep' : 'border-line bg-white text-ink'}`}>
      <span className="font-semibold">{label}</span><span className="text-2xl font-bold tabular-nums">{value}</span>
    </Link>
  );
  return (
    <section aria-label={c.label}>
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink-soft">{c.label}<span className="rounded-full bg-status-ok-soft px-2.5 py-0.5 text-[12px] font-bold text-status-ok">{c.live}</span></div>
      <div className="flex flex-wrap gap-3">
        {item('/enquiries', c.enquiries, n[0])}{item('/requests', c.requests, n[1])}{item('/incidents', c.incidents, n[2])}{item('/team', c.leave, n[3])}
      </div>
    </section>
  );
};

export default LiveCounts;
