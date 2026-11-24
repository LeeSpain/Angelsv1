import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import Standalone from '../../components/app/Standalone';
import { FamilyTabs } from './FamilyExtras';
import { api } from '../../services/api';
import { User } from '../../types';
import { BRAND } from '../../components/public/PublicShell';
import { Chip, Tone, btnPrimary, btnSecondary, card, dateLabel, L, tx, Bi } from '../../components/app/ui';

/**
 * Family dashboard. Built from docs/design/app/Family.dc.html (laptop and tablet) and
 * FamilyPhone.dc.html (the same page, stacked). Sample day from the canvas.
 * Messages, signing and invoices open with the family phase; nothing here is sent or saved.
 */

const copy = {
  en: {
    title: "Mum's care,", accent: 'today', sub: (d: string) => `${d} · live, updated 08:50 · sample data`,
    change: 'Ask for a change', message: 'Message the team', call: 'Video call',
    changeLabel: 'What would you like changed?', changePh: 'For example: could Friday’s visit start at 10:00?', changeSend: 'Send to the team', changeSent: 'Sent. The lead nurse or the office will answer in Messages or by phone.',
    with: 'Ana is with Mum now', withSub: 'Arrived 07:58 · leaves about 09:00 · her regular carer since March', about: 'About Ana',
    aboutBody: 'Ana M. · regular carer · speaks English and Spanish. [Photo and experience come from her staff profile]',
    going: 'How today is going', g: ['Mood', 'Breakfast', 'Morning tablets', 'Moving about'], gv: ['Good', 'Ate a little', 'Taken', 'As usual'],
    from: 'From Ana, 08:50', quote: 'A good morning. She did her exercises and we sat on the terrace.',
    seven: 'The last seven days', measure: 'Measure', days: ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Today'],
    rows: ['Mood', 'Eating', 'Tablets'],
    shared: 'Mum has chosen to share her wellbeing with you. She can change this at any time.',
    todo: '1 thing for you to do', todoText: 'Sign the updated consent form. It takes two minutes.', sign: 'Read and sign',
    signLater: 'Signing online opens with the documents phase.',
    coming: 'Coming up', invoices: 'Invoices', paid: 'Paid by card', cardNote: 'Card ending 4417, charged automatically.',
    team: "Mum's team", urgent: 'Need us urgently?', callOffice: 'Call the office, any hour', danger: "If someone's life is in danger, call 112.",
  },
  es: {
    title: 'El cuidado de mamá,', accent: 'hoy', sub: (d: string) => `${d} · en directo, actualizado 08:50 · datos de ejemplo`,
    change: 'Pedir un cambio', message: 'Escribir al equipo', call: 'Videollamada',
    changeLabel: '¿Qué te gustaría cambiar?', changePh: 'Por ejemplo: ¿podría empezar la visita del viernes a las 10:00?', changeSend: 'Enviar al equipo', changeSent: 'Enviado. La enfermera responsable o la oficina responderán en Mensajes o por teléfono.',
    with: 'Ana está ahora con mamá', withSub: 'Llegó a las 07:58 · se va sobre las 09:00 · su cuidadora habitual desde marzo', about: 'Sobre Ana',
    aboutBody: 'Ana M. · cuidadora habitual · habla inglés y español. [La foto y la experiencia vienen de su perfil de personal]',
    going: 'Cómo va el día', g: ['Ánimo', 'Desayuno', 'Pastillas de la mañana', 'Movilidad'], gv: ['Bien', 'Comió poco', 'Tomadas', 'Como siempre'],
    from: 'De Ana, 08:50', quote: 'Una buena mañana. Hizo sus ejercicios y nos sentamos en la terraza.',
    seven: 'Los últimos siete días', measure: 'Medida', days: ['Jue', 'Vie', 'Sáb', 'Dom', 'Lun', 'Mar', 'Hoy'],
    rows: ['Ánimo', 'Comidas', 'Pastillas'],
    shared: 'Mamá ha decidido compartir contigo su bienestar. Puede cambiarlo cuando quiera.',
    todo: '1 cosa que tienes que hacer', todoText: 'Firmar el consentimiento actualizado. Son dos minutos.', sign: 'Leer y firmar',
    signLater: 'La firma en línea se abre con la fase de documentos.',
    coming: 'Próximamente', invoices: 'Facturas', paid: 'Pagada con tarjeta', cardNote: 'Tarjeta terminada en 4417, cobro automático.',
    team: 'El equipo de mamá', urgent: '¿Nos necesitas con urgencia?', callOffice: 'Llama a la oficina, a cualquier hora', danger: 'Si la vida de alguien corre peligro, llama al 112.',
  },
};

