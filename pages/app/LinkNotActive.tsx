import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import Standalone from '../../components/app/Standalone';
import { BRAND } from '../../components/public/PublicShell';
import { btnPrimary, btnSecondary } from '../../components/app/ui';

/**
 * Shown for the old joining links (/onboarding/:id and /staff-onboarding/:id).
 * The old forms asked for ID numbers and bank details and kept them in the browser. They are
 * switched off until the database and signing exist (docs/design/app/StaffJoining.dc.html).
 */
const copy = {
  en: { title: 'This link is not active yet', text: 'Joining and sign-up forms open again once Angels can store your details safely. Nothing is needed from you today.', call: 'Call the office', home: 'Go to the website' },
  es: { title: 'Este enlace aún no está activo', text: 'Los formularios de alta volverán a abrirse cuando Angels pueda guardar tus datos de forma segura. Hoy no necesitamos nada de ti.', call: 'Llamar a la oficina', home: 'Ir a la web' },
};

const LinkNotActive: React.FC = () => {
  const { language } = useLanguage();
  const c = copy[language === 'es' ? 'es' : 'en'];
  return (
    <Standalone warm width="phone">
      <div className="flex min-h-[60vh] flex-col items-start justify-center gap-4">
        <h1 className="text-[30px] font-extrabold leading-9 tracking-[-0.02em]">{c.title}</h1>
        <p className="text-lg text-ink-soft">{c.text}</p>
        <div className="flex flex-wrap gap-2">
          <a href={BRAND.phone1Href} className={btnPrimary}>{c.call} · {BRAND.phone1}</a>
          <Link to="/" className={btnSecondary}>{c.home}</Link>
        </div>
      </div>
    </Standalone>
  );
};

export default LinkNotActive;
