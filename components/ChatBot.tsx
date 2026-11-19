
import React, { useState, useRef, useEffect } from 'react';
import { 
    X, Send, Bot, Sparkles, Maximize2, Minimize2, 
    ChevronDown, Search, Paperclip, Mic, ArrowRight,
    User, Briefcase, MapPin, ShieldCheck, Activity,
    Zap, Loader2, MessageSquare, Heart, GraduationCap,
    ExternalLink, Scale, Shield, Globe
} from 'lucide-react';
import { geminiService } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';

interface RichMessage {
    role: 'user' | 'bot';
    text: string;
    links?: { uri: string, title: string }[];
    entity?: {
        type: 'applicant' | 'patient';
        name: string;
        image?: string;
        details: string;
        region: string;
    };
}

const ChatBot: React.FC = () => {
  const { t, language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [aiName, setAiName] = useState(() => localStorage.getItem('aiName') || 'Daisy');
  const [aiAvatar, setAiAvatar] = useState(() => localStorage.getItem('aiAvatar') || '');
  const [messages, setMessages] = useState<RichMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const getCurrentUser = () => {
    try {
      const saved = localStorage.getItem('angels_platform_user');
      return saved ? JSON.parse(saved) : { name: 'Admin' };
    } catch (e) { return { name: 'Admin' }; }
  };

  const loadSettings = () => {
      const storedName = localStorage.getItem('aiName') || 'Daisy';
      setAiName(storedName);
      setAiAvatar(localStorage.getItem('aiAvatar') || '');
  };

  const generateGreeting = (name: string, lang: string, userName: string) => {
    const hour = new Date().getHours();
    let timeGreeting = '';
    
    if (lang === 'es') {
      if (hour < 12) timeGreeting = 'Buenos días';
      else if (hour < 20) timeGreeting = 'Buenas tardes';
      else timeGreeting = 'Buenas noches';
      return `¡${timeGreeting}, ${userName}! Soy ${name} 🌼. Mi núcleo de inteligencia legal (BOE/AEPD) está activo. ¿Revisamos el cumplimiento de los contratos o prefiere ayuda con la normativa laboral?`;
    } else {
      if (hour < 12) timeGreeting = 'Good morning';
      else if (hour < 18) timeGreeting = 'Good afternoon';
      else timeGreeting = 'Good evening';
      return `${timeGreeting}, ${userName}! I'm ${name} 🌼. My live Spanish legal core (BOE/AEPD) is active. How can I assist with your compliance or operational queries today?`;
    }
  };

  useEffect(() => {
      loadSettings();
      const user = getCurrentUser();
      const name = localStorage.getItem('aiName') || 'Daisy';
      const greeting = generateGreeting(name, language, user.name.split(' ')[0]);
      
      setMessages([{ role: 'bot', text: greeting }]);

      const handleSettingsChange = () => loadSettings();
      const handleNeuralUpdate = (e: any) => {
          if (e.detail) {
              setAiName(e.detail.name);
              setAiAvatar(e.detail.avatar);
          }
      };

      window.addEventListener('ai-settings-changed', handleSettingsChange);
      window.addEventListener('site-settings-changed', handleSettingsChange);
      window.addEventListener('neural-identity-update', handleNeuralUpdate);
      
      return () => {
        window.removeEventListener('ai-settings-changed', handleSettingsChange);
        window.removeEventListener('site-settings-changed', handleSettingsChange);
        window.removeEventListener('neural-identity-update', handleNeuralUpdate);
      };
  }, [language]);

  useEffect(() => {
      if (isOpen && bottomRef.current) {
          bottomRef.current.scrollIntoView({ behavior: 'smooth' });
      }
      if (isOpen && inputRef.current) {
          setTimeout(() => inputRef.current?.focus(), 500);
      }
  }, [messages, isOpen]);

  const handleToggle = () => setIsOpen(!isOpen);

  const handleSend = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!input.trim()) return;

      const userMsg = input;
      const user = getCurrentUser();
      setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
      setInput('');
      setIsLoading(true);

      const response = await geminiService.chat(userMsg, language, user.name);
      
      let entity = undefined;
      if (userMsg.toLowerCase().includes('applicant') || userMsg.toLowerCase().includes('lead')) {
          entity = {
              type: 'applicant' as const,
              name: 'Sarah Evans',
              details: 'Qualified RN • Applying for Costa del Sol • Vetting Pending',
              region: 'Costa del Sol',
              image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah&backgroundColor=b6e3f4'
          };
      }

      setMessages(prev => [...prev, { 
          role: 'bot', 
          text: response.text,
          links: response.links,
          entity 
      }]);
      setIsLoading(false);
  };

  const currentAvatar = aiAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${aiName}&backgroundColor=ffdfbf`;

  return (
    <div className="relative z-50 w-[240px]" ref={containerRef}>
      {/* TRIGGER CARD */}
      <div 
        onClick={handleToggle}
        className={`flex items-center gap-3 px-3 py-2 bg-card border rounded-xl shadow-sm cursor-pointer transition-all duration-300 hover:shadow-md hover:border-primary/30 group ${isOpen ? 'ring-2 ring-primary/20 border-primary' : ''}`}
      >
        <div className="w-9 h-9 rounded-lg bg-slate-900 border-2 border-primary/20 flex items-center justify-center overflow-hidden shrink-0 relative shadow-inner">
             <img src={currentAvatar} alt="AI" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
             <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent"></div>
        </div>
        <div className="flex flex-col items-start mr-auto overflow-hidden">
            <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-foreground tracking-tight group-hover:text-primary transition-colors uppercase truncate">{aiName}</span>
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
            </div>
            <p className="text-[8px] text-muted-foreground font-bold uppercase tracking-widest truncate">Angels assistant</p>
        </div>
        <ChevronDown size={14} className={`text-muted-foreground transition-transform duration-300 ${isOpen ? 'rotate-180 text-primary' : 'group-hover:text-foreground'}`} />
      </div>

      {/* POPUP CHAT */}
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-12 animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-md" onClick={() => setIsOpen(false)}></div>

          <div className={`relative bg-card rounded-[2.5rem] shadow-[0_30px_100px_-20px_rgba(0,0,0,0.5)] border-2 border-white/20 flex flex-col overflow-hidden transition-all duration-500 ease-out 
                ${isExpanded ? 'w-full h-full max-w-7xl' : 'w-full lg:w-[700px] h-[80vh] max-h-[850px]'}`}>
            
            {/* HEADER */}
            <div className="p-6 lg:p-8 bg-slate-950 text-white border-b border-white/5 flex justify-between items-center shrink-0 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-12 opacity-10 rotate-12 scale-150"><Sparkles size={120} /></div>
              <div className="flex items-center gap-5 relative z-10">
                 <div className="w-16 h-16 rounded-[1.5rem] bg-white/10 backdrop-blur-xl border border-white/20 p-1">
                      <img src={currentAvatar} className="w-full h-full object-cover rounded-[1rem]" />
                 </div>
                 <div>
                    <h3 className="text-2xl font-black uppercase tracking-tighter leading-none mb-1.5">{aiName}</h3>
                    <div className="flex items-center gap-2">
                        <ShieldCheck className="w-3 h-3 text-emerald-400" />
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Live Spanish Legal Access Enabled</span>
                    </div>
                 </div>
              </div>
              <div className="flex gap-3 relative z-10">
                  <button onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded); }} className="text-slate-400 hover:text-white p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-all">
                    {isExpanded ? <Minimize2 size={22} /> : <Maximize2 size={22} />}
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); setIsOpen(false); }} className="text-slate-400 hover:text-white p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-all">
                    <X size={22} />
                  </button>
              </div>
            </div>

            {/* MESSAGES */}
            <div className="flex-1 overflow-y-auto p-8 lg:p-12 space-y-8 bg-muted/20 scroll-smooth custom-scrollbar">
              {messages.map((m, i) => (
                <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'} space-y-4`}>
                  <div className={`max-w-[85%] lg:max-w-[70%] p-6 rounded-[2rem] text-sm lg:text-base leading-relaxed shadow-sm border ${
                      m.role === 'user' 
                      ? 'bg-slate-900 text-white border-slate-800 rounded-br-none' 
                      : 'bg-card border-slate-200 text-foreground rounded-bl-none'
                  }`}>
                    <div className="whitespace-pre-wrap font-medium">{m.text}</div>
                    
                    {/* GROUNDING LINKS */}
                    {m.links && m.links.length > 0 && (
                        <div className="mt-6 pt-4 border-t border-slate-100 space-y-2">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <Globe size={12} className="text-primary" /> Authority Sources (Live Grounding)
                            </p>
                            {m.links.map((link, lIdx) => (
                                <a 
                                    key={lIdx} 
                                    href={link.uri} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-between p-3 bg-slate-50 border border-slate-100 rounded-xl hover:border-primary/30 hover:bg-white transition-all group"
                                >
                                    <span className="text-[11px] font-bold text-slate-700 truncate pr-4">{link.title || link.uri}</span>
                                    <ExternalLink size={12} className="text-slate-300 group-hover:text-primary shrink-0" />
                                </a>
                            ))}
                        </div>
                    )}
                  </div>

                  {m.entity && (
                      <div className="w-full max-w-[400px] bg-card rounded-[2.5rem] border-2 border-primary/10 shadow-2xl overflow-hidden animate-in slide-in-from-left-6 duration-500">
                          <div className="p-6 bg-primary/5 flex items-center gap-5">
                              <div className="w-16 h-16 rounded-2xl bg-card shadow-lg border border-primary/20 overflow-hidden shrink-0">
                                  <img src={m.entity.image} className="w-full h-full object-cover" />
                              </div>
                              <div className="min-w-0">
                                  <h4 className="font-black text-foreground uppercase text-base truncate tracking-tight">{m.entity.name}</h4>
                                  <p className="text-[11px] text-primary font-bold uppercase tracking-widest mt-0.5">{m.entity.type === 'applicant' ? 'Recruitment Case' : 'Patient Dossier'}</p>
                              </div>
                          </div>
                          <div className="p-8 space-y-6 pt-0">
                              <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                                  <MapPin size={14} className="text-primary"/> {m.entity.region}
                              </div>
                              <div className="p-4 bg-muted/50 rounded-2xl text-[11px] font-medium text-muted-foreground leading-relaxed border italic">
                                  "{m.entity.details}"
                              </div>
                              <button className="w-full py-4 bg-primary text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:opacity-90 transition-all shadow-xl shadow-primary/20 active:scale-95">
                                  Open Digital Profile <ArrowRight size={14}/>
                              </button>
                          </div>
                      </div>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-card border p-6 rounded-3xl rounded-tl-none shadow-sm flex gap-3 items-center">
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-75"></div>
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce delay-150"></div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* INPUT */}
            <div className="p-6 lg:p-10 bg-card border-t border-slate-100">
              <div className="flex gap-3 mb-6 overflow-x-auto no-scrollbar pb-1">
                  {['Check BOE Labor Law', 'AEPD GDPR Check', 'Nursing Registry Look-up', 'Verify Recruitment Compliance'].map(chip => (
                      <button 
                          key={chip}
                          onClick={() => setInput(chip)}
                          className="px-5 py-2 bg-muted text-muted-foreground rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap hover:bg-primary/10 hover:text-primary transition-all border border-slate-200"
                      >
                          {chip}
                      </button>
                  ))}
              </div>
              <form onSubmit={handleSend} className="flex gap-4 items-end">
                <div className="relative flex-1 bg-muted/30 rounded-[2.2rem] border-2 border-slate-100 focus-within:ring-8 focus-within:ring-primary/5 focus-within:border-primary/30 transition-all group">
                    <input 
                      ref={inputRef} 
                      type="text" 
                      value={input} 
                      onChange={e => setInput(e.target.value)} 
                      placeholder="Ask Daisy about Spanish regulations..." 
                      className="w-full bg-transparent px-8 py-5 text-base font-bold text-foreground focus:outline-none placeholder:text-muted-foreground/30" 
                    />
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-3 text-muted-foreground/30">
                      <Mic size={20} className="hover:text-primary cursor-pointer" />
                      <Paperclip size={20} className="hover:text-primary cursor-pointer" />
                    </div>
                </div>
                <button 
                  type="submit" 
                  disabled={isLoading || !input.trim()} 
                  className="bg-primary text-white p-5 rounded-[1.8rem] hover:opacity-90 disabled:opacity-50 transition-all shadow-2xl active:scale-90"
                >
                  <Send size={24} />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatBot;
