import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import Standalone from '../../components/app/Standalone';
import { BRAND } from '../../components/public/PublicShell';
import { dateLabel } from '../../components/app/ui';

/**
 * Member, simple home tablet screen: a few large buttons.
 * Built from docs/design/app/ClientTablet.dc.html. Sample screen from the canvas.
 */

const copy = {
  en: {
    hello: 'Good afternoon,', name: '[first name]', sample: 'sample screen', today: 'Today',
    here: 'Sofía is here with you', until: 'Until Thursday afternoon',
    items: [['13:00', 'Lunch'], ['16:30', 'Video call with Sarah'], ['Thu', 'Elena arrives at 14:00']],
    call: 'Call my family', carers: 'My carers', ask: 'Ask the office', full: 'My full dashboard',
    carersBody: 'Sofía is with you until Thursday. Elena arrives on Thursday at 14:00. [Photos come from their staff profiles]',
    how: 'How is your care today?', opts: ['Good', 'All right', 'Not good'], note: 'Your answer goes to the nurse in charge, not to your carer.',
    thanks: 'Thank you. Nothing was sent from this sample screen.',
    help: 'I need help now', helpSub: 'This rings the Angels office, where someone answers at any hour.',
  },
  es: {
    hello: 'Buenas tardes,', name: '[nombre]', sample: 'pantalla de ejemplo', today: 'Hoy',
    here: 'Sofía está aquí contigo', until: 'Hasta el jueves por la tarde',
    items: [['13:00', 'Comida'], ['16:30', 'Videollamada con Sarah'], ['Jue', 'Elena llega a las 14:00']],
    call: 'Llamar a mi familia', carers: 'Mis cuidadoras', ask: 'Preguntar a la oficina', full: 'Mi panel completo',
    carersBody: 'Sofía está contigo hasta el jueves. Elena llega el jueves a las 14:00. [Las fotos vienen de sus perfiles de personal]',
    how: '¿Cómo es tu cuidado hoy?', opts: ['Bien', 'Regular', 'Mal'], note: 'Tu respuesta llega a la enfermera responsable, no a tu cuidadora.',
    thanks: 'Gracias. Desde esta pantalla de ejemplo no se ha enviado nada.',
    help: 'Necesito ayuda ahora', helpSub: 'Esto llama a la oficina de Angels, donde atienden a cualquier hora.',
  },
};

const big = 'flex min-h-[96px] flex-1 basis-[220px] items-center justify-center rounded-3xl border-2 border-[#C9CDD2] bg-white px-4 text-center text-[24px] font-bold text-ink hover:border-red-dark';

const MemberTablet: React.FC<{ onLogout: () => void }> = ({ onLogout }) => {
  const { language } = useLanguage();
  const lang = language === 'es' ? 'es' : 'en';
  const c = copy[lang];
  const [answer, setAnswer] = useState<number | null>(null);
  const [showCarers, setShowCarers] = useState(false);

  return (
    <Standalone warm width="tablet" onLogout={onLogout}>
      <div>
        <h1 className="text-[40px] font-extrabold leading-[48px] tracking-[-0.02em]">{c.hello} <span className="font-display font-normal italic text-red">{c.name}</span></h1>
        <p className="mt-1 text-[20px] text-ink-soft">{dateLabel(lang)} · {c.sample}</p>
      </div>

      <section className="rounded-3xl border border-line bg-white p-6 shadow-soft">
        <h2 className="text-[20px] font-bold text-ink-soft">{c.today}</h2>
        <div className="mt-2 flex items-center gap-4">
          <div aria-hidden="true" className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-red-soft text-2xl font-bold text-red-deep">SV</div>
          <div><div className="text-[28px] font-extrabold leading-9">{c.here}</div><div className="text-[20px] text-ink-soft">{c.until}</div></div>
        </div>
        <ul className="mt-4 divide-y divide-line text-[22px]">
          {c.items.map(([t, w]) => <li key={t} className="flex gap-4 py-3"><span className="w-[84px] shrink-0 font-bold tabular-nums">{t}</span><span>{w}</span></li>)}
        </ul>
      </section>

      <div className="flex flex-wrap gap-4">
        <Link to="/member/tablet/call" className={big}>{c.call}</Link>
        <button type="button" aria-expanded={showCarers} onClick={() => setShowCarers(!showCarers)} className={big}>{c.carers}</button>
        <a href={BRAND.phone1Href} className={big}>{c.ask}</a>
        <Link to="/dashboard" className={big}>{c.full}</Link>
      </div>
      {showCarers && <p className="rounded-2xl bg-white p-4 text-[20px] text-ink-soft">{c.carersBody}</p>}

      <section className="rounded-3xl border border-line bg-white p-6 shadow-soft">
        <h2 className="text-[26px] font-bold">{c.how}</h2>
        <div className="mt-3 flex flex-wrap gap-4" role="group" aria-label={c.how}>
          {c.opts.map((o, i) => (
            <button key={o} type="button" aria-pressed={answer === i} onClick={() => setAnswer(i)}
              className={`min-h-[80px] flex-1 basis-[160px] rounded-3xl border-2 text-[24px] font-bold ${answer === i ? 'border-char bg-char text-white' : 'border-[#C9CDD2] bg-white'}`}>{o}</button>
          ))}
        </div>
        <p className="mt-3 text-[18px] text-ink-mute">{answer === null ? c.note : c.thanks}</p>
      </section>

      <a href={BRAND.phone1Href} className="flex min-h-[112px] flex-col items-center justify-center rounded-3xl bg-red-dark px-6 py-4 text-center text-white shadow-red hover:bg-red-deep">
        <span className="text-[32px] font-extrabold">{c.help}</span>
        <span className="text-[18px]">{c.helpSub}</span>
      </a>
    </Standalone>
  );
};

export default MemberTablet;
