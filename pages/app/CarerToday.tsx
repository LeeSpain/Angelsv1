import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Home, LogOut, UserRound } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { User } from '../../types';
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
    navToday: 'Today', navRota: 'My rota', navMe: 'Me', signOut: 'Sign out', language: 'Language', nav: 'Carer app', back: 'Viewing as a carer. Back to my view',
  },
  es: {
    hello: 'Hola,', sub: (d: string) => `${d} · 4 visitas hoy · datos de ejemplo`,
    next: 'PRÓXIMA VISITA', drive: '12 minutos en coche', client: 'Cliente CL0604 · Arboleas',
    tasks: 'Aseo y vestido, desayuno, pastillas de la mañana', clockIn: 'Fichar entrada', rota: 'Mi cuadrante',
    finishTitle: '1 cosa por terminar', finish: 'Ayer 18:00, CL0583: falta la nota de la visita.', finishBtn: 'Terminarla ahora',
    today: 'Hoy', hours: 'Mis horas esta semana', hoursHint: 'Todas las visitas completas',
    docs: 'Mis documentos', docsVal: 'Todos en vigor', docsHint: 'Próxima renovación en 4 meses',
    navToday: 'Hoy', navRota: 'Mi cuadrante', navMe: 'Yo', signOut: 'Cerrar sesión', language: 'Idioma', nav: 'Aplicación del cuidador', back: 'Viendo como cuidador. Volver a mi vista',
  },
};

const VISITS: Array<{ time: string; client: string; detail: Bi; status: Bi; tone: Tone }> = [
  { time: '08:00', client: 'CL0590 · Arboleas', detail: L('In 07:58, out 08:58', 'Entrada 07:58, salida 08:58'), status: L('Complete', 'Completa'), tone: 'ok' },
  { time: '09:00', client: 'CL0604 · Arboleas', detail: L('1 hour', '1 hora'), status: L('Next', 'Siguiente'), tone: 'red' },
  { time: '12:30', client: 'CL0598 · Vera', detail: L('1 hour · lunchtime tablets', '1 hora · pastillas del mediodía'), status: L('Later', 'Después'), tone: 'grey' },
  { time: '18:00', client: 'CL0583 · Turre', detail: L('1 hour', '1 hora'), status: L('Later', 'Después'), tone: 'grey' },
];

const CarerToday: React.FC<{ user: User; onLogout: () => void; onBack?: () => void }> = ({ user, onLogout, onBack }) => {
  const { language, setLanguage } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const first = (user.name || '').split(' ')[0] || '';

  const langBtn = (code: 'es' | 'en') => (
    <button type="button" onClick={() => setLanguage(code)} aria-pressed={lang === code}
      className={`min-h-[44px] min-w-[44px] rounded-[10px] border text-sm ${lang === code ? 'border-white bg-white font-bold text-char' : 'border-[#5B616B] font-semibold text-white'}`}>
      {code.toUpperCase()}
    </button>
  );
  const navItem = 'flex min-h-[56px] flex-1 flex-col items-center justify-center gap-0.5 text-[13px] font-semibold';

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-page font-sans text-ink">
      <header className="flex items-center justify-between gap-3 bg-char px-4 py-3 text-white">
        <img src="/brand/angels-logo-horizontal-white.svg" alt="Angels Nursing Care" className="h-8 w-auto" />
        <div className="flex items-center gap-2" role="group" aria-label={c.language}>
          {langBtn('es')}{langBtn('en')}
          <button type="button" onClick={onLogout} aria-label={c.signOut} title={c.signOut} className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] border border-[#5B616B]">
            <LogOut className="h-[18px] w-[18px]" />
          </button>
        </div>
      </header>

      {onBack && (
        <button type="button" onClick={onBack} className="flex min-h-[44px] items-center justify-center gap-2 bg-status-info-soft px-4 text-[15px] font-semibold text-status-info">
          <ArrowLeft className="h-4 w-4" /> {c.back}
        </button>
      )}

      <main className="flex flex-1 flex-col gap-4 p-4 pb-24">
        <div>
          <h1 className="text-[28px] font-extrabold leading-[34px] tracking-[-0.02em]">
            {c.hello} <span className="font-display font-normal italic text-red-deep">{first}</span>
          </h1>
          <p className="mt-1 text-[15px] text-ink-soft">{c.sub(dateLabel(lang))}</p>
        </div>

        <section className="rounded-2xl bg-char p-5 text-white shadow-soft">
          <div className="flex items-center justify-between gap-3 text-[13px] font-bold">
            <span>{c.next}</span><span className="font-semibold text-[#C9CDD2]">{c.drive}</span>
          </div>
          <div className="mt-2 text-[28px] font-extrabold tabular-nums">09:00 – 10:00</div>
          <div className="mt-1 font-semibold">{c.client}</div>
          <div className="text-sm text-[#C9CDD2]">{c.tasks}</div>
          <div className="mt-4 flex gap-2">
            <Link to="/visit/sample-cl0604" className={`${btnPrimary} min-h-[48px] flex-1`}>{c.clockIn}</Link>
            <Link to="/staff-portal" className="inline-flex min-h-[48px] items-center justify-center rounded-[14px] border border-[#5B616B] px-4 text-[15px] font-semibold text-white">{c.rota}</Link>
          </div>
        </section>

        <section className="rounded-2xl border border-[#EBD3A0] bg-status-due-soft p-4">
          <div className="font-bold text-status-due">{c.finishTitle}</div>
          <p className="mt-1 text-[15px] text-ink">{c.finish}</p>
          <Link to="/visit/sample-cl0583" className={`${btnSecondary} mt-3`}>{c.finishBtn}</Link>
        </section>

        <section className={card}>
          <h2 className="text-[20px] font-bold">{c.today}</h2>
          <ul className="mt-2 divide-y divide-line">
            {VISITS.map((v) => (
              <li key={v.time} className="flex items-center gap-3 py-3">
                <div className="w-[52px] shrink-0 text-[17px] font-bold tabular-nums">{v.time}</div>
                <div className="flex-1">
                  <div className="font-semibold">{v.client}</div>
                  <div className="text-sm text-ink-soft">{tx(v.detail, lang)}</div>
                </div>
                <Chip tone={v.tone}>{tx(v.status, lang)}</Chip>
              </li>
            ))}
          </ul>
        </section>

        <div className="grid grid-cols-2 gap-3">
          <section className={card}>
            <div className="text-sm font-semibold text-ink-soft">{c.hours}</div>
            <div className="mt-1 text-[28px] font-bold tabular-nums">21 h</div>
            <div className="text-sm text-ink-mute">{c.hoursHint}</div>
          </section>
          <section className={card}>
            <div className="text-sm font-semibold text-ink-soft">{c.docs}</div>
            <div className="mt-1 text-[20px] font-bold leading-9">{c.docsVal}</div>
            <div className="text-sm text-ink-mute">{c.docsHint}</div>
          </section>
        </div>
      </main>

      <nav aria-label={c.nav} className="fixed inset-x-0 bottom-0 mx-auto flex w-full max-w-[480px] border-t border-line bg-white">
        <Link to="/dashboard" aria-current="page" className={`${navItem} text-red-dark`}><Home className="h-5 w-5" />{c.navToday}</Link>
        <Link to="/staff-portal" className={`${navItem} text-ink-soft`}><CalendarDays className="h-5 w-5" />{c.navRota}</Link>
        <Link to="/staff-portal" className={`${navItem} text-ink-soft`}><UserRound className="h-5 w-5" />{c.navMe}</Link>
      </nav>
    </div>
  );
};

export default CarerToday;
