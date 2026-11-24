import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { api } from '../../services/api';
import { User } from '../../types';
import Standalone from '../../components/app/Standalone';
import Thread from '../../components/app/Thread';
import { BRAND } from '../../components/public/PublicShell';
import { Chip, btnPrimary, btnSecondary, card } from '../../components/app/ui';

/**
 * Member: "My care plan" in plain words, and messages with Angels.
 * The plan shown is the sample from the canvas; a member's real plan arrives with the care
 * records phase. Agreeing to the plan and messages are real: the team sees both.
 */

const copy = {
  en: {
    back: 'Back to my care', pTitle: 'My care plan,', pAccent: 'in plain words', pSub: 'What your carers do, and when. Sample plan.',
    updated: 'Updated this week', change: 'What changed', changeText: 'Your nurse added help with the Friday hospital visits: Ana goes with you and brings you home.',
    visits: 'Each visit', visitList: ['Help to wash and dress', 'Breakfast and a drink', 'Your morning tablets', 'A short walk, if you feel like it'],
    tablets: 'My tablets', tabletRows: [['Morning', 'With breakfast, from the blister pack'], ['Lunchtime', 'On the days a carer is with you'], ['Night', 'Before bed']],
    tabletNote: '[The names of your tablets come from your care record]',
    who: 'Who looks after my plan', whoText: 'Lead Nurse 1 writes it with you and reviews it with you. Next review in 4 months.',
    agree: 'I agree with my care plan', agreed: 'Thank you. Your nurse has been told that you agree.', notSure: 'I want to talk about it',
    talk: 'Your nurse has been asked to ring you about your care plan.',
    mTitle: 'Messages,', mAccent: 'with Angels', mSub: 'Write to your lead nurse and the office.', call: 'Ring the office',
  },
  es: {
    back: 'Volver a mi cuidado', pTitle: 'Mi plan de cuidados,', pAccent: 'en palabras sencillas', pSub: 'Qué hacen tus cuidadoras y cuándo. Plan de ejemplo.',
    updated: 'Actualizado esta semana', change: 'Qué ha cambiado', changeText: 'Tu enfermera ha añadido ayuda con las visitas al hospital de los viernes: Ana te acompaña y te trae a casa.',
    visits: 'En cada visita', visitList: ['Ayuda para asearte y vestirte', 'Desayuno y bebida', 'Tus pastillas de la mañana', 'Un paseo corto, si te apetece'],
    tablets: 'Mis pastillas', tabletRows: [['Mañana', 'Con el desayuno, del blíster'], ['Mediodía', 'Los días que hay una cuidadora contigo'], ['Noche', 'Antes de acostarte']],
    tabletNote: '[Los nombres de tus pastillas vienen de tu ficha de cuidados]',
    who: 'Quién lleva mi plan', whoText: 'Lead Nurse 1 lo escribe contigo y lo revisa contigo. Próxima revisión en 4 meses.',
    agree: 'Estoy de acuerdo con mi plan', agreed: 'Gracias. Tu enfermera ya sabe que estás de acuerdo.', notSure: 'Quiero hablarlo',
    talk: 'Se ha pedido a tu enfermera que te llame para hablar de tu plan de cuidados.',
    mTitle: 'Mensajes,', mAccent: 'con Angels', mSub: 'Escribe a tu enfermera responsable y a la oficina.', call: 'Llamar a la oficina',
  },
};

const head = 'text-[32px] font-extrabold leading-10 tracking-[-0.02em] sm:text-[38px] sm:leading-[46px]';

export const MemberPlan: React.FC<{ user: User; onLogout: () => void }> = ({ user, onLogout }) => {
  const { language } = useLanguage();
  const c = copy[language === 'es' ? 'es' : 'en'];
  const [done, setDone] = useState<string | null>(null);
  const tell = async (kind: string, text: string, msg: string) => { await api.requests.create({ kind, from: user.name, fromRole: 'member', text }); setDone(msg); };

  return (
    <Standalone warm onLogout={onLogout}>
      <div className="flex flex-col gap-5 text-[18px] leading-7">
        <Link to="/dashboard" className={`${btnSecondary} self-start`}>← {c.back}</Link>
        <div><h1 className={head}>{c.pTitle} <span className="font-display font-normal italic text-red">{c.pAccent}</span></h1><p className="mt-1 text-ink-soft">{c.pSub}</p></div>

        <section className="rounded-2xl border border-[#EBD3A0] bg-status-due-soft p-5">
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-[20px] font-bold text-status-due">{c.change}</h2><Chip tone="due">{c.updated}</Chip></div>
          <p className="mt-1">{c.changeText}</p>
        </section>

        <div className="grid gap-5 lg:grid-cols-2">
          <section className={card}>
            <h2 className="text-[22px] font-bold">{c.visits}</h2>
            <ul className="mt-2 divide-y divide-line">{c.visitList.map((x) => <li key={x} className="py-3">{x}</li>)}</ul>
          </section>
          <section className={card}>
            <h2 className="text-[22px] font-bold">{c.tablets}</h2>
            <ul className="mt-2 divide-y divide-line">{c.tabletRows.map(([t, d]) => <li key={t} className="flex gap-4 py-3"><span className="w-[110px] shrink-0 font-bold">{t}</span><span>{d}</span></li>)}</ul>
            <p className="mt-2 text-[15px] text-ink-mute">{c.tabletNote}</p>
          </section>
        </div>

        <section className={card}>
          <h2 className="text-[22px] font-bold">{c.who}</h2>
          <p className="mt-1 text-ink-soft">{c.whoText}</p>
          {done ? <p role="status" className="mt-3 rounded-xl bg-status-ok-soft p-3 font-semibold text-status-ok">{done}</p> : (
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={() => tell('plan-agreed', 'care plan', c.agreed)} className={`${btnPrimary} min-h-[56px] flex-1 basis-[220px] text-[18px]`}>{c.agree}</button>
              <button type="button" onClick={() => tell('plan-talk', 'care plan', c.talk)} className={`${btnSecondary} min-h-[56px] flex-1 basis-[220px] text-[18px]`}>{c.notSure}</button>
            </div>
          )}
        </section>
      </div>
    </Standalone>
  );
};

export const MemberMessages: React.FC<{ user: User; onLogout: () => void }> = ({ user, onLogout }) => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  return (
    <Standalone warm onLogout={onLogout}>
      <div className="flex flex-col gap-5 text-[18px] leading-7">
        <Link to="/dashboard" className={`${btnSecondary} self-start`}>← {c.back}</Link>
        <div><h1 className={head}>{c.mTitle} <span className="font-display font-normal italic text-red">{c.mAccent}</span></h1><p className="mt-1 text-ink-soft">{c.mSub}</p></div>
        <div className="max-w-[820px]"><Thread threadId={`member:${user.email}`} me={user.name} side="them" title={user.name} lang={lang} showNote /></div>
        <a href={BRAND.phone1Href} className={`${btnSecondary} self-start`}>{c.call} · {BRAND.phone1}</a>
      </div>
    </Standalone>
  );
};
