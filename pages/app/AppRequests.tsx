import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../services/api';
import { User } from '../../types';
import { Chip, Empty, FilterPills, PageHead, Tone, btnPrimary, btnSecondary, card } from '../../components/app/ui';

/**
 * Requests: the small things carers, families and members send that a person at Angels answers.
 * Running late, a shift swap, a family asking for a change, a member who is out today, a member
 * agreeing a care plan, and "how was your care today". Real records.
 */

const copy = {
  en: {
    title: 'Requests,', accent: 'to answer', sub: 'From carers, families and members. Mark each one done when someone has dealt with it.',
    filters: ['To answer', 'Done', 'All'], filter: 'Show', empty: 'Nothing waiting. Requests appear here as carers, families and members send them.', none: 'Nothing here.',
    done: 'Mark as done', doneBy: 'Done by', messages: 'Open messages', rota: 'Open rota',
    role: { carer: 'Carer', family: 'Family', member: 'Member' } as Record<string, string>,
    k: {
      late: (t: string) => `Running about ${t} minutes late`, swap: (t: string) => `Asks to swap the shift on ${t}`, 'family-change': (t: string) => `Asks for a change: ${t}`,
      'visit-change': (t: string) => `Asks to change a visit: ${t}`, 'out-today': () => 'Is out today: no visit needed', 'plan-agreed': () => 'Agrees with the care plan',
      'plan-talk': () => 'Wants to talk about the care plan: please ring', 'care-feedback': (t: string) => `How was your care today: ${t}`,
      'cant-make': (t: string) => `Cannot make the shift on ${t}: please find cover`, 'sick-today': () => 'Is unwell and cannot work today: please find cover',
    } as Record<string, (t: string) => string>,
    about: 'About',
  },
  es: {
    title: 'Peticiones,', accent: 'por responder', sub: 'De cuidadoras, familias y clientes. Marca cada una como hecha cuando alguien la haya atendido.',
    filters: ['Por responder', 'Hechas', 'Todas'], filter: 'Ver', empty: 'No hay nada pendiente. Las peticiones aparecen aquí cuando las envían cuidadoras, familias y clientes.', none: 'No hay nada aquí.',
    done: 'Marcar como hecha', doneBy: 'Hecha por', messages: 'Abrir mensajes', rota: 'Abrir cuadrante',
    role: { carer: 'Cuidador', family: 'Familia', member: 'Cliente' } as Record<string, string>,
    k: {
      late: (t: string) => `Llega unos ${t} minutos tarde`, swap: (t: string) => `Pide cambiar el turno del ${t}`, 'family-change': (t: string) => `Pide un cambio: ${t}`,
      'visit-change': (t: string) => `Pide cambiar una visita: ${t}`, 'out-today': () => 'Hoy no está en casa: no hace falta visita', 'plan-agreed': () => 'Está de acuerdo con el plan de cuidados',
      'plan-talk': () => 'Quiere hablar del plan de cuidados: llamar', 'cant-make': (t: string) => `No puede hacer el turno del ${t}: buscar cobertura`, 'sick-today': () => 'Está mala y hoy no puede trabajar: buscar cobertura', 'care-feedback': (t: string) => `Cómo ha sido tu cuidado hoy: ${({ good: 'bien', 'all right': 'regular', 'not good': 'mal' } as Record<string, string>)[t] || t}`,
    } as Record<string, (t: string) => string>,
    about: 'Sobre',
  },
};

const tone = (r: any): Tone => (r.kind === 'late' || r.kind === 'cant-make' || r.kind === 'sick-today' || r.kind === 'plan-talk' || (r.kind === 'care-feedback' && r.text === 'not good') ? 'red' : r.kind === 'plan-agreed' || (r.kind === 'care-feedback' && r.text === 'good') ? 'ok' : 'due');

const AppRequests: React.FC<{ user: User }> = ({ user }) => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [items, setItems] = useState<any[]>([]);
  const [filter, setFilter] = useState(0);
  const load = () => api.requests.list().then(setItems).catch(() => setItems([]));
  useEffect(() => { load(); }, []);
  const close = async (id: string) => { await api.requests.close(id, user.name); await load(); };
  const shown = items.filter((r) => (filter === 0 ? r.status === 'open' : filter === 1 ? r.status === 'done' : true));
  const when = (iso: string) => new Date(iso).toLocaleString(lang === 'es' ? 'es-ES' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const open = items.filter((r) => r.status === 'open').length;

  return (
    <>
      <PageHead title={c.title} accent={c.accent} sub={c.sub}>
        <Link to="/rota" className={btnSecondary}>{c.rota}</Link>
        <Link to="/messages" className={btnSecondary}>{c.messages}</Link>
      </PageHead>
      <FilterPills label={c.filter} options={[`${c.filters[0]} ${open}`, `${c.filters[1]} ${items.length - open}`, `${c.filters[2]} ${items.length}`]} value={filter} onChange={setFilter} />
      {items.length === 0 ? <Empty>{c.empty}</Empty> : shown.length === 0 ? <Empty>{c.none}</Empty> : (
        <section className={card}>
          <ul className="divide-y divide-line">
            {shown.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5">
                <div className="w-[96px] shrink-0"><Chip tone={tone(r)}>{c.role[r.fromRole] || r.fromRole}</Chip></div>
                <div className="min-w-[220px] flex-1">
                  <div className="break-words font-semibold">{r.from}: {(c.k[r.kind] || ((t: string) => t))(r.text)}</div>
                  <div className="text-sm text-ink-soft">{[r.about ? `${c.about} ${r.about}` : '', when(r.createdAt), r.status === 'done' ? `${c.doneBy} ${r.doneBy}` : ''].filter(Boolean).join(' · ')}</div>
                </div>
                {r.status === 'open' && <button type="button" onClick={() => close(r.id)} className={`${btnPrimary} min-h-[40px] text-sm`}>{c.done}</button>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
};

export default AppRequests;
