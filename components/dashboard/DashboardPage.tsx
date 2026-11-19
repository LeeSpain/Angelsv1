
import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { Globe } from 'lucide-react';


/** Plain, bilingual page titles for the older staff screens (keyed by their original English title). */
const PAGE_COPY: Record<string, { en: [string, string]; es: [string, string] }> = {
  "Patient Census": { en: ["Clients", "Everyone we care for, by area and status."], es: ["Clientes", "Todas las personas a las que cuidamos, por zona y estado."] },
  "Angels Resource Vault": { en: ["Documents", "Contracts, policies and records in one place."], es: ["Documentos", "Contratos, políticas y registros en un solo lugar."] },
  "Fiscal Oversight": { en: ["Accountant view", "Income, costs and VAT for the accountant."], es: ["Vista de contabilidad", "Ingresos, gastos e IVA para el contable."] },
  "Communications Hub": { en: ["Messages", "Conversations with staff, clients and families."], es: ["Mensajes", "Conversaciones con personal, clientes y familias."] },
  "Clinical Roster": { en: ["Schedule", "Who is visiting whom, and when."], es: ["Cuadrante", "Quién visita a quién y cuándo."] },
  "System Logistics": { en: ["Settings", "Company details, users and preferences."], es: ["Ajustes", "Datos de la empresa, usuarios y preferencias."] },
  "HR Personnel": { en: ["Team", "Staff records, compliance and documents."], es: ["Equipo", "Fichas del personal, cumplimiento y documentos."] },
  "Finance & ROI": { en: ["Money", "Income, costs, payroll and VAT."], es: ["Finanzas", "Ingresos, gastos, nóminas e IVA."] },
};

interface DashboardPageProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ title: titleProp, subtitle: subtitleProp, children, actions }) => {
  let title = titleProp; let subtitle = subtitleProp;
  const { language, setLanguage } = useLanguage();
  const legacy = PAGE_COPY[title];
  if (legacy) { const l = language === 'es' ? legacy.es : legacy.en; title = l[0]; subtitle = l[1]; }

  return (
    <div className="min-h-screen bg-muted/30 p-6 font-sans">
      <div className="max-w-[1600px] mx-auto space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold tracking-[-0.02em] text-foreground">{title}</h1>
            {subtitle && <p className="text-muted-foreground font-medium text-sm">{subtitle}</p>}
          </div>
          
          <div className="flex items-center gap-4">

            <div className="flex items-center gap-3">
              {/* Global Restored Language Toggle */}
              <div className="flex p-0.5 bg-muted rounded-lg border shadow-sm">
                <button 
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1 rounded text-xs font-bold transition-all ${language === 'en' ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  EN
                </button>
                <button 
                  onClick={() => setLanguage('es')}
                  className={`px-3 py-1 rounded text-xs font-bold transition-all ${language === 'es' ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  ES
                </button>
              </div>
              
              {actions && <div className="flex items-center gap-3">{actions}</div>}
            </div>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
};

export default DashboardPage;