const good = L('Good', 'Bien'), ok = L('OK', 'Regular'), low = L('Low', 'Bajo'), well = L('Well', 'Bien'), little = L('Little', 'Poco'), taken = L('Taken', 'Tomadas');
const WEEK: Bi[][] = [
  [good, good, ok, low, ok, good, good],
  [well, well, well, little, well, well, little],
  [taken, taken, taken, taken, taken, taken, taken],
];
const toneOf = (v: Bi): Tone => (v === low ? 'red' : v === ok || v === little ? 'due' : 'ok');

const COMING: Array<[Bi, Bi, Bi]> = [
  [L('Thu 08:00', 'Jue 08:00'), L('Morning visit', 'Visita de la mañana'), L('Ana M.', 'Ana M.')],
  [L('Fri 10:00', 'Vie 10:00'), L('Hospital appointment', 'Cita en el hospital'), L('Ana goes with her until 13:00', 'Ana la acompaña hasta las 13:00')],
  [L('Sat 08:00', 'Sáb 08:00'), L('Morning visit', 'Visita de la mañana'), L('Carmen P. covering for Ana', 'Carmen P. sustituye a Ana')],
];
const TEAM: Array<[Bi, Bi]> = [
  [L('Ana M. · regular carer', 'Ana M. · cuidadora habitual'), L('Speaks English and Spanish', 'Habla inglés y español')],
  [L('Carmen P. · cover carer', 'Carmen P. · cuidadora de refuerzo'), L('Speaks Spanish and some English', 'Habla español y algo de inglés')],
  [L('Lead Nurse 1 · in charge of her care', 'Lead Nurse 1 · responsable de su cuidado'), L('Next care plan review in 4 months', 'Próxima revisión del plan en 4 meses')],
];

