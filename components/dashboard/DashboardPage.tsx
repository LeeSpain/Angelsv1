
import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { Globe } from 'lucide-react';
import ChatBot from '../ChatBot';

interface DashboardPageProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ title, subtitle, children, actions }) => {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="min-h-screen bg-muted/30 p-6 font-sans">
      <div className="max-w-[1600px] mx-auto space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">{title}</h1>
            {subtitle && <p className="text-muted-foreground font-medium text-sm">{subtitle}</p>}
          </div>
          
          <div className="flex items-center gap-4">
            {/* Neural Assistant Card - Header Integration */}
            <div className="hidden lg:block">
              <ChatBot />
            </div>

            <div className="flex items-center gap-3">
              {/* Global Restored Language Toggle */}
              <div className="flex p-0.5 bg-muted rounded-lg border shadow-sm">
                <button 
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1 rounded text-[10px] font-black tracking-widest transition-all ${language === 'en' ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  EN
                </button>
                <button 
                  onClick={() => setLanguage('es')}
                  className={`px-3 py-1 rounded text-[10px] font-black tracking-widest transition-all ${language === 'es' ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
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
