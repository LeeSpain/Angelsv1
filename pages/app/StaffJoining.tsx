import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { Btn, Chip, PageHead, SampleNote, SectionHead, Stat, Tone, btnSecondary, card, L, tx, Bi } from '../../components/app/ui';

/**
 * Staff joining: Tracy's board. Built from docs/design/app/StaffJoining.dc.html.
 * Sample joiners from the canvas. Invites, document checks, the lawyer step and signing arrive
 * with the database and the signing service; until then actions open the team screen.
 */

const copy = {
  en: {
    title: 'Staff joining,', accent: 'in progress', sub: '6 people joining across 3 regions · sample data',
    team: 'Open team', recruiting: 'Open recruiting',
    s: ['Waiting for the joiner', 'Waiting for you', 'With the lawyer', 'Waiting for a company signature', 'Starting within 7 days, not cleared'],
    h: ['Reminded automatically', '1 invite, 1 ID check', '2 days, 1 comment', 'Lee, Nicki or Tracy can sign', 'Cannot go on the rota yet'],
    where: 'Where each joiner is',
    stages: ['1. Offer accepted', '2. Details and documents', '3. Contract', '4. Signatures', '5. Registered and cleared'],
    checklistOf: 'Isabel T. · joining checklist', checklistSub: 'Live-in carer · Murcia · chosen by Lead Nurse 2 · starts 26 November',
    cannot: 'Isabel cannot be put on the rota until every step is done.',
    contract: 'Contract: live-in carer', contractSub: 'From template "Live-in carer 2026", with one change to the rest-period clause',
    signs: 'Who signs, in order',
    signNote: 'The signed copy goes to Isabel and onto her staff record. The lawyer sees only the contracts sent to them.',
  },
  es: {
    title: 'Incorporaciones,', accent: 'en curso', sub: '6 personas incorporándose en 3 zonas · datos de ejemplo',
    team: 'Abrir equipo', recruiting: 'Abrir selección',
    s: ['A la espera de la persona', 'A la espera de ti', 'Con el abogado', 'A la espera de firma de la empresa', 'Empiezan en 7 días, sin autorizar'],
    h: ['Con recordatorio automático', '1 invitación, 1 comprobación de identidad', '2 días, 1 comentario', 'Puede firmar Lee, Nicki o Tracy', 'Aún no pueden entrar en el cuadrante'],
    where: 'En qué punto está cada persona',
    stages: ['1. Oferta aceptada', '2. Datos y documentos', '3. Contrato', '4. Firmas', '5. Alta y autorización'],
    checklistOf: 'Isabel T. · lista de incorporación', checklistSub: 'Cuidadora interna · Murcia · elegida por Lead Nurse 2 · empieza el 26 de noviembre',
    cannot: 'Isabel no puede entrar en el cuadrante hasta completar todos los pasos.',
    contract: 'Contrato: cuidadora interna', contractSub: 'De la plantilla «Cuidadora interna 2026», con un cambio en la cláusula de descansos',
    signs: 'Quién firma, por orden',
    signNote: 'La copia firmada llega a Isabel y a su ficha de personal. El abogado solo ve los contratos que se le envían.',
  },
};

const STATS = ['2', '2', '1', '1', '2'];

const JOINERS: Array<{ stage: number; name: string; role: Bi; note: Bi; tone: Tone; flag?: Bi }> = [
  { stage: 0, name: 'Elena R.', role: L('Carer · Alicante · starts 1 Dec', 'Cuidadora · Alicante · empieza el 1 dic'), note: L('Chosen by Lead Nurse 3. Invite not sent.', 'Elegida por Lead Nurse 3. Invitación sin enviar.'), tone: 'due', flag: L('Send invite', 'Enviar invitación') },
  { stage: 1, name: 'Marta S.', role: L('Carer · Almería · starts 24 Nov', 'Cuidadora · Almería · empieza el 24 nov'), note: L('4 of 7 documents in. Reminded yesterday.', '4 de 7 documentos recibidos. Recordatorio ayer.'), tone: 'grey' },
  { stage: 1, name: 'Paul D.', role: L('Nurse · Murcia · starts 1 Dec', 'Enfermero · Murcia · empieza el 1 dic'), note: L('ID and registration number waiting for your check.', 'Identidad y número de colegiado a la espera de tu comprobación.'), tone: 'due', flag: L('Check documents', 'Comprobar documentos') },
  { stage: 2, name: 'Isabel T.', role: L('Live-in carer · Murcia · starts 26 Nov', 'Cuidadora interna · Murcia · empieza el 26 nov'), note: L('With the lawyer since Monday. 1 comment.', 'Con el abogado desde el lunes. 1 comentario.'), tone: 'info', flag: L('See below', 'Ver abajo') },
  { stage: 3, name: 'Rosa L.', role: L('Carer · Almería · starts 23 Nov', 'Cuidadora · Almería · empieza el 23 nov'), note: L('Signed by Rosa. Needs a company signature.', 'Firmado por Rosa. Falta la firma de la empresa.'), tone: 'red', flag: L('Sign for Angels', 'Firmar por Angels') },
  { stage: 4, name: 'Julia N.', role: L('Carer · Alicante · starts 20 Nov', 'Cuidadora · Alicante · empieza el 20 nov'), note: L('Social security registration confirmed by the gestor. Can go on the rota.', 'Alta en la Seguridad Social confirmada por el gestor. Puede entrar en el cuadrante.'), tone: 'ok', flag: L('Cleared', 'Autorizada') },
];