const Family: React.FC<{ user: User; onLogout: () => void }> = ({ user, onLogout }) => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [note, setNote] = useState<string | null>(null);
  const [about, setAbout] = useState(false);
  const [asking, setAsking] = useState(false);
  const [change, setChange] = useState('');
  const sendChange = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.requests.create({ kind: 'family-change', from: user.name, fromRole: 'family', text: change.trim() });
    setChange(''); setAsking(false); setNote(c.changeSent);
  };

  return (
    <Standalone warm onLogout={onLogout}>
      <FamilyTabs active={0} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[30px] font-extrabold leading-9 tracking-[-0.02em] sm:text-[36px] sm:leading-[42px]">{c.title} <span className="font-display font-normal italic text-red">{c.accent}</span></h1>
          <p className="mt-1 text-lg text-ink-soft">{c.sub(dateLabel(lang))}</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" aria-expanded={asking} onClick={() => { setAsking(!asking); setNote(null); }} className={btnSecondary}>{c.change}</button>
          <Link to="/family/call" className={btnSecondary}>{c.call}</Link>
          <Link to="/family/messages" className={btnPrimary}>{c.message}</Link>
        </div>
      </div>
      {asking && (
        <form onSubmit={sendChange} className={`${card} flex flex-col gap-3`}>
          <label className="block"><span className="mb-1 block font-semibold">{c.changeLabel}</span>
            <textarea required rows={3} value={change} onChange={(e) => setChange(e.target.value)} placeholder={c.changePh} className="w-full rounded-xl border border-[#C9CDD2] px-3 py-2.5 outline-none focus:border-red-dark" />
          </label>
          <button type="submit" className={`${btnPrimary} self-start`}>{c.changeSend}</button>
        </form>
      )}
      {note && <p role="status" className="rounded-xl bg-white p-3 text-ink-soft">{note}</p>}

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="flex min-w-0 flex-col gap-5">
          <section className={`${card} flex flex-wrap items-center gap-4`}>
            <div aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-full bg-red-soft text-xl font-bold text-red-deep">AM</div>
            <div className="min-w-[200px] flex-1">
              <h2 className="text-[22px] font-bold">{c.with}</h2>
              <p className="text-ink-soft">{c.withSub}</p>
              {about && <p className="mt-2 text-sm text-ink-soft">{c.aboutBody}</p>}
            </div>
            <button type="button" aria-expanded={about} onClick={() => setAbout(!about)} className={btnSecondary}>{c.about}</button>
          </section>

          <section className={card}>
            <h2 className="text-[22px] font-bold">{c.going}</h2>
            <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {c.g.map((k, i) => (
                <div key={k} className="rounded-xl bg-warm p-3">
                  <dt className="text-sm text-ink-soft">{k}</dt>
                  <dd className="text-lg font-bold">{c.gv[i]}</dd>
                </div>
              ))}
            </dl>
            <figure className="mt-4 rounded-xl border-l-4 border-red bg-warm p-4">
              <figcaption className="text-sm font-semibold text-ink-soft">{c.from}</figcaption>
              <blockquote className="mt-1 text-lg">“{c.quote}”</blockquote>
            </figure>
          </section>

          <section className={card}>
            <h2 className="text-[22px] font-bold">{c.seven}</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead>
                  <tr className="text-ink-soft"><th scope="col" className="px-1 py-2 font-semibold">{c.measure}</th>{c.days.map((d) => <th key={d} scope="col" className="px-1 py-2 font-semibold">{d}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {WEEK.map((r, ri) => (
                    <tr key={c.rows[ri]}>
                      <th scope="row" className="px-1 py-2.5 text-[15px] font-semibold">{c.rows[ri]}</th>
                      {r.map((v, i) => <td key={i} className="px-1 py-2.5"><Chip tone={toneOf(v)}>{tx(v, lang)}</Chip></td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm text-ink-mute">{c.shared}</p>
          </section>
        </div>

        <div className="flex min-w-0 flex-col gap-5">
          <section className="rounded-2xl border border-[#EBD3A0] bg-status-due-soft p-5">
            <h2 className="font-bold text-status-due">{c.todo}</h2>
            <p className="mt-1 text-lg">{c.todoText}</p>
            <button type="button" onClick={() => setNote(c.signLater)} className={`${btnPrimary} mt-3`}>{c.sign}</button>
          </section>

          <section className={card}>
            <h2 className="text-xl font-bold">{c.coming}</h2>
            <ul className="mt-2 divide-y divide-line">
              {COMING.map(([when, what, who]) => (
                <li key={when.en} className="flex gap-3 py-3">
                  <span className="w-[84px] shrink-0 font-bold tabular-nums">{tx(when, lang)}</span>
                  <span><span className="font-semibold">{tx(what, lang)}</span><br /><span className="text-ink-soft">{tx(who, lang)}</span></span>
                </li>
              ))}
            </ul>
          </section>

          <section className={card}>
            <h2 className="text-xl font-bold">{c.invoices}</h2>
            <ul className="mt-2 divide-y divide-line">
              {[L('Last week · €146.30', 'La semana pasada · 146,30 €'), L('Week before · €146.30', 'La anterior · 146,30 €')].map((x) => (
                <li key={x.en} className="flex items-center justify-between gap-3 py-3"><span className="tabular-nums">{tx(x, lang)}</span><Chip tone="ok">{c.paid}</Chip></li>
              ))}
            </ul>
            <p className="mt-2 text-sm text-ink-mute">{c.cardNote}</p>
          </section>

          <section className={card}>
            <h2 className="text-xl font-bold">{c.team}</h2>
            <ul className="mt-2 divide-y divide-line">
              {TEAM.map(([who, what]) => <li key={who.en} className="py-3"><div className="font-semibold">{tx(who, lang)}</div><div className="text-ink-soft">{tx(what, lang)}</div></li>)}
            </ul>
          </section>

          <section className="rounded-2xl bg-char p-5 text-white">
            <h2 className="text-xl font-bold">{c.urgent}</h2>
            <a href={BRAND.phone1Href} className={`${btnPrimary} mt-3 min-h-[52px] w-full`}>{c.callOffice} · {BRAND.phone1}</a>
            <p className="mt-3 text-sm text-[#C9CDD2]">{c.danger}</p>
          </section>
        </div>
      </div>
    </Standalone>
  );
};

export default Family;
