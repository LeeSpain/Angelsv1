import React, { useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import Standalone from '../../components/app/Standalone';
import { BRAND } from '../../components/public/PublicShell';
import { Chip, Tone, btnPrimary, btnSecondary, card, dateLabel, L, tx, Bi } from '../../components/app/ui';

/**
 * Home tablet, live-in carer. Built from docs/design/app/LiveInTablet.dc.html.
 * Sample day from the canvas. The PIN lock, recording and handover sign-off arrive with the
 * care records phase; the break button here only shows how it behaves and saves nothing.
 */

const copy = {
  en: {
    who: 'Client CL0537 · Sofía V. on duty since 08:02 · sample data', lock: 'Lock screen', locked: 'Screen locked. On the live tablet your PIN opens it again.', unlock: 'Unlock',
    title: 'Today,', accent: 'step by step', record: 'Record now',
    tiles: [['Medication', 'Lunchtime tablets due 13:00'], ['Food and drink', 'Last: breakfast, ate well'], ['Personal care', 'Wash, toilet, skin check'], ['Mood and sleep', 'Three quick taps'], ['Night call', 'Log each time you are woken'], ['Fall or incident', 'Tells your lead nurse at once']],
    later: 'Recording opens with the care records phase.',
    startBreak: 'Start my break', endBreak: 'End my break', breaks: 'Breaks today: none yet', onBreak: 'On your break. Not saved from this sample screen.',
    call: 'Call the office, answered at any hour', todayRec: "Today's record", recSub: '6 of 11 parts recorded. Nothing overdue.',
    notes: 'Shift notes', handover: 'Handover', handoverSub: 'Next carer arrives Thursday 14:00. You write the handover, and she signs that she has read it.',
  },
  es: {
    who: 'Cliente CL0537 · Sofía V. de turno desde las 08:02 · datos de ejemplo', lock: 'Bloquear pantalla', locked: 'Pantalla bloqueada. En la tableta real se abre de nuevo con tu PIN.', unlock: 'Desbloquear',
    title: 'Hoy,', accent: 'paso a paso', record: 'Registrar ahora',
    tiles: [['Medicación', 'Pastillas del mediodía a las 13:00'], ['Comida y bebida', 'Último: desayuno, comió bien'], ['Cuidado personal', 'Aseo, baño, revisión de la piel'], ['Ánimo y sueño', 'Tres toques rápidos'], ['Aviso nocturno', 'Anota cada vez que te despiertan'], ['Caída o incidente', 'Avisa a tu enfermera al momento']],
    later: 'El registro se abre con la fase de registros de cuidados.',
    startBreak: 'Empezar mi descanso', endBreak: 'Terminar mi descanso', breaks: 'Descansos hoy: ninguno aún', onBreak: 'En tu descanso. No se guarda desde esta pantalla de ejemplo.',
    call: 'Llamar a la oficina, atienden a cualquier hora', todayRec: 'Registro de hoy', recSub: '6 de 11 partes registradas. Nada con retraso.',
    notes: 'Notas del turno', handover: 'Relevo', handoverSub: 'La siguiente cuidadora llega el jueves a las 14:00. Tú escribes el relevo y ella firma que lo ha leído.',
  },
};

const STEPS: Array<{ time: string; what: Bi; state: Bi; tone: Tone }> = [
  { time: '08:00', what: L('Morning tablets', 'Pastillas de la mañana'), state: L('Given 08:10', 'Dadas 08:10'), tone: 'ok' },
  { time: '09:00', what: L('Breakfast and wash', 'Desayuno y aseo'), state: L('Done', 'Hecho'), tone: 'ok' },
  { time: '11:00', what: L('Exercises from the physio', 'Ejercicios del fisio'), state: L('Done', 'Hecho'), tone: 'ok' },
  { time: '13:00', what: L('Lunchtime tablets', 'Pastillas del mediodía'), state: L('Due in 40 minutes', 'En 40 minutos'), tone: 'due' },
  { time: '14:00', what: L('Your break, 2 hours', 'Tu descanso, 2 horas'), state: L('Tap "Start my break"', 'Pulsa «Empezar mi descanso»'), tone: 'info' },
  { time: '16:30', what: L('Video call with her daughter', 'Videollamada con su hija'), state: L('The tablet will ring', 'La tableta sonará'), tone: 'grey' },
  { time: '21:00', what: L('Night tablets', 'Pastillas de la noche'), state: L('Later', 'Después'), tone: 'grey' },
];

const NOTES: Array<[Bi, Bi]> = [
  [L('Sofía V. · 11:55', 'Sofía V. · 11:55'), L('Did all her exercises. In good spirits.', 'Hizo todos sus ejercicios. De buen ánimo.')],
  [L('Sofía V. · 09:40', 'Sofía V. · 09:40'), L('Ate all her breakfast, two cups of tea.', 'Se tomó todo el desayuno, dos tazas de té.')],
  [L('Night log · 03:10', 'Registro nocturno · 03:10'), L('Woken once, helped to the toilet, back asleep by 03:30.', 'Se despertó una vez, la ayudé a ir al baño, dormida de nuevo a las 03:30.')],
];

const LiveInTablet: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [locked, setLocked] = useState(false);
  const [onBreak, setOnBreak] = useState(false);
  const [showLater, setShowLater] = useState(false);

  if (locked) {
    return (
      <Standalone width="tablet" bare>
        <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 text-center">
          <img src="/brand/angels-logo-stacked.svg" alt="Angels Nursing Care" className="h-28 w-auto" />
          <p className="max-w-md text-lg text-ink-soft">{c.locked}</p>
          <button type="button" onClick={() => setLocked(false)} className={btnPrimary}>{c.unlock}</button>
        </div>
      </Standalone>
    );
  }

  return (
    <Standalone width="tablet" onLogout={onLogout} right={<button type="button" onClick={() => setLocked(true)} className={btnSecondary}>{c.lock}</button>}>
      <div>
        <h1 className="text-[32px] font-extrabold leading-10 tracking-[-0.02em]">{c.title} <span className="font-display font-normal italic text-red-deep">{c.accent}</span></h1>
        <p className="mt-1 text-ink-soft">{dateLabel(lang)} · {c.who}</p>
      </div>

      <div className="grid gap-5 md:grid-cols-[1.2fr_1fr]">
        <section className={card}>
          <ol className="divide-y divide-line">
            {STEPS.map((s) => (
              <li key={s.time} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3.5">
                <span className="w-[56px] shrink-0 text-lg font-bold tabular-nums">{s.time}</span>
                <span className="min-w-[140px] flex-1 text-[17px] font-semibold">{tx(s.what, lang)}</span>
                <Chip tone={s.tone}>{tx(s.state, lang)}</Chip>
              </li>
            ))}
          </ol>
        </section>

        <div className="flex min-w-0 flex-col gap-5">
          <section className={card}>
            <h2 className="text-xl font-bold">{c.record}</h2>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {c.tiles.map(([t, s], i) => (
                <button key={t} type="button" onClick={() => setShowLater(true)}
                  className={`flex min-h-[84px] flex-col items-start justify-center rounded-2xl border px-4 py-3 text-left ${i === 5 ? 'border-red-tint bg-red-soft text-red-deep' : 'border-line bg-page'}`}>
                  <span className="text-[17px] font-bold">{t}</span>
                  <span className="text-sm opacity-80">{s}</span>
                </button>
              ))}
            </div>
            {showLater && <p role="status" className="mt-3 text-sm text-ink-mute">{c.later}</p>}
            <button type="button" aria-pressed={onBreak} onClick={() => setOnBreak(!onBreak)} className={`${onBreak ? btnPrimary : btnSecondary} mt-4 w-full min-h-[52px]`}>{onBreak ? c.endBreak : c.startBreak}</button>
            <p className="mt-2 text-sm text-ink-mute">{onBreak ? c.onBreak : c.breaks}</p>
          </section>

          <a href={BRAND.phone1Href} className={`${btnPrimary} min-h-[56px] text-center text-[17px]`}>{c.call}</a>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <section className={card}>
          <h2 className="text-lg font-bold">{c.todayRec}</h2>
          <p className="mt-1 text-ink-soft">{c.recSub}</p>
        </section>
        <section className={card}>
          <h2 className="text-lg font-bold">{c.notes}</h2>
          <ul className="mt-2 divide-y divide-line">
            {NOTES.map(([who, text]) => (
              <li key={who.en} className="py-2.5"><div className="text-sm font-semibold text-ink-soft">{tx(who, lang)}</div><div>{tx(text, lang)}</div></li>
            ))}
          </ul>
        </section>
        <section className={card}>
          <h2 className="text-lg font-bold">{c.handover}</h2>
          <p className="mt-1 text-ink-soft">{c.handoverSub}</p>
        </section>
      </div>
    </Standalone>
  );
};

export default LiveInTablet;