const CHECKLIST: Array<[Bi, Bi, Tone]> = [
  [L('Personal and bank details', 'Datos personales y bancarios'), L('Done', 'Hecho'), 'ok'],
  [L('ID and right to work, checked by Tracy', 'Identidad y permiso de trabajo, comprobados por Tracy'), L('Done', 'Hecho'), 'ok'],
  [L('Certificates and training', 'Certificados y formación'), L('Done', 'Hecho'), 'ok'],
  [L('Policy pack and data protection, signed online', 'Políticas y protección de datos, firmadas en línea'), L('Signed', 'Firmado'), 'ok'],
  [L('Employment contract', 'Contrato de trabajo'), L('With lawyer', 'Con el abogado'), 'info'],
  [L('Social security registration by the gestor', 'Alta en la Seguridad Social por el gestor'), L('After contract', 'Tras el contrato'), 'grey'],
  [L('App login, uniform and first shift', 'Acceso a la aplicación, uniforme y primer turno'), L('After registration', 'Tras el alta'), 'grey'],
];

const HISTORY: Array<[Bi, Bi]> = [
  [L('Mon 10:12', 'Lun 10:12'), L('Tracy drafted the contract from the template.', 'Tracy redactó el contrato a partir de la plantilla.')],
  [L('Mon 10:15', 'Lun 10:15'), L('Sent to the lawyer, because it differs from the approved template.', 'Enviado al abogado, porque difiere de la plantilla aprobada.')],
  [L('Tue 16:40', 'Mar 16:40'), L('Lawyer: "Clause 6, rest periods. Please use the standard live-in wording, then I will approve."', 'Abogado: «Cláusula 6, descansos. Usad la redacción estándar de interna y lo apruebo».')],
];

const SIGNERS: Array<[Bi, string | Bi, Bi, Tone]> = [
  [L('Step 1 · approves', 'Paso 1 · aprueba'), L('Lawyer', 'Abogado'), L('Reviewing', 'En revisión'), 'info'],
  [L('Step 2 · signs', 'Paso 2 · firma'), 'Isabel T.', L('On her phone, code by SMS', 'En su móvil, con código por SMS'), 'grey'],
  [L('Step 3 · signs', 'Paso 3 · firma'), L('Lee, Nicki or Tracy', 'Lee, Nicki o Tracy'), L('One signs for Angels, in the app', 'Uno firma por Angels, en la aplicación'), 'grey'],
  [L('Step 4 · receives', 'Paso 4 · recibe'), L('Gestor', 'Gestor'), L('Registers before day one', 'Da el alta antes del primer día'), 'grey'],
];

const StaffJoining: React.FC = () => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];

  return (
    <>
      <PageHead title={c.title} accent={c.accent} sub={c.sub}>
        <Btn to="/applications">{c.recruiting}</Btn>
        <Btn to="/hr-personnel" primary>{c.team}</Btn>
      </PageHead>

      <section className="flex flex-wrap gap-4">
        {c.s.map((label, i) => <Stat key={label} label={label} value={STATS[i]} hint={c.h[i]} warn={i === 4} />)}
      </section>

      <section>
        <SectionHead title={c.where} />
        <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {c.stages.map((stage, i) => (
            <div key={stage} className="rounded-2xl bg-[#EEF0F2] p-3">
              <h3 className="px-1 pb-2 text-[15px] font-bold">{stage}</h3>
              <ul className="flex flex-col gap-3">
                {JOINERS.filter((j) => j.stage === i).map((j) => (
                  <li key={j.name} className="rounded-xl border border-line bg-white p-3.5 shadow-soft">
                    <div className="font-bold">{j.name}</div>
                    <div className="text-sm text-ink-soft">{tx(j.role, lang)}</div>
                    <p className="mt-2 text-sm">{tx(j.note, lang)}</p>
                    {j.flag && <div className="mt-2"><Chip tone={j.tone}>{tx(j.flag, lang)}</Chip></div>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className={card}>
          <SectionHead title={c.checklistOf} />
          <p className="text-sm text-ink-soft">{c.checklistSub}</p>
          <ul className="mt-2 divide-y divide-line">
            {CHECKLIST.map(([label, state, tone]) => (
              <li key={label.en} className="flex items-center justify-between gap-3 py-3">
                <span>{tx(label, lang)}</span><Chip tone={tone}>{tx(state, lang)}</Chip>
              </li>
            ))}
          </ul>
          <p className="mt-3 rounded-xl bg-status-due-soft p-3 text-sm font-semibold text-status-due">{c.cannot}</p>
        </section>

        <div className="flex min-w-0 flex-col gap-5">
          <section className={card}>
            <SectionHead title={c.contract} />
            <p className="text-sm text-ink-soft">{c.contractSub}</p>
            <ol className="mt-2 divide-y divide-line">
              {HISTORY.map(([when, what]) => (
                <li key={when.en} className="flex gap-3 py-3">
                  <span className="w-[84px] shrink-0 text-sm font-semibold tabular-nums text-ink-soft">{tx(when, lang)}</span>
                  <span>{tx(what, lang)}</span>
                </li>
              ))}
            </ol>
            <Link to="/documents" className={`${btnSecondary} mt-2 min-h-[40px] text-sm`}>{lang === 'es' ? 'Abrir documentos' : 'Open documents'}</Link>
          </section>

          <section className={card}>
            <SectionHead title={c.signs} />
            <ol className="mt-2 divide-y divide-line">
              {SIGNERS.map(([step, who, how, tone]) => (
                <li key={step.en} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <div className="text-sm text-ink-soft">{tx(step, lang)}</div>
                    <div className="font-semibold">{tx(who, lang)}</div>
                  </div>
                  <Chip tone={tone}>{tx(how, lang)}</Chip>
                </li>
              ))}
            </ol>
            <p className="mt-2 text-sm text-ink-mute">{c.signNote}</p>
          </section>
        </div>
      </div>

      <SampleNote lang={lang} />
    </>
  );
};

export default StaffJoining;
