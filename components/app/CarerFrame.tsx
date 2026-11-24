import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Home, LogOut, MessageSquare, UserRound } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { ViewAsBar } from './AppShell';

/** The carer phone frame: charcoal header, content, and the four-item bar at the bottom. */
const copy = {
  en: { today: 'Today', rota: 'My rota', messages: 'Messages', me: 'Me', signOut: 'Sign out', nav: 'Carer app', language: 'Language' },
  es: { today: 'Hoy', rota: 'Mi cuadrante', messages: 'Mensajes', me: 'Yo', signOut: 'Cerrar sesión', nav: 'Aplicación del cuidador', language: 'Idioma' },
};

const CarerFrame: React.FC<{ active: 'today' | 'rota' | 'messages' | 'me'; onLogout: () => void; children: React.ReactNode }> = ({ active, onLogout, children }) => {
  const { language, setLanguage } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const langBtn = (code: 'es' | 'en') => (
    <button type="button" onClick={() => setLanguage(code)} aria-pressed={lang === code}
      className={`min-h-[44px] min-w-[44px] rounded-[10px] border text-sm ${lang === code ? 'border-white bg-white font-bold text-char' : 'border-[#5B616B] font-semibold text-white'}`}>{code.toUpperCase()}</button>
  );
  const item = (key: string, to: string, Icon: any, label: string) => (
    <Link to={to} aria-current={active === key ? 'page' : undefined} className={`flex min-h-[56px] flex-1 flex-col items-center justify-center gap-0.5 text-[13px] font-semibold ${active === key ? 'text-red-dark' : 'text-ink-soft'}`}>
      <Icon className="h-5 w-5" />{label}
    </Link>
  );
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col bg-page font-sans text-ink">
      <ViewAsBar />
      <header className="flex items-center justify-between gap-3 bg-char px-4 py-3 text-white">
        <img src="/brand/angels-logo-horizontal-white.svg" alt="Angels Nursing Care" className="h-8 w-auto" />
        <div className="flex items-center gap-2" role="group" aria-label={c.language}>
          {langBtn('es')}{langBtn('en')}
          <button type="button" onClick={onLogout} aria-label={c.signOut} title={c.signOut} className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[10px] border border-[#5B616B]"><LogOut className="h-[18px] w-[18px]" /></button>
        </div>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 pb-24">{children}</main>
      <nav aria-label={c.nav} className="fixed inset-x-0 bottom-0 mx-auto flex w-full max-w-[480px] border-t border-line bg-white">
        {item('today', '/dashboard', Home, c.today)}
        {item('rota', '/my-rota', CalendarDays, c.rota)}
        {item('messages', '/carer-messages', MessageSquare, c.messages)}
        {item('me', '/me', UserRound, c.me)}
      </nav>
    </div>
  );
};

export default CarerFrame;
