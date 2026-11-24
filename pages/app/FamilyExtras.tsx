import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../services/api';
import { User } from '../../types';
import Standalone from '../../components/app/Standalone';
import Thread from '../../components/app/Thread';
import { BRAND } from '../../components/public/PublicShell';
import { btnPrimary, btnSecondary, card } from '../../components/app/ui';

/**
 * Family: the row of sections, messages with the team, and notification choices.
 * Messages are real (the team sees them in Messages). The notification choices are saved, but
 * no email, text or phone alert is sent yet: that needs the email account and the database.
 */

const copy = {
  en: {
    tabs: ['Today', 'Messages', 'Notifications'], nav: 'Family sections',
    mTitle: 'Messages,', mAccent: 'with the team', mSub: 'One conversation with the lead nurse and the office about your relative’s care.',
    call: 'Call the office',
    nTitle: 'Notifications,', nAccent: 'your choice', nSub: 'Choose how much you want to hear. You can change this at any time.',
    levels: [['Urgent only', 'A fall, a hospital admission, a missed visit. At any hour.'], ['Care events', 'Urgent, plus each visit: arrived, finished, tablets taken.'], ['Daily summary', 'Urgent, plus one message each evening with how the day went.'], ['Weekly summary', 'Urgent, plus one message each week.']],
    how: 'How to reach you', ways: ['Email', 'Text message', 'App alert'], always: 'Always sent, whatever you choose',
    alwaysList: ['Anything urgent about safety', 'Invoices and payment receipts', 'Documents that need your signature', 'Price change notices'],
    save: 'Save my choices', saved: 'Saved.', notYet: 'Your choices are kept, but Angels does not send emails, texts or alerts yet. Until it does, the office will call you about anything urgent.',
  },
  es: {
    tabs: ['Hoy', 'Mensajes', 'Avisos'], nav: 'Secciones de la familia',
    mTitle: 'Mensajes,', mAccent: 'con el equipo', mSub: 'Una conversación con la enfermera responsable y la oficina sobre el cuidado de tu familiar.',
    call: 'Llamar a la oficina',
    nTitle: 'Avisos,', nAccent: 'tú eliges', nSub: 'Elige cuánto quieres saber. Puedes cambiarlo cuando quieras.',
    levels: [['Solo urgentes', 'Una caída, un ingreso en el hospital, una visita perdida. A cualquier hora.'], ['Cada visita', 'Urgentes, y además cada visita: llegada, salida, pastillas tomadas.'], ['Resumen diario', 'Urgentes, y un mensaje cada tarde con cómo ha ido el día.'], ['Resumen semanal', 'Urgentes, y un mensaje cada semana.']],
    how: 'Cómo avisarte', ways: ['Correo', 'SMS', 'Aviso en la app'], always: 'Se envían siempre, elijas lo que elijas',
    alwaysList: ['Cualquier urgencia de seguridad', 'Facturas y recibos de pago', 'Documentos que necesitan tu firma', 'Avisos de cambio de precio'],
    save: 'Guardar mis preferencias', saved: 'Guardado.', notYet: 'Tus preferencias se guardan, pero Angels aún no envía correos, SMS ni avisos. Hasta entonces, la oficina te llamará ante cualquier urgencia.',
  },
};

export const FamilyTabs: React.FC<{ active: 0 | 1 | 2 }> = ({ active }) => {
  const { language } = useLanguage();
  const c = copy[language === 'es' ? 'es' : 'en'];
  const to = ['/dashboard', '/family/messages', '/family/notifications'];
  return (
    <nav aria-label={c.nav} className="flex gap-1 overflow-x-auto border-b border-line">
      {c.tabs.map((t, i) => (
        <Link key={t} to={to[i]} aria-current={active === i ? 'page' : undefined}
          className={`flex min-h-[48px] items-center whitespace-nowrap border-b-[3px] px-4 text-[17px] ${active === i ? 'border-red font-bold text-ink' : 'border-transparent font-medium text-ink-soft hover:text-ink'}`}>{t}</Link>
      ))}
    </nav>
  );
};

const head = 'text-[30px] font-extrabold leading-9 tracking-[-0.02em] sm:text-[36px] sm:leading-[42px]';

export const FamilyMessages: React.FC<{ user: User; onLogout: () => void }> = ({ user, onLogout }) => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  return (
    <Standalone warm onLogout={onLogout}>
      <FamilyTabs active={1} />
      <div><h1 className={head}>{c.mTitle} <span className="font-display font-normal italic text-red">{c.mAccent}</span></h1><p className="mt-1 text-lg text-ink-soft">{c.mSub}</p></div>
      <div className="max-w-[820px]"><Thread threadId={`family:${user.email}`} me={user.name} side="them" title={user.name} lang={lang} showNote /></div>
      <a href={BRAND.phone1Href} className={`${btnSecondary} self-start`}>{c.call} · {BRAND.phone1}</a>
    </Standalone>
  );
};

export const FamilyNotifications: React.FC<{ user: User; onLogout: () => void }> = ({ user, onLogout }) => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const key = `notify:${user.email}`;
  const [level, setLevel] = useState(0);
  const [ways, setWays] = useState([true, false, false]);
  const [saved, setSaved] = useState(false);
  useEffect(() => { api.prefs.get(key).then((v) => { if (v) { setLevel(v.level ?? 0); setWays(v.ways ?? [true, false, false]); } }).catch(() => {}); }, [key]);
  const save = async () => { await api.prefs.set(key, { level, ways }); setSaved(true); };

  return (
    <Standalone warm onLogout={onLogout}>
      <FamilyTabs active={2} />
      <div><h1 className={head}>{c.nTitle} <span className="font-display font-normal italic text-red">{c.nAccent}</span></h1><p className="mt-1 text-lg text-ink-soft">{c.nSub}</p></div>
      <p className="rounded-2xl border border-[#EBD3A0] bg-status-due-soft px-4 py-3 text-status-due">{c.notYet}</p>
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <section className={card}>
          <div className="flex flex-col gap-3" role="radiogroup" aria-label={c.nTitle}>
            {c.levels.map(([t, d], i) => (
              <button key={t} type="button" role="radio" aria-checked={level === i} onClick={() => { setLevel(i); setSaved(false); }}
                className={`rounded-2xl border-2 p-4 text-left ${level === i ? 'border-red-dark bg-red-soft' : 'border-line bg-white hover:border-[#C9CDD2]'}`}>
                <div className="text-lg font-bold">{t}</div><div className="text-ink-soft">{d}</div>
              </button>
            ))}
          </div>
          <h2 className="mt-5 font-bold">{c.how}</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {c.ways.map((w, i) => (
              <button key={w} type="button" aria-pressed={ways[i]} onClick={() => { setWays(ways.map((x, j) => (j === i ? !x : x))); setSaved(false); }}
                className={`min-h-[44px] rounded-full border px-4 text-[15px] font-semibold ${ways[i] ? 'border-char bg-char text-white' : 'border-[#C9CDD2] bg-white'}`}>{w}</button>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" onClick={save} className={btnPrimary}>{c.save}</button>
            {saved && <span role="status" className="font-semibold text-status-ok">{c.saved}</span>}
          </div>
        </section>
        <section className={card}>
          <h2 className="text-xl font-bold">{c.always}</h2>
          <ul className="mt-2 list-disc pl-5 text-ink-soft">{c.alwaysList.map((x) => <li key={x} className="py-1">{x}</li>)}</ul>
        </section>
      </div>
    </Standalone>
  );
};
