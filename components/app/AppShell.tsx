import React, { createContext, useContext, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Eye, ArrowLeft } from 'lucide-react';
import { User } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';
import { StaffTranslator } from '../StaffTranslator';
import { SAMPLE_LEAD_NURSE_REGION } from '../../config/sampleDay';
import { groupForRole, TABS, VIEW_AS } from '../../config/appNav';

/**
 * The frame for every signed-in office screen: charcoal top bar, then one row of tabs that
 * belongs to the person's role. Drawn on the "Angels dashboards" canvas (docs/design/app/).
 *
 * `legacy` wraps a screen that has not been rebuilt from the canvas yet, so it keeps the old
 * skin and its Spanish translator. New screens translate themselves and must not set it.
 */

interface AppState {
  viewAs: string | null;            // a key from VIEW_AS
  setViewAs: (key: string | null) => void;
}
const Ctx = createContext<AppState>({ viewAs: null, setViewAs: () => {} });
export const useAppState = () => useContext(Ctx);

/** Held in memory only: "View as" resets when the page is reloaded. */
export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [viewAs, setViewAs] = useState<string | null>(null);
  return <Ctx.Provider value={{ viewAs, setViewAs }}>{children}</Ctx.Provider>;
};

const copy = {
  en: {
    allRegions: 'All regions', region: (r: string) => `${r} region`,
    viewAs: 'View as', viewAsLabel: 'View the app as another role', mine: 'My own view',
    viewing: (who: string) => `You are viewing the app as: ${who}.`, back: 'Back to my view',
    signOut: 'Sign out', sections: 'Sections', language: 'Language', home: 'Angels Nursing Care, home',
    roles: { owner: 'Owner', senior: 'Care and business adviser', leadNurse: 'Lead nurse', office: 'Office admin', hr: 'HR', accountant: 'Accountant', carer: 'Carer', family: 'Family', member: 'Member', remote: 'Remote team' },
    remoteBrand: 'Angels Remote',
  },
  es: {
    allRegions: 'Todas las zonas', region: (r: string) => `Zona de ${r}`,
    viewAs: 'Ver como', viewAsLabel: 'Ver la aplicación como otro perfil', mine: 'Mi propia vista',
    viewing: (who: string) => `Estás viendo la aplicación como: ${who}.`, back: 'Volver a mi vista',
    signOut: 'Cerrar sesión', sections: 'Secciones', language: 'Idioma', home: 'Angels Nursing Care, inicio',
    roles: { owner: 'Propietario', senior: 'Asesora de cuidados y negocio', leadNurse: 'Enfermera responsable', office: 'Administración', hr: 'RR. HH.', accountant: 'Contable', carer: 'Cuidador', family: 'Familia', member: 'Cliente', remote: 'Equipo remoto' },
    remoteBrand: 'Angels Remote',
  },
};

/** For screens outside the frame (phones, tablets): the owner's way back from "View as". */
export const ViewAsBar: React.FC = () => {
  const { viewAs, setViewAs } = useAppState();
  const { language } = useLanguage();
  const navigate = useNavigate();
  const lang = language === 'es' ? 'es' : 'en';
  const v = VIEW_AS.find((x) => x.key === viewAs);
  if (!v) return null;
  return (
    <button type="button" onClick={() => { setViewAs(null); navigate('/dashboard'); }}
      className="flex min-h-[44px] w-full items-center justify-center gap-2 bg-status-info-soft px-4 text-[15px] font-semibold text-status-info">
      <ArrowLeft className="h-4 w-4" /> {copy[lang].viewing(v[lang])} {copy[lang].back}
    </button>
  );
};

const initials = (name: string) => (name || '?').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

