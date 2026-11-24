import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { ViewAsBar } from '../../components/app/AppShell';
import { Chip, btnPrimary, btnSecondary, card } from '../../components/app/ui';

/**
 * Carer phone, during a visit: the five parts. Built from docs/design/app/CarerVisit.dc.html.
 * Sample visit from the canvas. Everything you tap is held on this screen only: nothing is
 * saved to a care record, and no lead nurse is alerted, until the database is connected.
 */

const copy = {
  en: {
    back: 'Today', client: 'Client CL0604 · Arboleas', clocked: 'Clocked in 09:02 · sample visit', done: (n: number) => `${n} of 5 done`,
    facts: 'Key facts: allergies, conditions, contacts', factsBody: '[Key facts come from the client record: allergies, conditions, GP, emergency contacts]',
    p1: '1. Tasks', left: (n: number) => `${n} left`, tasks: ['Wash and dress', 'Breakfast and a drink', 'Tidy the kitchen'],
    p2: '2. Medication', med: 'Morning tablets', medSub: 'From the blister pack, Wednesday morning', medOpts: ['Given', 'Refused', 'Not given'],
    reason: 'Reason (needed when not given or refused)',
    p3: '3. How is she today?', q: ['Mood', 'Eating and drinking', 'Moving about'],
    a: [['Good', 'OK', 'Low'], ['Well', 'A little', 'Nothing'], ['As usual', 'Slower', 'Much worse']],
    p4: '4. Visit note', notePh: 'Write what happened in this visit', speakLater: 'Speaking the note and adding a photo come with the phone app.',
    changed: 'Has something changed?', changedSub: 'A fall, new confusion, a sore, not eating. Your lead nurse is told straight away.', tell: 'Tell my lead nurse',
    told: 'On the live app this alerts your lead nurse at once. Nothing was sent from this sample screen.',
    p5: '5. Finish and clock out', leftList: (n: number) => `${n} ${n === 1 ? 'part' : 'parts'} left before you can finish`,
    finish: 'Finish and clock out', couldNot: 'I could not do something',
    finished: 'Visit finished', finishedSub: 'On the live app this stamps the time and place and sends the record to your lead nurse. Nothing was saved from this sample screen.', backToday: 'Back to today',
    stateDone: 'Done', stateTodo: 'To do',
  },
  es: {
    back: 'Hoy', client: 'Cliente CL0604 · Arboleas', clocked: 'Entrada fichada 09:02 · visita de ejemplo', done: (n: number) => `${n} de 5 hechas`,
    facts: 'Datos clave: alergias, enfermedades, contactos', factsBody: '[Los datos clave vienen de la ficha del cliente: alergias, enfermedades, médico, contactos de urgencia]',
    p1: '1. Tareas', left: (n: number) => `faltan ${n}`, tasks: ['Aseo y vestido', 'Desayuno y bebida', 'Recoger la cocina'],
    p2: '2. Medicación', med: 'Pastillas de la mañana', medSub: 'Del blíster, miércoles por la mañana', medOpts: ['Dada', 'Rechazada', 'No dada'],
    reason: 'Motivo (necesario si no se ha dado o la ha rechazado)',
    p3: '3. ¿Cómo está hoy?', q: ['Ánimo', 'Comida y bebida', 'Movilidad'],
    a: [['Bien', 'Regular', 'Bajo'], ['Bien', 'Poco', 'Nada'], ['Como siempre', 'Más lenta', 'Mucho peor']],
    p4: '4. Nota de la visita', notePh: 'Escribe lo ocurrido en esta visita', speakLater: 'Dictar la nota y añadir una foto llegan con la aplicación del móvil.',
    changed: '¿Ha cambiado algo?', changedSub: 'Una caída, confusión nueva, una herida, no come. Tu enfermera responsable lo sabe al momento.', tell: 'Avisar a mi enfermera',
    told: 'En la aplicación real esto avisa a tu enfermera al momento. Desde esta pantalla de ejemplo no se ha enviado nada.',
    p5: '5. Terminar y fichar salida', leftList: (n: number) => `${n === 1 ? 'Falta 1 parte' : `Faltan ${n} partes`} para poder terminar`,
    finish: 'Terminar y fichar salida', couldNot: 'No he podido hacer algo',
    finished: 'Visita terminada', finishedSub: 'En la aplicación real esto registra la hora y el lugar y envía el registro a tu enfermera. Desde esta pantalla de ejemplo no se ha guardado nada.', backToday: 'Volver a hoy',
    stateDone: 'Hecho', stateTodo: 'Pendiente',
  },
};

const pill = (on: boolean) => `min-h-[48px] flex-1 rounded-[14px] border px-2 text-[15px] font-semibold ${on ? 'border-char bg-char text-white' : 'border-[#C9CDD2] bg-white text-ink'}`;

