import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import Standalone from '../../components/app/Standalone';
import { api } from '../../services/api';
import { User } from '../../types';
import { BRAND } from '../../components/public/PublicShell';
import { Chip, btnPrimary, btnSecondary, card, dateLabel, L, tx, Bi } from '../../components/app/ui';

/**
 * Member dashboard: phone and laptop. Built from docs/design/app/Member.dc.html,
 * MemberPhone.dc.html and MemberIce.dc.html (the ICE card, in both states).
 * Sample data from the canvas. "[first name]" stays a placeholder until members have logins.
 * Nothing chosen here is saved, and the ICE card does not join anyone to anything.
 */

const copy = {
  en: {
    hello: 'Hello,', name: '[first name]', sample: 'sample data', bigger: 'Bigger text', normal: 'Normal text',
    help: 'I need help now', helpSub: 'This rings the Angels office, answered at any hour. If your life is in danger, call 112.',
    callFamily: 'Call my family', message: 'Message Angels', tablet: 'Home tablet view',
    out: 'I am out today', outSent: 'Thank you. The team has been told you are out today.', changeLabel: 'Which visit, and what would you like?', changeSend: 'Send to my nurse', changeSent: 'Sent. Your nurse or the office will ring you.',
    next: 'YOUR NEXT VISIT', nextWhen: 'Tomorrow, 08:00', nextWho: 'Ana, for one hour · wash and dress, breakfast, morning tablets',
    about: 'About Ana', changeVisit: 'Change a visit',
    week: 'My week', done: 'Done',
    plan: 'Your care plan was updated', planText: 'Your nurse added help with the Friday hospital visits. Please read it and say if you agree.', readPlan: 'Read my care plan',
    how: 'How was your care today?', howOpts: ['Good', 'All right', 'Not good'], howNote: 'Your answer goes to the nurse in charge, not to your carer.',
    thanks: 'Thank you. Your answer has gone to your nurse, not to your carer.',
    who: 'Who sees my information', whoSub: 'You decide, and you can change it at any time.', change: 'Change', levels: ['Everything', 'Wellbeing only', 'Billing only'],
    levelText: ['How I am, my tablets, visits and notes, and the invoices', 'How I am each day, without the details', 'The invoices only'],
    team: 'My team', photo: '[Photo]', more: [['About me', 'My routines and likes'], ['My documents', 'Contract and consents, all signed'], ['My invoices', 'Paid by Mark, by card']],
    iceBefore: 'Add ICE Alarm', iceUpgrade: 'Upgrade', iceText: 'Help at any hour from a team that answers day and night.',
    icePoints: ['Someone to speak to at any time', 'They step in if you miss your welfare call', 'A pendant with an SOS button, if you want one'],
    icePrice: 'From €24.99 a month, paid to ICE Alarm España', iceJoin: 'Join ICE Alarm',
    iceSmall: 'Your name, address and contacts are filled in for you, once you agree to share them. ICE Alarm España is a separate company with its own agreement.',
    iceAfter: 'ICE Alarm', iceActive: 'Member, active', icePendant: 'Pendant: none yet. Your daily welfare call is covered.', iceSpeak: 'Speak to ICE now',
    iceAnswer: 'Answered at any hour. If your life is in danger, call 112.', iceSee: 'Your family and your Angels team can see that you are an ICE member. They cannot see your ICE payments.',
    iceToggle: ['Show: before joining', 'Show: after joining'], iceSample: 'Sample card. Joining ICE from here opens with the welfare calls phase.',
  },
  es: {
    hello: 'Hola,', name: '[nombre]', sample: 'datos de ejemplo', bigger: 'Texto más grande', normal: 'Texto normal',
    help: 'Necesito ayuda ahora', helpSub: 'Esto llama a la oficina de Angels, atendida a cualquier hora. Si tu vida corre peligro, llama al 112.',
    callFamily: 'Llamar a mi familia', message: 'Escribir a Angels', tablet: 'Vista de la tableta del hogar',
    out: 'Hoy no estoy en casa', outSent: 'Gracias. El equipo ya sabe que hoy no estás en casa.', changeLabel: '¿Qué visita, y qué te gustaría?', changeSend: 'Enviar a mi enfermera', changeSent: 'Enviado. Tu enfermera o la oficina te llamarán.',
    next: 'TU PRÓXIMA VISITA', nextWhen: 'Mañana, 08:00', nextWho: 'Ana, una hora · aseo y vestido, desayuno, pastillas de la mañana',
    about: 'Sobre Ana', changeVisit: 'Cambiar una visita',
    week: 'Mi semana', done: 'Hecha',
    plan: 'Tu plan de cuidados se ha actualizado', planText: 'Tu enfermera ha añadido ayuda con las visitas al hospital de los viernes. Léelo y di si estás de acuerdo.', readPlan: 'Leer mi plan de cuidados',
    how: '¿Cómo ha sido tu cuidado hoy?', howOpts: ['Bien', 'Regular', 'Mal'], howNote: 'Tu respuesta llega a la enfermera responsable, no a tu cuidadora.',
    thanks: 'Gracias. Tu respuesta ha llegado a tu enfermera, no a tu cuidadora.',
    who: 'Quién ve mi información', whoSub: 'Tú decides, y puedes cambiarlo cuando quieras.', change: 'Cambiar', levels: ['Todo', 'Solo bienestar', 'Solo facturación'],
    levelText: ['Cómo estoy, mis pastillas, visitas y notas, y las facturas', 'Cómo estoy cada día, sin detalles', 'Solo las facturas'],
    team: 'Mi equipo', photo: '[Foto]', more: [['Sobre mí', 'Mis rutinas y gustos'], ['Mis documentos', 'Contrato y consentimientos, todo firmado'], ['Mis facturas', 'Las paga Mark, con tarjeta']],
    iceBefore: 'Añadir ICE Alarm', iceUpgrade: 'Mejora', iceText: 'Ayuda a cualquier hora de un equipo que responde día y noche.',
    icePoints: ['Alguien con quien hablar en cualquier momento', 'Intervienen si no contestas a tu llamada de bienestar', 'Un colgante con botón SOS, si lo quieres'],
    icePrice: 'Desde 24,99 € al mes, que se pagan a ICE Alarm España', iceJoin: 'Unirme a ICE Alarm',
    iceSmall: 'Tu nombre, dirección y contactos se rellenan por ti cuando aceptas compartirlos. ICE Alarm España es una empresa distinta con su propio contrato.',
    iceAfter: 'ICE Alarm', iceActive: 'Socio, activo', icePendant: 'Colgante: aún no. Tu llamada diaria de bienestar está cubierta.', iceSpeak: 'Hablar con ICE ahora',
    iceAnswer: 'Atienden a cualquier hora. Si tu vida corre peligro, llama al 112.', iceSee: 'Tu familia y tu equipo de Angels pueden ver que eres socio de ICE. No pueden ver tus pagos a ICE.',
    iceToggle: ['Ver: antes de unirse', 'Ver: después de unirse'], iceSample: 'Tarjeta de ejemplo. Unirse a ICE desde aquí se abre con la fase de llamadas de bienestar.',
  },
};

