import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { Btn, Chip, PageHead, SampleNote, SectionHead, Tone, btnSecondary, card, L, tx, Bi } from '../../components/app/ui';

/**
 * A client record, stepped through from the all-regions view (Nicki, and Lee).
 * Built from docs/design/app/NickiStepThrough.dc.html. Sample client from the canvas.
 * The "logged with your name" banner describes the audit log that arrives with the database;
 * until then nothing real is opened, so nothing is logged.
 */

const copy = {
  en: {
    crumb: ['All regions', 'Almería', 'Lead Nurse 1', 'Clients', 'Client CL0590'], crumbLabel: 'You are here',
    title: 'Client CL0590,', accent: 'Arboleas', sub: 'Hourly care, 7 hours a week · Lead Nurse 1 · sample data', nothing: 'Nothing open',
    message: 'Message lead nurse', record: 'Open client list',
    banner: "You are viewing a record in Lead Nurse 1's region. Each record you open is logged with your name and the time.",
    tabs: ['Overview', 'Care plan', 'Visits', 'Medication', 'Family', 'Care team', 'Messages', 'Documents', 'Invoices'], tabsLabel: 'Parts of the record',
    later: 'This part of the record is built with the care records phase.',
    client: 'The client', about: '[About me: life story, routines, likes and dislikes]',
    facts: ['Care plan reviewed', 'Medication today', 'Visits, last 7 days', 'Incidents, last 3 months'],
    factVals: ['2 months ago', '3 of 3 recorded', '7 of 7 on time', 'None'],
    team: 'Care team', family: 'Family and contacts', activity: 'Recent activity',
    seeWhat: (n: string) => `See what ${n} sees`, openConv: 'Open conversation', sees: (n: string) => `What ${n} sees`,
  },
  es: {
    crumb: ['Todas las zonas', 'Almería', 'Lead Nurse 1', 'Clientes', 'Cliente CL0590'], crumbLabel: 'Estás aquí',
    title: 'Cliente CL0590,', accent: 'Arboleas', sub: 'Cuidado por horas, 7 horas a la semana · Lead Nurse 1 · datos de ejemplo', nothing: 'Nada abierto',
    message: 'Escribir a la enfermera', record: 'Abrir lista de clientes',
    banner: 'Estás viendo una ficha de la zona de Lead Nurse 1. Cada ficha que abres queda registrada con tu nombre y la hora.',
    tabs: ['Resumen', 'Plan de cuidados', 'Visitas', 'Medicación', 'Familia', 'Equipo', 'Mensajes', 'Documentos', 'Facturas'], tabsLabel: 'Partes de la ficha',
    later: 'Esta parte de la ficha se construye con la fase de registros de cuidados.',
    client: 'El cliente', about: '[Sobre mí: historia de vida, rutinas, gustos]',
    facts: ['Plan de cuidados revisado', 'Medicación de hoy', 'Visitas, últimos 7 días', 'Incidentes, últimos 3 meses'],
    factVals: ['hace 2 meses', '3 de 3 registradas', '7 de 7 puntuales', 'Ninguno'],
    team: 'Equipo de cuidados', family: 'Familia y contactos', activity: 'Actividad reciente',
    seeWhat: (n: string) => `Ver lo que ve ${n}`, openConv: 'Abrir conversación', sees: (n: string) => `Lo que ve ${n}`,
  },
};

const TEAM: Array<{ init: string; who: Bi; note: Bi; tone?: Tone }> = [
  { init: 'AM', who: L('Ana M. · regular carer', 'Ana M. · cuidadora habitual'), note: L('Clocked in 07:58 today · documents complete', 'Fichó a las 07:58 hoy · documentos completos') },
  { init: 'CP', who: L('Carmen P. · cover carer', 'Carmen P. · cuidadora de refuerzo'), note: L('Certificate expires in 9 days', 'Un certificado caduca en 9 días'), tone: 'due' },
  { init: 'L1', who: L('Lead Nurse 1', 'Lead Nurse 1'), note: L('Signed the care plan · next review in 4 months', 'Firmó el plan de cuidados · próxima revisión en 4 meses') },
];

const FAMILY: Array<{ name: string; who: Bi; note: Bi; sees: Bi[] }> = [
  { name: 'Sarah', who: L('Sarah · daughter, lead contact', 'Sarah · hija, contacto principal'), note: L('Sees wellbeing and billing · last message 08:31 today', 'Ve bienestar y facturación · último mensaje hoy 08:31'),
    sees: [L('Who is with her and when', 'Quién está con ella y cuándo'), L('Mood, eating, tablets, moving about', 'Ánimo, comidas, pastillas, movilidad'), L("The carers' notes, as written", 'Las notas de las cuidadoras, tal cual'), L('Invoices and payments', 'Facturas y pagos')] },
  { name: 'Mark', who: L('Mark · son, pays the invoices', 'Mark · hijo, paga las facturas'), note: L('Sees billing only · card on file, automatic', 'Solo ve facturación · tarjeta guardada, automático'),
    sees: [L('Invoices and payments', 'Facturas y pagos'), L('Nothing about health or visits', 'Nada sobre salud ni visitas')] },
];

