import React, { useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { Chip, PageHead, SampleNote, SectionHead, Stat, Tone, btnPrimary, btnSecondary, card, dateLabel, L, tx, Bi } from '../../components/app/ui';

/**
 * Angels Remote: daily welfare calls. Built from docs/design/app/RemoteCalls.dc.html.
 * Sample call list from the canvas. Welfare calls are "coming soon" and are not sold as live:
 * no call is placed, nothing is handed to ICE and nothing is saved from this screen. Recording
 * an answer here only shows how the screen behaves.
 */

const copy = {
  en: {
    title: 'Welfare calls,', accent: 'today', sample: 'sample data', soon: 'Welfare calls are coming soon. This is the screen the remote team will use.',
    s: ['Still to call', 'Called, all well', 'No answer, retrying', 'Handed to ICE', 'Out today'],
    h: ['Next window 11:00', 'Families can see these', 'Try 3 due 10:45', 'ICE is dealing with it', 'No call needed'],
    list: 'Call list', open: 'Open',
    member: 'Member W-0007 · Mojácar', memberSub: 'Lives alone · daily check-in · ICE member, no pendant · key holder on file',
    steps: 'No-answer steps', tries: [['Try 1', '10:15 · no answer'], ['Try 2', '10:30 · no answer'], ['Try 3', 'Due 10:45']],
    auto: 'After try 3 the handover happens by itself. ICE then rings the member, the contacts and the key holder.',
    when: 'When they answer', mood: 'Mood', moods: ['Good', 'OK', 'Low'], check: 'Eaten, slept, tablets taken', checks: ['All yes', 'Some', 'No'],
    save: 'All well, save', concern: 'Concern for a nurse',
    saved: 'Recorded on this screen only. On the live app the family sees "all well" at once.',
    raised: 'On the live app a lead nurse is told at once. Nothing was sent from this sample screen.',
    last: 'Last 3 days: all well. Mentioned on Monday that her knee was sore.',
  },
  es: {
    title: 'Llamadas de bienestar,', accent: 'hoy', sample: 'datos de ejemplo', soon: 'Las llamadas de bienestar llegarán pronto. Esta es la pantalla que usará el equipo remoto.',
    s: ['Por llamar', 'Llamadas, todo bien', 'Sin respuesta, reintentando', 'Pasadas a ICE', 'Fuera hoy'],
    h: ['Próxima franja 11:00', 'Las familias pueden verlas', 'Intento 3 a las 10:45', 'ICE se está ocupando', 'No hace falta llamar'],
    list: 'Lista de llamadas', open: 'Abrir',
    member: 'Socia W-0007 · Mojácar', memberSub: 'Vive sola · llamada diaria · socia de ICE, sin colgante · persona con llave registrada',
    steps: 'Pasos si no contesta', tries: [['Intento 1', '10:15 · sin respuesta'], ['Intento 2', '10:30 · sin respuesta'], ['Intento 3', 'A las 10:45']],
    auto: 'Tras el intento 3 el traspaso se hace solo. ICE llama entonces a la socia, a los contactos y a la persona con llave.',
    when: 'Cuando contesta', mood: 'Ánimo', moods: ['Bien', 'Regular', 'Bajo'], check: 'Ha comido, ha dormido, ha tomado las pastillas', checks: ['Todo sí', 'Algo', 'No'],
    save: 'Todo bien, guardar', concern: 'Aviso para una enfermera',
    saved: 'Registrado solo en esta pantalla. En la aplicación real la familia ve «todo bien» al momento.',
    raised: 'En la aplicación real se avisa a una enfermera al momento. Desde esta pantalla de ejemplo no se ha enviado nada.',
    last: 'Últimos 3 días: todo bien. El lunes comentó que le dolía la rodilla.',
  },
};

const STATS = ['4', '8', '1', '1', '2'];
const icePendant = L('ICE with pendant', 'ICE con colgante'), iceNo = L('ICE, no pendant', 'ICE, sin colgante');
const CALLS: Array<{ window: string; who: string; note: Bi; ice: Bi; state: Bi; tone: Tone }> = [
  { window: '09:30 – 10:00', who: 'W-0004 · Albox', note: L('No answer after 3 tries. Handed to ICE at 10:20.', 'Sin respuesta tras 3 intentos. Pasada a ICE a las 10:20.'), ice: icePendant, state: L('With ICE', 'Con ICE'), tone: 'red' },
  { window: '10:00 – 10:30', who: 'W-0007 · Mojácar', note: L('No answer at 10:15 and 10:30. Try 3 at 10:45.', 'Sin respuesta a las 10:15 y 10:30. Intento 3 a las 10:45.'), ice: iceNo, state: L('Call again', 'Volver a llamar'), tone: 'due' },
  { window: '11:00 – 11:30', who: 'W-0011 · Vera', note: L('Daily check-in · also has hourly care on Tuesdays', 'Llamada diaria · también tiene cuidado por horas los martes'), ice: icePendant, state: L('To call', 'Por llamar'), tone: 'grey' },
  { window: '11:00 – 11:30', who: 'W-0012 · Torrevieja', note: L('Companion call, 20 minutes, by video', 'Llamada de compañía, 20 minutos, por vídeo'), ice: iceNo, state: L('To call', 'Por llamar'), tone: 'grey' },
  { window: '09:00 – 09:30', who: 'W-0002 · Arboleas', note: L('Called 09:12 · all well · 7 minutes', 'Llamada 09:12 · todo bien · 7 minutos'), ice: icePendant, state: L('Done', 'Hecha'), tone: 'ok' },
  { window: '10:30 – 11:00', who: 'W-0009 · Cartagena', note: L('Out today, told us yesterday. Back tomorrow.', 'Fuera hoy, avisó ayer. Vuelve mañana.'), ice: icePendant, state: L('Out today', 'Fuera hoy'), tone: 'info' },
];

const pill = (on: boolean) => `min-h-[44px] flex-1 rounded-[14px] border px-2 text-[15px] font-semibold ${on ? 'border-char bg-char text-white' : 'border-[#C9CDD2] bg-white text-ink'}`;

const RemoteCalls: React.FC = () => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [mood, setMood] = useState<number | null>(null);
  const [check, setCheck] = useState<number | null>(null);
  const [result, setResult] = useState<string | null>(null);

  return (
    <>
      <PageHead title={c.title} accent={c.accent} sub={`${dateLabel(lang)} · ${c.sample}`} />
      <p className="rounded-2xl border border-[#BCD3EE] bg-status-info-soft px-4 py-3 font-semibold text-status-info">{c.soon}</p>

      <section className="flex flex-wrap gap-4">
        {c.s.map((label, i) => <Stat key={label} label={label} value={STATS[i]} hint={c.h[i]} warn={i === 3} />)}
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <section className={card}>
          <SectionHead title={c.list} />
          <ul className="mt-2 divide-y divide-line">
            {CALLS.map((x) => (
              <li key={x.who} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5">
                <span className="w-[112px] shrink-0 font-semibold tabular-nums">{x.window}</span>
                <div className="min-w-[200px] flex-1">
                  <div className="font-semibold">{x.who}</div>
                  <div className="text-sm text-ink-soft">{tx(x.note, lang)}</div>
                  <div className="text-sm text-ink-mute">{tx(x.ice, lang)}</div>
                </div>
                <Chip tone={x.tone}>{tx(x.state, lang)}</Chip>
              </li>
            ))}
          </ul>
        </section>

        <section className={card}>
          <h2 className="text-[20px] font-bold">{c.member}</h2>
          <p className="text-sm text-ink-soft">{c.memberSub}</p>

          <h3 className="mt-4 font-bold">{c.steps}</h3>
          <ol className="mt-1 divide-y divide-line">
            {c.tries.map(([t, s], i) => (
              <li key={t} className="flex items-center justify-between gap-3 py-2.5"><span className="font-semibold">{t}</span><Chip tone={i === 2 ? 'due' : 'grey'}>{s}</Chip></li>
            ))}
          </ol>
          <p className="mt-2 text-sm text-ink-mute">{c.auto}</p>

          <h3 className="mt-4 font-bold">{c.when}</h3>
          <div className="mt-2 text-sm font-semibold">{c.mood}</div>
          <div className="mt-1 flex gap-2" role="group" aria-label={c.mood}>{c.moods.map((m, i) => <button key={m} type="button" aria-pressed={mood === i} onClick={() => setMood(i)} className={pill(mood === i)}>{m}</button>)}</div>
          <div className="mt-3 text-sm font-semibold">{c.check}</div>
          <div className="mt-1 flex gap-2" role="group" aria-label={c.check}>{c.checks.map((m, i) => <button key={m} type="button" aria-pressed={check === i} onClick={() => setCheck(i)} className={pill(check === i)}>{m}</button>)}</div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" disabled={mood === null || check === null} onClick={() => setResult(c.saved)} className={`${btnPrimary} flex-1 disabled:cursor-not-allowed disabled:border-[#C9CDD2] disabled:bg-[#C9CDD2]`}>{c.save}</button>
            <button type="button" onClick={() => setResult(c.raised)} className={`${btnSecondary} flex-1`}>{c.concern}</button>
          </div>
          {result && <p role="status" className="mt-2 text-sm text-ink-soft">{result}</p>}
          <p className="mt-3 rounded-xl bg-page p-3 text-sm text-ink-soft">{c.last}</p>
        </section>
      </div>

      <SampleNote lang={lang} />
    </>
  );
};

export default RemoteCalls;
