import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { User } from '../../types';
import { BRAND } from '../../components/public/PublicShell';
import { groupForRole } from '../../config/appNav';
import { Field, PageHead, SectionHead, btnPrimary, btnSecondary, card, inputCls } from '../../components/app/ui';

/**
 * Settings. Replaces the old "Settings" screen (pages/Settings.tsx).
 * Kept: your name and sign-in email, and the language. Removed: the old "Visual assets",
 * colour and theme controls (the brand is locked in docs/DESIGN-SYSTEM.md) and the "Fiscal
 * setup" and "Security" tabs, which only held demo values. Company details are read-only here
 * because they are the legal entity in CLAUDE.md. Passwords, two-step login and adding people
 * arrive with the real login (phase 0).
 */

const copy = {
  en: {
    title: 'Settings,', accent: 'your account', sub: 'Your details, your language and the company details shown on documents.',
    profile: 'Your profile', name: 'Name', email: 'Sign-in email', role: 'Role', save: 'Save changes', saved: 'Saved on this device.',
    language: 'Language', languageSub: 'The whole app switches at once. Each person chooses their own.',
    company: 'Company details', companySub: 'Shown in the footer of the website, on emails and on documents. Ask to change them; they are the legal entity.',
    c: [['Brand name', 'Angels Nursing Care'], ['Legal entity', 'Andalucia Nursing Care, S.L.U.'], ['CIF', 'B09987256'], ['Registered address', 'Avenida la Luz (CC El Zoco) 16, 04638 Mojácar, Almería']],
    phones: 'Phones', mail: 'Email',
    access: 'Sign-in and access', accessText: 'Passwords, two-step login and adding or removing people arrive with the real login. Until then this app holds sample data only, so please do not put real client or staff details into it.',
    emails: 'Emails and notifications', website: 'Open the website', signOut: 'Sign out',
    roles: { owner: 'Owner', senior: 'Clinical advisor', leadNurse: 'Lead nurse', office: 'Office admin', hr: 'HR', accountant: 'Accountant', carer: 'Carer', family: 'Family', member: 'Member', remote: 'Remote team' } as Record<string, string>,
  },
  es: {
    title: 'Ajustes,', accent: 'tu cuenta', sub: 'Tus datos, tu idioma y los datos de la empresa que aparecen en los documentos.',
    profile: 'Tu perfil', name: 'Nombre', email: 'Correo de acceso', role: 'Perfil', save: 'Guardar cambios', saved: 'Guardado en este dispositivo.',
    language: 'Idioma', languageSub: 'Toda la aplicación cambia a la vez. Cada persona elige el suyo.',
    company: 'Datos de la empresa', companySub: 'Aparecen en el pie de la web, en los correos y en los documentos. Pide el cambio si hace falta; son la entidad legal.',
    c: [['Marca', 'Angels Nursing Care'], ['Entidad legal', 'Andalucia Nursing Care, S.L.U.'], ['CIF', 'B09987256'], ['Domicilio social', 'Avenida la Luz (CC El Zoco) 16, 04638 Mojácar, Almería']],
    phones: 'Teléfonos', mail: 'Correo',
    access: 'Acceso y permisos', accessText: 'Las contraseñas, el acceso en dos pasos y añadir o quitar personas llegan con el acceso real. Hasta entonces la aplicación solo contiene datos de ejemplo, así que no introduzcas datos reales de clientes ni de personal.',
    emails: 'Correos y avisos', website: 'Abrir la web', signOut: 'Cerrar sesión',
    roles: { owner: 'Propietario', senior: 'Asesora clínica', leadNurse: 'Enfermera responsable', office: 'Administración', hr: 'RR. HH.', accountant: 'Contable', carer: 'Cuidador', family: 'Familia', member: 'Cliente', remote: 'Equipo remoto' } as Record<string, string>,
  },
};

const AppSettings: React.FC<{ user: User; onUpdateUser: (data: Partial<User>) => void; onLogout: () => void; showEmails?: boolean }> = ({ user, onUpdateUser, onLogout, showEmails }) => {
  const { language, setLanguage } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [saved, setSaved] = useState(false);

  const save = (e: React.FormEvent) => { e.preventDefault(); onUpdateUser({ name: name.trim(), email: email.trim() }); setSaved(true); };

  return (
    <>
      <PageHead title={c.title} accent={c.accent} sub={c.sub} />
      <div className="grid gap-5 lg:grid-cols-2">
        <form onSubmit={save} className={`${card} flex flex-col gap-4`}>
          <SectionHead title={c.profile} />
          <Field label={c.name}><input required value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} className={inputCls} /></Field>
          <Field label={c.email}><input type="email" required value={email} onChange={(e) => { setEmail(e.target.value); setSaved(false); }} className={inputCls} /></Field>
          <div><div className="text-sm font-semibold">{c.role}</div><div className="text-ink-soft">{c.roles[groupForRole(user.role)]}</div></div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" className={btnPrimary}>{c.save}</button>
            {saved && <span role="status" className="text-sm font-semibold text-status-ok">{c.saved}</span>}
          </div>
        </form>

        <div className="flex min-w-0 flex-col gap-5">
          <section className={card}>
            <SectionHead title={c.language} />
            <p className="text-ink-soft">{c.languageSub}</p>
            <div className="mt-3 flex gap-2" role="group" aria-label={c.language}>
              {([['en', 'English'], ['es', 'Español']] as const).map(([code, label]) => (
                <button key={code} type="button" aria-pressed={lang === code} onClick={() => setLanguage(code)}
                  className={`min-h-[44px] flex-1 rounded-[14px] border text-[15px] font-semibold ${lang === code ? 'border-char bg-char text-white' : 'border-[#C9CDD2] bg-white'}`}>{label}</button>
              ))}
            </div>
          </section>

          <section className={card}>
            <SectionHead title={c.access} />
            <p className="mt-1 text-ink-soft">{c.accessText}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {showEmails && <Link to="/emails" className={btnSecondary}>{c.emails}</Link>}
              <Link to="/" className={btnSecondary}>{c.website}</Link>
              <button type="button" onClick={onLogout} className={btnSecondary}>{c.signOut}</button>
            </div>
          </section>
        </div>
      </div>

      <section className={card}>
        <SectionHead title={c.company} />
        <p className="text-ink-soft">{c.companySub}</p>
        <dl className="mt-3 divide-y divide-line">
          {[...c.c, [c.phones, `${BRAND.phone1} · ${BRAND.phone2}`], [c.mail, BRAND.email]].map(([k, v]) => (
            <div key={k} className="grid gap-1 py-2.5 sm:grid-cols-[200px_1fr]"><dt className="text-sm font-semibold text-ink-soft">{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </section>
    </>
  );
};

export default AppSettings;
