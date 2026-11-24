import React from 'react';
import { LogOut } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { ViewAsBar } from './AppShell';

/**
 * The frame for screens used outside the office: family and member dashboards, the home
 * tablet and the carer's visit. A light header, large touch targets, and the warm page
 * colour for member and family screens (docs/DESIGN-SYSTEM.md).
 */
const copy = {
  en: { signOut: 'Sign out', language: 'Language' },
  es: { signOut: 'Cerrar sesión', language: 'Idioma' },
};

const Standalone: React.FC<{
  onLogout?: () => void;
  width?: 'phone' | 'tablet' | 'wide';
  warm?: boolean;
  dark?: boolean;
  bare?: boolean;             // no header at all (full-screen call screens)
  right?: React.ReactNode;
  children: React.ReactNode;
}> = ({ onLogout, width = 'wide', warm, dark, bare, right, children }) => {
  const { language, setLanguage } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const max = width === 'phone' ? 'max-w-[480px]' : width === 'tablet' ? 'max-w-[1024px]' : 'max-w-[1280px]';

  const langBtn = (code: 'es' | 'en') => (
    <button type="button" onClick={() => setLanguage(code)} aria-pressed={lang === code}
      className={`min-h-[44px] min-w-[44px] rounded-[10px] border text-sm ${lang === code ? 'border-char bg-char font-bold text-white' : 'border-[#C9CDD2] bg-white font-semibold text-ink'}`}>
      {code.toUpperCase()}
    </button>
  );

  return (
    <div className={`min-h-screen font-sans ${dark ? 'bg-char text-white' : warm ? 'bg-warm text-ink' : 'bg-page text-ink'}`}>
      <ViewAsBar />
      {!bare && (
        <header className="border-b border-line bg-white">
          <div className={`mx-auto flex w-full ${max} flex-wrap items-center justify-between gap-3 px-4 py-3`}>
            <img src="/brand/angels-logo-horizontal.svg" alt="Angels Nursing Care" className="h-9 w-auto" />
            <div className="flex flex-wrap items-center gap-2">
              {right}
              <div className="flex gap-2" role="group" aria-label={c.language}>{langBtn('es')}{langBtn('en')}</div>
              {onLogout && (
                <button type="button" onClick={onLogout} aria-label={c.signOut} title={c.signOut} className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] border border-[#C9CDD2] bg-white">
                  <LogOut className="h-[18px] w-[18px]" />
                </button>
              )}
            </div>
          </div>
        </header>
      )}
      <main className={`mx-auto flex w-full ${max} flex-col gap-5 p-4 sm:p-6`}>{children}</main>
    </div>
  );
};

export default Standalone;
