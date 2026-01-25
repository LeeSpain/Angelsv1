
import React, { useState, useRef, useEffect } from 'react';
import { 
    X, Send, Bot, Sparkles, Maximize2, Minimize2, 
    ChevronDown, Search, Paperclip, Mic, ArrowRight,
    User, Briefcase, MapPin, ShieldCheck, Activity,
    Zap, Loader2, MessageSquare, Heart, GraduationCap
} from 'lucide-react';
import { geminiService } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';

interface RichMessage {
    role: 'user' | 'bot';
    text: string;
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

  const loadSettings = () => {
      const storedName = localStorage.getItem('aiName') || 'Daisy';
      setAiName(storedName);
      setAiAvatar(localStorage.getItem('aiAvatar') || '');
  };

  useEffect(() => {
      loadSettings();
      const name = localStorage.getItem('aiName') || 'Daisy';
      const greeting = language === 'es' 
        ? `¡Hola! Soy ${name} 🌼. He revisado los últimos leads y solicitudes. ¿Quieres ver un resumen?`
        : `Hello! I am ${name} 🌼. I've analyzed the new leads and applicants. Would you like a summary?`;
      
      setMessages([{ role: 'bot', text: greeting }]);

      const handleSettingsChange = () => loadSettings();
      window.addEventListener('ai-settings-changed', handleSettingsChange);
      
      return () => window.removeEventListener('ai-settings-changed', handleSettingsChange);
  }, [language]);

  useEffect(() => {
      if (isOpen && bottomRef.current) {
          bottomRef.current.scrollIntoView({ behavior: 'smooth' });
      }
      if (isOpen && inputRef.current) {
          inputRef.current.focus();
      }
  }, [messages, isOpen]);

  const handleToggle = () => setIsOpen(!isOpen);