const WEEK: Array<[Bi, Bi, boolean]> = [
  [L('Today 08:00', 'Hoy 08:00'), L('Ana came for one hour', 'Ana vino una hora'), true],
  [L('Thu 08:00', 'Jue 08:00'), L('Ana, one hour', 'Ana, una hora'), false],
  [L('Fri 10:00', 'Vie 10:00'), L('Ana takes you to your hospital appointment, back by 13:00', 'Ana te acompaña a tu cita en el hospital, de vuelta a las 13:00'), false],
  [L('Sat 08:00', 'Sáb 08:00'), L('Carmen, covering for Ana', 'Carmen, que sustituye a Ana'), false],
];
const TEAM: Array<[Bi, Bi]> = [
  [L('Ana · my regular carer', 'Ana · mi cuidadora habitual'), L('Speaks English and Spanish', 'Habla inglés y español')],
  [L('Carmen · covers for Ana', 'Carmen · sustituye a Ana'), L('Speaks Spanish and some English', 'Habla español y algo de inglés')],
  [L('Lead Nurse 1 · in charge of my care', 'Lead Nurse 1 · responsable de mi cuidado'), L('Reviews my care plan with me', 'Revisa mi plan de cuidados conmigo')],
];
const RELATIVES: Array<[Bi, number]> = [[L('Sarah, my daughter', 'Sarah, mi hija'), 0], [L('Mark, my son', 'Mark, mi hijo'), 2]];