const ACTIVITY: Array<[Bi, Bi]> = [
  [L('Today 08:58', 'Hoy 08:58'), L('Visit completed by Ana M. Note added, medication recorded.', 'Visita completada por Ana M. Nota añadida, medicación registrada.')],
  [L('Today 08:31', 'Hoy 08:31'), L('Extra visit booked for Friday 10:00 to 13:00 after a family request.', 'Visita extra reservada para el viernes de 10:00 a 13:00 a petición de la familia.')],
  [L('Monday', 'Lunes'), L('Week 46 invoice approved by Tracy and paid by card.', 'Factura de la semana 46 aprobada por Tracy y pagada con tarjeta.')],
  [L('Last week', 'La semana pasada'), L('Family consent updated: Mark changed to billing only.', 'Consentimiento familiar actualizado: Mark pasa a solo facturación.')],
];

const ClientRecord: React.FC = () => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [tab, setTab] = useState(0);
  const [seeing, setSeeing] = useState<string | null>(null);

  return (
    <>
      <nav aria-label={c.crumbLabel} className="flex flex-wrap items-center gap-1.5 text-sm text-ink-soft">
        {c.crumb.map((x, i) => (
          <React.Fragment key={x}>
            {i > 0 && <span aria-hidden="true">›</span>}
            <span className={i === c.crumb.length - 1 ? 'font-semibold text-ink' : ''}>{x}</span>
          </React.Fragment>
        ))}
      </nav>

      <PageHead title={c.title} accent={c.accent} sub={c.sub}>
        <Btn to="/messages">{c.message}</Btn>
        <Btn to="/clients" primary>{c.record}</Btn>
      </PageHead>

      <p className="flex items-start gap-2.5 rounded-2xl border border-[#BCD3EE] bg-status-info-soft px-4 py-3 text-[15px] text-status-info">
        <Eye className="mt-0.5 h-[18px] w-[18px] shrink-0" aria-hidden="true" /> {c.banner}
      </p>

      <div className="flex gap-1 overflow-x-auto border-b border-line" role="tablist" aria-label={c.tabsLabel}>
        {c.tabs.map((t, i) => (
          <button key={t} type="button" role="tab" aria-selected={tab === i} onClick={() => setTab(i)}
            className={`min-h-[44px] whitespace-nowrap border-b-[3px] px-3.5 text-[15px] ${tab === i ? 'border-red font-bold text-ink' : 'border-transparent font-medium text-ink-soft hover:text-ink'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab !== 0 ? (
        <section className={card}><p className="text-ink-soft">{c.later}</p></section>
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-2">
            <section className={card}>
              <SectionHead title={c.client} right={<Chip tone="ok">{c.nothing}</Chip>} />
              <p className="mt-2 text-ink-soft">{c.about}</p>
              <dl className="mt-3 divide-y divide-line">
                {c.facts.map((f, i) => (
                  <div key={f} className="flex items-center justify-between gap-3 py-3">
                    <dt>{f}</dt><dd className="font-bold">{c.factVals[i]}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className={card}>
              <SectionHead title={c.team} />
              <ul className="mt-2 divide-y divide-line">
                {TEAM.map((m) => (
                  <li key={m.init} className="flex items-center gap-3 py-3">
                    <div aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-page text-sm font-bold text-ink-soft">{m.init}</div>
                    <div className="flex-1">
                      <div className="font-semibold">{tx(m.who, lang)}</div>
                      <div className={`text-sm ${m.tone === 'due' ? 'font-semibold text-status-due' : 'text-ink-soft'}`}>{tx(m.note, lang)}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <section className={card}>
              <SectionHead title={c.family} />
              <ul className="mt-2 divide-y divide-line">
                {FAMILY.map((f) => (
                  <li key={f.name} className="py-3">
                    <div className="font-semibold">{tx(f.who, lang)}</div>
                    <div className="text-sm text-ink-soft">{tx(f.note, lang)}</div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Link to="/messages" className={`${btnSecondary} min-h-[40px] text-sm`}>{c.openConv}</Link>
                      <button type="button" aria-expanded={seeing === f.name} onClick={() => setSeeing(seeing === f.name ? null : f.name)} className={`${btnSecondary} min-h-[40px] text-sm`}>{c.seeWhat(f.name)}</button>
                    </div>
                    {seeing === f.name && (
                      <div className="mt-3 rounded-xl bg-warm p-3">
                        <div className="text-sm font-bold">{c.sees(f.name)}</div>
                        <ul className="mt-1 list-disc pl-5 text-sm text-ink-soft">{f.sees.map((s) => <li key={s.en}>{tx(s, lang)}</li>)}</ul>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>

            <section className={card}>
              <SectionHead title={c.activity} />
              <ol className="mt-2 divide-y divide-line">
                {ACTIVITY.map(([when, what]) => (
                  <li key={when.en} className="flex gap-3 py-3">
                    <span className="w-[104px] shrink-0 text-sm font-semibold text-ink-soft">{tx(when, lang)}</span>
                    <span>{tx(what, lang)}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </>
      )}

      <SampleNote lang={lang} />
    </>
  );
};

export default ClientRecord;