  const handleSend = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!input.trim()) return;

      const userMsg = input;
      setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
      setInput('');
      setIsLoading(true);

      const response = await geminiService.chat(userMsg, language);
      
      // MOCK LOGIC: If query contains "applicant" or "new", simulate a rich entity card
      let entity = undefined;
      if (userMsg.toLowerCase().includes('applicant') || userMsg.toLowerCase().includes('lead')) {
          entity = {
              type: 'applicant' as const,
              name: 'Sarah Wakeman',
              details: 'Registered Nurse • 8 Years Exp.',
              region: 'Costa del Sol',
              image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah&backgroundColor=b6e3f4'
          };
      }

      setMessages(prev => [...prev, { 
          role: 'bot', 
          text: response,
          entity 
      }]);
      setIsLoading(false);
  };

  const currentAvatar = aiAvatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${aiName}&backgroundColor=ffdfbf`;

  return (
    <div className="relative z-50 w-full max-w-md" ref={containerRef}>
      {/* Floating Bubble Button */}
      <div 
        onClick={handleToggle}
        className={`flex items-center gap-3 px-2 py-1.5 pr-4 bg-white border border-slate-200 rounded-full shadow-lg cursor-pointer transition-all duration-300 hover:shadow-2xl hover:border-purple-300 group w-full ${isOpen ? 'ring-4 ring-purple-100 border-purple-400' : ''}`}
      >
        <div className="w-10 h-10 rounded-full bg-slate-900 border-2 border-purple-500/30 flex items-center justify-center overflow-hidden shrink-0 relative shadow-inner">
             <img src={currentAvatar} alt="AI" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
             <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/20 to-transparent"></div>
        </div>
        <div className="flex flex-col items-start mr-auto">
            <div className="flex items-center gap-2">
                <span className="text-sm font-black text-slate-800 tracking-tight group-hover:text-purple-700 transition-colors uppercase">{aiName}</span>
                <span className="text-[8px] bg-purple-600 text-white px-2 py-0.5 rounded-full font-black uppercase tracking-widest animate-pulse">Neural</span>
            </div>
        </div>
        <div className="flex items-center gap-3 text-slate-300 pl-4 border-l border-slate-100">
            <div className="flex -space-x-2">
                <div className="w-5 h-5 rounded-full border-2 border-white bg-slate-200 overflow-hidden"><img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" /></div>
                <div className="w-5 h-5 rounded-full border-2 border-white bg-slate-200 overflow-hidden"><img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka" /></div>
            </div>
            <ChevronDown size={16} className={`text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180 text-purple-600' : 'group-hover:text-slate-900'}`} />
        </div>
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div className={`absolute bottom-full left-1/2 transform -translate-x-1/2 mb-4 bg-white rounded-[2.5rem] shadow-4xl border border-slate-200 flex flex-col overflow-hidden origin-bottom transition-all duration-500 animate-in fade-in zoom-in-95 slide-in-from-bottom-4 ${isExpanded ? 'fixed inset-10 translate-x-0 left-0 w-auto h-auto mb-0 z-[100]' : 'w-[420px] h-[600px] z-50'}`}>
          
          {/* PREMIUM HEADER */}
          <div className="p-6 bg-slate-950 text-white border-b border-white/5 flex justify-between items-center shrink-0 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12"><Sparkles size={120} /></div>
            <div className="flex items-center gap-4 relative z-10">
               <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 p-0.5">
                    <img src={currentAvatar} className="w-full h-full object-cover rounded-xl" />
               </div>
               <div>
                  <h3 className="text-lg font-black uppercase tracking-tighter leading-none mb-1">{aiName}</h3>
                  <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Operational Intelligence Active</span>
                  </div>
               </div>
            </div>
            <div className="flex gap-2 relative z-10">
                <button onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded); }} className="text-slate-400 hover:text-white p-2 bg-white/5 rounded-xl transition-all">{isExpanded ? <Minimize2 size={18} /> : <Maximize2 size={18} />}</button>
                <button onClick={(e) => { e.stopPropagation(); setIsOpen(false); }} className="text-slate-400 hover:text-white p-2 bg-white/5 rounded-xl transition-all"><X size={18} /></button>
            </div>
          </div>

          {/* MESSAGE LIST */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50 scroll-smooth custom-scrollbar">
            {messages.map((m, i) => (
              <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'} space-y-3`}>
                <div className={`max-w-[90%] p-4 rounded-[1.8rem] text-sm leading-relaxed shadow-sm ${
                    m.role === 'user' 
                    ? 'bg-slate-900 text-white rounded-br-none' 
                    : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'
                }`}>
                  <div className="whitespace-pre-wrap font-medium">{m.text}</div>
                </div>

                {/* RICH ENTITY CARD */}
                {m.entity && (
                    <div className="w-full max-w-[320px] bg-white rounded-[2rem] border-2 border-purple-100 shadow-xl overflow-hidden animate-in slide-in-from-left-4 duration-500">
                        <div className="p-5 bg-gradient-to-br from-purple-50 to-white flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-white shadow-md border border-purple-100 overflow-hidden shrink-0">
                                <img src={m.entity.image} className="w-full h-full object-cover" />
                            </div>
                            <div className="min-w-0">
                                <h4 className="font-black text-slate-900 uppercase text-xs truncate tracking-tight">{m.entity.name}</h4>
                                <p className="text-[10px] text-purple-600 font-bold uppercase tracking-widest mt-0.5">{m.entity.type === 'applicant' ? 'Recruitment' : 'Patient'}</p>
                            </div>
                        </div>
                        <div className="p-5 space-y-4 pt-0">
                            <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
                                <MapPin size={12} className="text-red-500"/> {m.entity.region}
                            </div>
                            <div className="p-3 bg-slate-50 rounded-xl text-[10px] font-medium text-slate-600 leading-relaxed border border-slate-100 italic">
                                "{m.entity.details}"
                            </div>
                            <button className="w-full py-2.5 bg-slate-950 text-white rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-purple-600 transition-all shadow-lg shadow-purple-100">
                                Open Full Profile <ArrowRight size={12}/>
                            </button>
                        </div>
                    </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none shadow-sm flex gap-2 items-center">
                  <div className="w-1.5 h-1.5 bg-purple-600 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-purple-600 rounded-full animate-bounce delay-75"></div>
                  <div className="w-1.5 h-1.5 bg-purple-600 rounded-full animate-bounce delay-150"></div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* INPUT AREA */}
          <div className="p-5 bg-white border-t border-slate-100">
            <div className="flex gap-2 mb-4 overflow-x-auto no-scrollbar pb-1">
                {['Summarize Leads', 'Verify Staff', 'Policy Search'].map(chip => (
                    <button 
                        key={chip}
                        onClick={() => setInput(chip)}
                        className="px-4 py-1.5 bg-slate-100 text-slate-500 rounded-full text-[9px] font-black uppercase tracking-widest whitespace-nowrap hover:bg-purple-100 hover:text-purple-700 transition-all border border-slate-200/50"
                    >
                        {chip}
                    </button>
                ))}
            </div>
            <form onSubmit={handleSend} className="flex gap-3 items-end">
              <div className="relative flex-1 bg-slate-50 rounded-[1.8rem] border-2 border-slate-100 focus-within:ring-8 focus-within:ring-purple-500/5 focus-within:border-purple-300 transition-all group">
                  <input 
                    ref={inputRef} 
                    type="text" 
                    value={input} 
                    onChange={e => setInput(e.target.value)} 
                    placeholder="Ask operational questions..." 
                    className="w-full bg-transparent px-6 py-4 text-sm font-bold text-slate-800 focus:outline-none placeholder:text-slate-400 placeholder:font-medium" 
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-slate-300">
                    <Mic size={16} className="hover:text-purple-600 cursor-pointer transition-colors" />
                    <Paperclip size={16} className="hover:text-purple-600 cursor-pointer transition-colors" />
                  </div>
              </div>
              <button 
                type="submit" 
                disabled={isLoading || !input.trim()} 
                className="bg-purple-600 text-white p-4 rounded-2xl hover:bg-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xl shadow-purple-200 active:scale-90"
              >
                <Send size={20} />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatBot;