const Member: React.FC<{ user: User; onLogout: () => void }> = ({ user, onLogout }) => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [big, setBig] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [answer, setAnswer] = useState<number | null>(null);
  const [levels, setLevels] = useState(RELATIVES.map((r) => r[1]));
  const [editing, setEditing] = useState<number | null>(null);
  const [iceJoined, setIceJoined] = useState(false);
  const [changing, setChanging] = useState(false);
  const [changeText, setChangeText] = useState('');
  const ask = async (kind: string, text: string, msg: string) => { await api.requests.create({ kind, from: user.name, fromRole: 'member', text }); setNote(msg); };

  return (
    <Standalone warm onLogout={onLogout} right={<button type="button" aria-pressed={big} onClick={() => setBig(!big)} className={btnSecondary}>{big ? c.normal : c.bigger}</button>}>
      <div className={`flex flex-col gap-5 ${big ? 'text-[20px] leading-8' : 'text-[18px] leading-7'}`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[32px] font-extrabold leading-10 tracking-[-0.02em] sm:text-[38px] sm:leading-[46px]">{c.hello} <span className="font-display font-normal italic text-red">{c.name}</span></h1>
            <p className="mt-1 text-ink-soft">{dateLabel(lang)} · {c.sample}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/member/tablet" className={btnSecondary}>{c.tablet}</Link>
            <Link to="/member/tablet/call" className={btnSecondary}>{c.callFamily}</Link>
            <Link to="/member/messages" className={btnSecondary}>{c.message}</Link>
            <button type="button" onClick={() => ask('out-today', '', c.outSent)} className={btnSecondary}>{c.out}</button>
          </div>
        </div>
        {note && <p role="status" className="rounded-xl bg-white p-3 text-ink-soft">{note}</p>}

        <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <div className="flex min-w-0 flex-col gap-5">
            <section className="flex flex-wrap items-center gap-4 rounded-2xl bg-char p-5 text-white shadow-soft">
              <div aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-xl font-bold text-char">AM</div>
              <div className="min-w-[200px] flex-1">
                <div className="text-sm font-bold tracking-wide text-[#C9CDD2]">{c.next}</div>
                <div className="text-[28px] font-extrabold leading-9">{c.nextWhen}</div>
                <div className="text-[#E3E5E8]">{c.nextWho}</div>
              </div>
              <button type="button" aria-expanded={changing} onClick={() => setChanging(!changing)} className="inline-flex min-h-[48px] items-center rounded-[14px] border border-[#5B616B] px-4 font-semibold">{c.changeVisit}</button>
            </section>
            {changing && (
              <form onSubmit={(e) => { e.preventDefault(); ask('visit-change', changeText.trim(), c.changeSent); setChangeText(''); setChanging(false); }} className={`${card} flex flex-col gap-3`}>
                <label className="block"><span className="mb-1 block font-semibold">{c.changeLabel}</span>
                  <textarea required rows={2} value={changeText} onChange={(e) => setChangeText(e.target.value)} className="w-full rounded-xl border border-[#C9CDD2] px-3 py-2.5 outline-none focus:border-red-dark" />
                </label>
                <button type="submit" className={`${btnPrimary} self-start`}>{c.changeSend}</button>
              </form>
            )}

            <section className={card}>
              <h2 className="text-[22px] font-bold">{c.week}</h2>
              <ul className="mt-2 divide-y divide-line">
                {WEEK.map(([when, what, done]) => (
                  <li key={when.en} className="flex flex-wrap items-center gap-3 py-3">
                    <span className="w-[110px] shrink-0 font-bold tabular-nums">{tx(when, lang)}</span>
                    <span className="flex-1">{tx(what, lang)}</span>
                    {done && <Chip tone="ok">{c.done}</Chip>}
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-[#EBD3A0] bg-status-due-soft p-5">
              <h2 className="text-[20px] font-bold text-status-due">{c.plan}</h2>
              <p className="mt-1">{c.planText}</p>
              <Link to="/member/plan" className={`${btnPrimary} mt-3 min-h-[52px]`}>{c.readPlan}</Link>
            </section>

            <section className={card}>
              <h2 className="text-[22px] font-bold">{c.how}</h2>
              <div className="mt-3 flex flex-wrap gap-3" role="group" aria-label={c.how}>
                {c.howOpts.map((o, i) => (
                  <button key={o} type="button" aria-pressed={answer === i} onClick={() => { setAnswer(i); api.requests.create({ kind: 'care-feedback', from: user.name, fromRole: 'member', text: ['good', 'all right', 'not good'][i] }); }}
                    className={`min-h-[56px] flex-1 basis-[120px] rounded-[14px] border text-[18px] font-bold ${answer === i ? 'border-char bg-char text-white' : 'border-[#C9CDD2] bg-white'}`}>{o}</button>
                ))}
              </div>
              <p className="mt-2 text-[15px] text-ink-mute">{answer === null ? c.howNote : c.thanks}</p>
            </section>
          </div>

          <div className="flex min-w-0 flex-col gap-5">
            <a href={BRAND.phone1Href} className="flex min-h-[72px] flex-col items-center justify-center rounded-2xl bg-red-dark px-4 py-3 text-center text-white shadow-red hover:bg-red-deep">
              <span className="text-[22px] font-extrabold">{c.help}</span>
              <span className="text-[14px] leading-5">{c.helpSub}</span>
            </a>

            <section className={card}>
              <h2 className="text-[20px] font-bold">{c.who}</h2>
              <p className="text-[15px] text-ink-soft">{c.whoSub}</p>
              <ul className="mt-2 divide-y divide-line">
                {RELATIVES.map(([name], i) => (
                  <li key={name.en} className="py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div><div className="font-semibold">{tx(name, lang)}</div><div className="text-[15px] text-ink-soft">{c.levelText[levels[i]]}</div></div>
                      <button type="button" aria-expanded={editing === i} onClick={() => setEditing(editing === i ? null : i)} className={btnSecondary}>{c.change}</button>
                    </div>
                    {editing === i && (
                      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={tx(name, lang)}>
                        {c.levels.map((lv, k) => (
                          <button key={lv} type="button" aria-pressed={levels[i] === k} onClick={() => setLevels(levels.map((x, j) => (j === i ? k : x)))}
                            className={`min-h-[44px] rounded-full border px-4 text-[15px] font-semibold ${levels[i] === k ? 'border-char bg-char text-white' : 'border-[#C9CDD2] bg-white'}`}>{lv}</button>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>

            <section className={card}>
              <h2 className="text-[20px] font-bold">{c.team}</h2>
              <ul className="mt-2 divide-y divide-line">
                {TEAM.map(([who, what]) => <li key={who.en} className="flex items-center gap-3 py-3"><div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-page text-[11px] font-semibold text-ink-mute">{c.photo}</div><div><div className="font-semibold">{tx(who, lang)}</div><div className="text-[15px] text-ink-soft">{tx(what, lang)}</div></div></li>)}
              </ul>
            </section>

            <section className={card}>
              <ul className="divide-y divide-line">
                {c.more.map(([t, s]) => <li key={t} className="py-3"><div className="font-semibold">{t}</div><div className="text-[15px] text-ink-soft">{s}</div></li>)}
              </ul>
            </section>

            {/* ICE: drawn as a charcoal card with no ICE branding (MemberIce.dc.html) */}
            <section className="rounded-2xl bg-char p-5 text-white">
              {iceJoined ? (
                <>
                  <div className="flex items-center justify-between gap-3"><h2 className="text-[20px] font-bold">{c.iceAfter}</h2><Chip tone="ok">{c.iceActive}</Chip></div>
                  <p className="mt-2 text-[#E3E5E8]">{c.icePendant}</p>
                  <button type="button" onClick={() => setNote(c.iceSample)} className={`${btnPrimary} mt-3 min-h-[52px] w-full`}>{c.iceSpeak}</button>
                  <p className="mt-2 text-[14px] leading-5 text-[#C9CDD2]">{c.iceAnswer}</p>
                  <p className="mt-2 text-[14px] leading-5 text-[#C9CDD2]">{c.iceSee}</p>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-3"><h2 className="text-[20px] font-bold">{c.iceBefore}</h2><Chip>{c.iceUpgrade}</Chip></div>
                  <p className="mt-2 text-[#E3E5E8]">{c.iceText}</p>
                  <ul className="mt-2 list-disc pl-5 text-[16px] text-[#E3E5E8]">{c.icePoints.map((p) => <li key={p}>{p}</li>)}</ul>
                  <p className="mt-2 font-semibold">{c.icePrice}</p>
                  <button type="button" onClick={() => setNote(c.iceSample)} className={`${btnPrimary} mt-3 min-h-[52px] w-full`}>{c.iceJoin}</button>
                  <p className="mt-2 text-[14px] leading-5 text-[#C9CDD2]">{c.iceSmall}</p>
                </>
              )}
              <button type="button" onClick={() => setIceJoined(!iceJoined)} className="mt-2 min-h-[44px] text-[14px] font-semibold underline">{c.iceToggle[iceJoined ? 0 : 1]}</button>
            </section>
          </div>
        </div>
      </div>
    </Standalone>
  );
};

export default Member;