const CarerVisit: React.FC = () => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [tasks, setTasks] = useState([true, true, false]);
  const [med, setMed] = useState<number | null>(0);
  const [reason, setReason] = useState('');
  const [how, setHow] = useState<Array<number | null>>([0, 1, 0]);
  const [note, setNote] = useState('');
  const [showFacts, setShowFacts] = useState(false);
  const [told, setTold] = useState(false);
  const [finished, setFinished] = useState(false);

  const d1 = tasks.every(Boolean);
  const d2 = med !== null && (med === 0 || reason.trim().length > 0);
  const d3 = how.every((x) => x !== null);
  const d4 = note.trim().length > 0;
  const doneCount = [d1, d2, d3, d4].filter(Boolean).length + (finished ? 1 : 0);
  const left = 4 - [d1, d2, d3, d4].filter(Boolean).length;
  const state = (ok: boolean) => <Chip tone={ok ? 'ok' : 'due'}>{ok ? c.stateDone : c.stateTodo}</Chip>;

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-page font-sans text-ink">
      <ViewAsBar />
      <header className="bg-char px-4 py-3 text-white">
        <Link to="/dashboard" className="inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold"><ArrowLeft className="h-4 w-4" />{c.back}</Link>
        <h1 className="text-[22px] font-bold leading-7">{c.client}</h1>
        <div className="flex items-center justify-between gap-3 text-sm text-[#C9CDD2]">
          <span>{c.clocked}</span><span className="font-bold text-white">{c.done(doneCount)}</span>
        </div>
      </header>

      {finished ? (
        <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-status-ok-soft text-status-ok"><Check className="h-8 w-8" /></div>
          <h2 className="text-2xl font-bold">{c.finished}</h2>
          <p className="text-ink-soft">{c.finishedSub}</p>
          <button type="button" onClick={() => navigate('/dashboard')} className={btnPrimary}>{c.backToday}</button>
        </main>
      ) : (
        <main className="flex flex-1 flex-col gap-4 p-4">
          <button type="button" aria-expanded={showFacts} onClick={() => setShowFacts(!showFacts)} className={`${btnSecondary} justify-start`}>{c.facts}</button>
          {showFacts && <p className="rounded-xl bg-white p-3 text-sm text-ink-soft">{c.factsBody}</p>}

          <section className={card}>
            <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-bold">{c.p1}</h2>{d1 ? state(true) : <Chip tone="due">{c.left(tasks.filter((t) => !t).length)}</Chip>}</div>
            <ul className="mt-2 flex flex-col gap-2">
              {c.tasks.map((t, i) => (
                <li key={t}>
                  <label className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border border-line px-3">
                    <input type="checkbox" checked={tasks[i]} onChange={() => setTasks(tasks.map((x, j) => (j === i ? !x : x)))} className="h-5 w-5 accent-[#C93B2C]" />
                    <span className={tasks[i] ? 'text-ink-soft line-through' : 'font-semibold'}>{t}</span>
                  </label>
                </li>
              ))}
            </ul>
          </section>

          <section className={card}>
            <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-bold">{c.p2}</h2>{state(d2)}</div>
            <div className="mt-2 font-semibold">{c.med}</div>
            <div className="text-sm text-ink-soft">{c.medSub}</div>
            <div className="mt-3 flex gap-2" role="group" aria-label={c.med}>
              {c.medOpts.map((o, i) => <button key={o} type="button" aria-pressed={med === i} onClick={() => setMed(i)} className={pill(med === i)}>{o}</button>)}
            </div>
            {med !== null && med > 0 && (
              <label className="mt-3 block">
                <span className="text-sm font-semibold">{c.reason}</span>
                <input value={reason} onChange={(e) => setReason(e.target.value)} className="mt-1 min-h-[48px] w-full rounded-xl border border-[#C9CDD2] px-3 outline-none focus:border-red-dark" />
              </label>
            )}
          </section>

          <section className={card}>
            <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-bold">{c.p3}</h2>{state(d3)}</div>
            {c.q.map((q, qi) => (
              <div key={q} className="mt-3">
                <div className="text-sm font-semibold">{q}</div>
                <div className="mt-1 flex gap-2" role="group" aria-label={q}>
                  {c.a[qi].map((o, i) => <button key={o} type="button" aria-pressed={how[qi] === i} onClick={() => setHow(how.map((x, j) => (j === qi ? i : x)))} className={pill(how[qi] === i)}>{o}</button>)}
                </div>
              </div>
            ))}
          </section>

          <section className={card}>
            <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-bold">{c.p4}</h2>{state(d4)}</div>
            <label className="mt-2 block">
              <span className="sr-only">{c.p4}</span>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder={c.notePh} className="w-full rounded-xl border border-[#C9CDD2] px-3 py-2.5 outline-none focus:border-red-dark" />
            </label>
            <p className="mt-1 text-sm text-ink-mute">{c.speakLater}</p>
          </section>

          <section className="rounded-2xl border border-red-tint bg-red-soft p-4">
            <h2 className="font-bold text-red-deep">{c.changed}</h2>
            <p className="mt-1 text-[15px] text-red-deep">{c.changedSub}</p>
            <button type="button" onClick={() => setTold(true)} className={`${btnPrimary} mt-3`}>{c.tell}</button>
            {told && <p role="status" className="mt-2 text-sm font-semibold text-red-deep">{c.told}</p>}
          </section>

          <section className={card}>
            <h2 className="text-lg font-bold">{c.p5}</h2>
            {left > 0 && <p className="mt-1 text-[15px] text-status-due">{c.leftList(left)}</p>}
            <button type="button" disabled={left > 0} onClick={() => setFinished(true)} className={`${btnPrimary} mt-3 w-full disabled:cursor-not-allowed disabled:border-[#C9CDD2] disabled:bg-[#C9CDD2]`}>{c.finish}</button>
            <Link to="/staff-portal" className={`${btnSecondary} mt-2 w-full`}>{c.couldNot}</Link>
          </section>
        </main>
      )}
    </div>
  );
};

export default CarerVisit;
