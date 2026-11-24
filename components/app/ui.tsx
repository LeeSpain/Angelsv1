import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Small building blocks for the new app screens (docs/design/app/).
 * Cards 16px, buttons 14px, red-dark for buttons and small red text (docs/DESIGN-SYSTEM.md).
 */

export type Lang = 'en' | 'es';
export interface Bi { en: string; es: string }
export const L = (en: string, es: string): Bi => ({ en, es });
export const tx = (v: Bi | string, lang: Lang): string => (typeof v === 'string' ? v : v[lang]);

export const card = 'min-w-0 rounded-2xl border border-line bg-white p-5 shadow-soft';

export const PageHead: React.FC<{
  title: string; accent: string; sub: string; children?: React.ReactNode;
}> = ({ title, accent, sub, children }) => (
  <div className="flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="text-[28px] font-extrabold leading-[34px] tracking-[-0.02em] text-ink sm:text-[34px] sm:leading-10">
        {title} <span className="font-display font-normal italic text-red-deep">{accent}</span>
      </h1>
      <p className="mt-1 text-[15px] text-ink-soft">{sub}</p>
    </div>
    {children && <div className="flex flex-wrap gap-2.5">{children}</div>}
  </div>
);

const btnBase = 'inline-flex min-h-[44px] items-center justify-center rounded-[14px] px-4 text-[15px] transition-colors';
export const btnPrimary = `${btnBase} border border-red-dark bg-red-dark font-bold text-white hover:bg-red-deep`;
export const btnSecondary = `${btnBase} border border-[#C9CDD2] bg-white font-semibold text-ink hover:border-red-dark hover:text-red-dark`;

export const Btn: React.FC<{ to: string; primary?: boolean; children: React.ReactNode }> = ({ to, primary, children }) => (
  <Link to={to} className={primary ? btnPrimary : btnSecondary}>{children}</Link>
);

export const Stat: React.FC<{ label: string; value: string; hint: string; warn?: boolean }> = ({ label, value, hint, warn }) => (
  <div className={`${card} flex-1 basis-[180px]`}>
    <div className="text-sm font-semibold text-ink-soft">{label}</div>
    <div className={`mt-1 text-[32px] font-bold leading-9 tabular-nums ${warn ? 'text-red-deep' : 'text-ink'}`}>{value}</div>
    <div className={`mt-1 text-sm ${warn ? 'font-semibold text-red-deep' : 'text-ink-mute'}`}>{hint}</div>
  </div>
);

export type Tone = 'red' | 'due' | 'ok' | 'info' | 'grey';
const toneCls: Record<Tone, string> = {
  red: 'bg-red-soft text-red-deep',
  due: 'bg-status-due-soft text-status-due',
  ok: 'bg-status-ok-soft text-status-ok',
  info: 'bg-status-info-soft text-status-info',
  grey: 'bg-page text-ink-soft',
};
export const Chip: React.FC<{ tone?: Tone; children: React.ReactNode }> = ({ tone = 'grey', children }) => (
  <span className={`inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-[13px] font-bold ${toneCls[tone]}`}>{children}</span>
);

export const SectionHead: React.FC<{ title: string; right?: React.ReactNode }> = ({ title, right }) => (
  <div className="flex flex-wrap items-center justify-between gap-3">
    <h2 className="text-[20px] font-bold leading-7 text-ink">{title}</h2>
    {right}
  </div>
);

/** One line in a "needs you" list: a labelled chip, what happened, and one action. */
export const AlertRow: React.FC<{
  tone: Tone; tag: string; title: string; detail: string; action: string; to: string;
}> = ({ tone, tag, title, detail, action, to }) => (
  <li className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5">
    <div className="w-[104px] shrink-0"><Chip tone={tone}>{tag}</Chip></div>
    <div className="min-w-[200px] flex-1">
      <div className="font-semibold text-ink">{title}</div>
      <div className="text-sm text-ink-soft">{detail}</div>
    </div>
    <Link to={to} className={`${btnSecondary} min-h-[40px] text-sm`}>{action}</Link>
  </li>
);

export const SampleNote: React.FC<{ lang: Lang }> = ({ lang }) => (
  <p className="text-sm text-ink-mute">
    {lang === 'es'
      ? 'Las cifras de esta pantalla son datos de ejemplo hasta que se conecte la base de datos.'
      : 'The figures on this screen are sample data until the database is connected.'}
  </p>
);

export const dateLabel = (lang: Lang) => {
  const s = new Date().toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  return s.charAt(0).toUpperCase() + s.slice(1);
};