const AppShell: React.FC<{
  user: User;            // the person signed in
  onLogout: () => void;
  legacy?: boolean;
  children: React.ReactNode;
}> = ({ user, onLogout, legacy, children }) => {
  const { language, setLanguage } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const location = useLocation();
  const navigate = useNavigate();
  const { viewAs, setViewAs } = useAppState();

  const isOwner = user.role === 'super_admin';
  const viewingAs = isOwner && viewAs ? VIEW_AS.find((v) => v.key === viewAs) : undefined;
  const group = viewingAs ? viewingAs.group : groupForRole(user.role);
  const tabs = TABS[group];

  const pickView = (value: string) => {
    const v = VIEW_AS.find((x) => x.key === value);
    setViewAs(v ? v.key : null);
    navigate(v ? v.path : '/dashboard');
  };

  const langBtn = (code: 'es' | 'en') => (
    <button
      type="button"
      onClick={() => setLanguage(code)}
      aria-pressed={lang === code}
      className={`min-h-[44px] min-w-[44px] rounded-[10px] border text-sm ${lang === code ? 'border-white bg-white font-bold text-char' : 'border-[#5B616B] font-semibold text-white hover:border-white'}`}
    >
      {code.toUpperCase()}
    </button>
  );

  return (
    <div className="flex min-h-screen flex-col bg-page font-sans text-ink">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-3 bg-char px-4 py-3 text-white sm:px-6">
        <Link to="/dashboard" aria-label={c.home} className="flex items-center">
          <img src="/brand/angels-logo-horizontal-white.svg" alt="Angels Nursing Care" className="h-9 w-auto" />
        </Link>

        <span className="inline-flex min-h-[44px] items-center rounded-[10px] border border-[#5B616B] px-3.5 text-[15px] font-semibold">
          {group === 'leadNurse' ? c.region(SAMPLE_LEAD_NURSE_REGION) : group === 'remote' ? c.remoteBrand : c.allRegions}
        </span>

        <div className="flex-1" />

        {isOwner && (
          <label className="flex items-center gap-2">
            <Eye className="h-[18px] w-[18px] text-[#C9CDD2]" aria-hidden="true" />
            <span className="sr-only">{c.viewAsLabel}</span>
            <select
              value={viewAs || ''}
              onChange={(e) => pickView(e.target.value)}
              className="min-h-[44px] rounded-[10px] border border-[#5B616B] bg-char px-3 text-[15px] font-semibold text-white"
            >
              <option value="">{c.viewAs}: {c.mine}</option>
              {VIEW_AS.map((v) => <option key={v.key} value={v.key}>{c.viewAs}: {v[lang]}</option>)}
            </select>
          </label>
        )}

        <div className="flex items-center gap-2" role="group" aria-label={c.language}>
          {langBtn('es')}{langBtn('en')}
        </div>

        <div className="flex items-center gap-2.5">
          <div aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-[#5B616B] text-sm font-bold">{initials(user.name)}</div>
          <div className="leading-tight">
            <div className="text-[15px] font-semibold">{user.name}</div>
            <div className="text-[13px] text-[#C9CDD2]">{c.roles[groupForRole(user.role)]}</div>
          </div>
          <button type="button" onClick={onLogout} aria-label={c.signOut} title={c.signOut} className="ml-1 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] border border-[#5B616B] hover:border-white">
            <LogOut className="h-[18px] w-[18px]" />
          </button>
        </div>
      </header>

      {viewingAs && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-status-info-soft px-4 py-2.5 text-[15px] text-status-info sm:px-6">
          <span className="font-semibold">{c.viewing(viewingAs[lang])}</span>
          <button type="button" onClick={() => pickView('')} className="inline-flex min-h-[40px] items-center gap-2 rounded-[10px] border border-status-info bg-white px-3 font-semibold">
            <ArrowLeft className="h-4 w-4" /> {c.back}
          </button>
        </div>
      )}

      {tabs.length > 0 && (
        <nav aria-label={c.sections} className="flex gap-1 overflow-x-auto border-b border-line bg-white px-2 sm:px-4">
          {tabs.map((t) => {
            const active = location.pathname === t.path;
            return (
              <Link
                key={t.path}
                to={t.path}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[48px] items-center whitespace-nowrap border-b-[3px] px-3.5 text-[15px] ${active ? 'border-red font-bold text-ink' : 'border-transparent font-medium text-ink-soft hover:text-ink'}`}
              >
                {t[lang]}
              </Link>
            );
          })}
        </nav>
      )}

      {legacy ? (
        <StaffTranslator className="contents">
          <main className="dashboard-root w-full flex-1" data-dashboard-theme="light">{children}</main>
        </StaffTranslator>
      ) : (
        <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-5 p-4 sm:p-6">{children}</main>
      )}
    </div>
  );
};

export default AppShell;
