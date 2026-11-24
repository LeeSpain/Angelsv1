import React, { useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { Chip, PageHead, SectionHead, btnSecondary, card, L, tx, Bi } from '../../components/app/ui';

/**
 * Admin: emails and notifications. Built from docs/design/app/AdminEmails.dc.html.
 * Sample list from the canvas (the staff-joining messages). No email, SMS or app alert is sent
 * from Angels yet: there is no Resend account. The switches show how the screen behaves and are
 * held on this screen only. The Dutch wording is not written yet, so it shows a placeholder.
 */

const copy = {
  en: {
    title: 'Emails and notifications,', accent: 'every template', sub: 'Each message the app sends, with its switches · sample list',
    notLive: 'Nothing is sent yet. Email and SMS switch on when the Resend account and the database are connected.',
    readOnly: 'You can read every template. Only the owner changes the switches.',
    pause: 'Pause all optional messages', resume: 'Resume optional messages', paused: 'Optional messages paused on this screen',
    groups: ['All', 'Enquiries', 'Clients and families', 'Staff joining', 'Staff day to day', 'Money', 'Alerts'], onlyJoining: 'Only the staff-joining templates are drawn so far.',
    cols: ['Message', 'Goes to', 'Email', 'SMS', 'App alert'], on: 'On', off: 'Off', always: 'Always on', notUsed: 'Not used', noApp: 'No app yet',
    alwaysNote: '"Always on" messages are legal or safety messages and cannot be switched off. Every change here is logged with your name.',
    preview: 'Contract ready to sign', from: 'From: Angels Nursing Care', subject: 'Subject:',
    brackets: 'Words in square brackets are filled in automatically for each person.', choose: 'Language of the template',
  },
  es: {
    title: 'Correos y avisos,', accent: 'todas las plantillas', sub: 'Cada mensaje que envía la aplicación, con sus interruptores · lista de ejemplo',
    notLive: 'Aún no se envía nada. El correo y los SMS se activan cuando se conecten la cuenta de Resend y la base de datos.',
    readOnly: 'Puedes leer todas las plantillas. Solo el propietario cambia los interruptores.',
    pause: 'Pausar todos los mensajes opcionales', resume: 'Reanudar los mensajes opcionales', paused: 'Mensajes opcionales en pausa en esta pantalla',
    groups: ['Todos', 'Consultas', 'Clientes y familias', 'Incorporaciones', 'Día a día del personal', 'Finanzas', 'Alertas'], onlyJoining: 'De momento solo están dibujadas las plantillas de incorporación.',
    cols: ['Mensaje', 'Para', 'Correo', 'SMS', 'Aviso en la app'], on: 'Sí', off: 'No', always: 'Siempre', notUsed: 'No se usa', noApp: 'Aún sin app',
    alwaysNote: 'Los mensajes «Siempre» son legales o de seguridad y no se pueden desactivar. Cada cambio queda registrado con tu nombre.',
    preview: 'Contrato listo para firmar', from: 'De: Angels Nursing Care', subject: 'Asunto:',
    brackets: 'Las palabras entre corchetes se rellenan automáticamente para cada persona.', choose: 'Idioma de la plantilla',
  },
};

type Sw = 'on' | 'off' | 'always' | 'unused' | 'noapp';
const TEMPLATES: Array<{ name: Bi; when: Bi; to: Bi; email: Sw; sms: Sw; app: Sw }> = [
  { name: L('Invite to join', 'Invitación a incorporarse'), when: L('When Tracy sends the invite', 'Cuando Tracy envía la invitación'), to: L('Joiner', 'Persona que se incorpora'), email: 'on', sms: 'on', app: 'noapp' },
  { name: L('Documents still needed', 'Documentos pendientes'), when: L('Every 2 days until complete', 'Cada 2 días hasta completar'), to: L('Joiner', 'Persona que se incorpora'), email: 'on', sms: 'off', app: 'noapp' },
  { name: L('Contract ready to sign', 'Contrato listo para firmar'), when: L('When the contract is approved', 'Cuando se aprueba el contrato'), to: L('Joiner', 'Persona que se incorpora'), email: 'on', sms: 'on', app: 'noapp' },
  { name: L('Company signature needed', 'Falta la firma de la empresa'), when: L('When the joiner has signed', 'Cuando la persona ha firmado'), to: L('Lee, Nicki, Tracy', 'Lee, Nicki, Tracy'), email: 'off', sms: 'off', app: 'on' },
  { name: L('Your signed contract', 'Tu contrato firmado'), when: L('When the company has signed', 'Cuando la empresa ha firmado'), to: L('Joiner, gestor', 'Persona que se incorpora, gestor'), email: 'always', sms: 'unused', app: 'unused' },
  { name: L('Welcome and app login', 'Bienvenida y acceso a la app'), when: L('When cleared to start', 'Cuando está autorizada para empezar'), to: L('Joiner', 'Persona que se incorpora'), email: 'on', sms: 'on', app: 'noapp' },
  { name: L('New joiner cleared', 'Nueva incorporación autorizada'), when: L('When every step is done', 'Cuando se completan todos los pasos'), to: L('Lead nurse', 'Enfermera responsable'), email: 'off', sms: 'unused', app: 'on' },
];

const EMAIL = {
  en: { subject: 'Your contract is ready to sign', h: 'Your contract is ready,', name: '[first name]', p1: 'Your contract as [job title] in [region] is ready for you to read and sign. It takes a few minutes on your phone.', p2: 'Your start date is [start date]. You will get your signed copy by email as soon as we have signed too.', cta: 'Read and sign', q: 'Questions? Reply to this email or call [office phone].' },
  es: { subject: 'Tu contrato está listo para firmar', h: 'Tu contrato está listo,', name: '[nombre]', p1: 'Tu contrato como [puesto] en [zona] está listo para que lo leas y lo firmes. Son unos minutos desde el móvil.', p2: 'Tu fecha de inicio es el [fecha de inicio]. Recibirás tu copia firmada por correo en cuanto firmemos nosotros.', cta: 'Leer y firmar', q: '¿Dudas? Responde a este correo o llama al [teléfono de la oficina].' },
};

const AdminEmails: React.FC<{ readOnly?: boolean }> = ({ readOnly }) => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [state, setState] = useState(TEMPLATES.map((t) => ({ email: t.email, sms: t.sms, app: t.app })));
  const [paused, setPaused] = useState(false);
  const [group, setGroup] = useState(3);
  const [tpl, setTpl] = useState<'en' | 'es' | 'nl'>(lang);

  const cell = (row: number, key: 'email' | 'sms' | 'app') => {
    const v = state[row][key];
    if (v === 'always') return <Chip tone="info">{c.always}</Chip>;
    if (v === 'unused') return <span className="text-sm text-ink-mute">{c.notUsed}</span>;
    if (v === 'noapp') return <span className="text-sm text-ink-mute">{c.noApp}</span>;
    const on = v === 'on' && !paused;
    return (
      <button type="button" role="switch" aria-checked={on} disabled={paused || readOnly}
        aria-label={`${tx(TEMPLATES[row].name, lang)}: ${c.cols[key === 'email' ? 2 : key === 'sms' ? 3 : 4]}`}
        onClick={() => setState(state.map((s, i) => (i === row ? { ...s, [key]: v === 'on' ? 'off' : 'on' } : s)))}
        className={`min-h-[40px] min-w-[64px] rounded-full border px-3 text-sm font-bold disabled:opacity-60 ${on ? 'border-status-ok bg-status-ok-soft text-status-ok' : 'border-[#C9CDD2] bg-white text-ink-soft'}`}>
        {on ? c.on : c.off}
      </button>
    );
  };
  const e = tpl === 'nl' ? null : EMAIL[tpl];

  return (
    <>
      <PageHead title={c.title} accent={c.accent} sub={c.sub}>
        {!readOnly && <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)} className={btnSecondary}>{paused ? c.resume : c.pause}</button>}
      </PageHead>
      <p className="rounded-2xl border border-[#EBD3A0] bg-status-due-soft px-4 py-3 font-semibold text-status-due">{c.notLive}</p>
      {readOnly && <p className="rounded-2xl border border-[#BCD3EE] bg-status-info-soft px-4 py-3 font-semibold text-status-info">{c.readOnly}</p>}

      <div className="flex flex-wrap gap-2" role="group" aria-label={c.title}>
        {c.groups.map((g, i) => (
          <button key={g} type="button" aria-pressed={group === i} onClick={() => setGroup(i)} className={`min-h-[40px] rounded-full border px-4 text-sm font-semibold ${group === i ? 'border-char bg-char text-white' : 'border-[#C9CDD2] bg-white text-ink-soft'}`}>{g}</button>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <section className={card}>
          {group !== 0 && group !== 3 ? <p className="text-ink-soft">{c.onlyJoining}</p> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-[15px]">
                <thead><tr className="border-b border-line text-sm text-ink-soft">{c.cols.map((h) => <th key={h} scope="col" className="px-2 py-2 font-semibold">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-line">
                  {TEMPLATES.map((t, i) => (
                    <tr key={t.name.en}>
                      <td className="px-2 py-3"><div className="font-semibold">{tx(t.name, lang)}</div><div className="text-sm text-ink-soft">{tx(t.when, lang)}</div></td>
                      <td className="px-2 py-3">{tx(t.to, lang)}</td>
                      <td className="px-2 py-3">{cell(i, 'email')}</td><td className="px-2 py-3">{cell(i, 'sms')}</td><td className="px-2 py-3">{cell(i, 'app')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {paused && <p role="status" className="mt-3 text-sm font-semibold text-status-due">{c.paused}</p>}
          <p className="mt-3 text-sm text-ink-mute">{c.alwaysNote}</p>
        </section>

        <section className={card}>
          <SectionHead title={c.preview} right={
            <div className="flex gap-1.5" role="group" aria-label={c.choose}>
              {(['en', 'es', 'nl'] as const).map((k) => <button key={k} type="button" aria-pressed={tpl === k} onClick={() => setTpl(k)} className={`min-h-[40px] min-w-[44px] rounded-[10px] border text-sm font-bold ${tpl === k ? 'border-char bg-char text-white' : 'border-[#C9CDD2] bg-white'}`}>{k.toUpperCase()}</button>)}
            </div>} />
          {e ? (
            <>
              <p className="mt-2 text-sm text-ink-soft">{c.from} · {c.subject} {e.subject}</p>
              <div className="mt-3 overflow-hidden rounded-2xl border border-line">
                <div className="bg-warm p-5 text-center"><img src="/brand/angels-logo-horizontal.svg" alt="Angels Nursing Care" className="mx-auto h-10 w-auto" /></div>
                <div className="flex flex-col gap-3 bg-white p-5">
                  <h3 className="text-2xl font-extrabold tracking-[-0.02em]">{e.h} <span className="font-display font-normal italic text-red">{e.name}</span></h3>
                  <p>{e.p1}</p><p>{e.p2}</p>
                  <span className="inline-flex min-h-[48px] items-center justify-center self-start rounded-[14px] bg-red-dark px-6 font-bold text-white">{e.cta}</span>
                  <p className="text-sm text-ink-soft">{e.q}</p>
                </div>
                <div className="bg-page p-4 text-center text-[13px] text-ink-mute">Andalucia Nursing Care, S.L.U. · CIF B09987256 · Avenida la Luz (CC El Zoco) 16, 04638 Mojácar, Almería</div>
              </div>
            </>
          ) : <p className="mt-3 rounded-xl bg-page p-4 text-ink-soft">[Nederlandse tekst: nog te schrijven]</p>}
          <p className="mt-3 text-sm text-ink-mute">{c.brackets}</p>
        </section>
      </div>
    </>
  );
};

export default AdminEmails;
