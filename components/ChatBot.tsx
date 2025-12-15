
import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot, Sparkles, Maximize2, Minimize2, ChevronDown, Search, Paperclip, Mic } from 'lucide-react';
import { geminiService } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';

const ChatBot: React.FC = () => {
  const { t, language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [aiName, setAiName] = useState('Daisy');
  const [aiAvatar, setAiAvatar] = useState('');
  const [messages, setMessages] = useState<{role: 'user' | 'bot', text: string}[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const loadSettings = () => {
      const storedName = localStorage.getItem('aiName') || 'Daisy';
      setAiName(storedName);
      
      const storedAvatar = localStorage.getItem('aiAvatar');
      // Use stored avatar if available (base64 or URL), otherwise default to DiceBear
      const defaultAvatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${storedName}&backgroundColor=ffdfbf`;
      setAiAvatar(storedAvatar || defaultAvatar);
  };

  useEffect(() => {
      loadSettings();
      // Initialize with localized greeting
      const greeting = language === 'es' 
        ? `¡Hola! Soy ${localStorage.getItem('aiName') || 'Daisy'} 🌼. ¿Cómo puedo ayudarte hoy con las operaciones?`
        : `Hello! I am ${localStorage.getItem('aiName') || 'Daisy'} 🌼. How can I help you with your care operations today?`;
      
      setMessages([{ role: 'bot', text: greeting }]);

      const handleSettingsChange = () => loadSettings();
      window.addEventListener('ai-settings-changed', handleSettingsChange);
      
      // Close dropdown when clicking outside
      const handleClickOutside = (event: MouseEvent) => {
          if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
              setIsOpen(false);
          }
      };
      document.addEventListener('mousedown', handleClickOutside);
      
      return () => {
          window.removeEventListener('ai-settings-changed', handleSettingsChange);
          document.removeEventListener('mousedown', handleClickOutside);
      };
  }, [language]); // Reload greeting on language change

  useEffect(() => {
      if (isOpen && bottomRef.current) {
          bottomRef.current.scrollIntoView({ behavior: 'smooth' });
      }
      if (isOpen && inputRef.current) {
          inputRef.current.focus();
      }
  }, [messages, isOpen]);

  const handleToggle = () => {
      setIsOpen(!isOpen);
  };

  const handleSend = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!input.trim()) return;

      const userMsg = input;
      setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
      setInput('');
      setIsLoading(true);

      const response = await geminiService.chat(userMsg, language);
      setMessages(prev => [...prev, { role: 'bot', text: response }]);
      setIsLoading(false);
  };

  return (
    <div className="relative z-50 w-full max-w-md" ref={containerRef}>
      {/* STATIC HEADER WIDGET (Not Floating) */}
      <div 
        onClick={handleToggle}
        className={`
            flex items-center gap-3 px-2 py-1.5 pr-4 bg-white border border-slate-200 rounded-full shadow-sm 
            cursor-pointer transition-all duration-200 hover:shadow-md hover:border-purple-300 group w-full
            ${isOpen ? 'ring-2 ring-purple-100 border-purple-400' : ''}
        `}
      >
        <div className="w-8 h-8 rounded-full bg-amber-50 border border-amber-100 flex items-center justify-center overflow-hidden shrink-0 relative">
             <img 
               src={aiAvatar} 
               alt="AI" 
               className="w-full h-full object-cover"
               onError={(e) => { e.currentTarget.src = `https://api.dicebear.com/7.x/bottts/svg?seed=${aiName}&backgroundColor=ffdfbf` }}
             />
        </div>
        
        <div className="flex flex-col items-start mr-auto">
            <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-700 group-hover:text-purple-700 transition-colors">
                    {aiName}
                </span>
                <span className="text-[10px] bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded font-bold uppercase">AI</span>
            </div>
        </div>
        
        <div className="flex items-center gap-2 text-slate-300 pl-2 border-l border-slate-100">
            <span className="text-xs font-medium text-slate-400 hidden sm:block truncate max-w-[100px]">{t('ai.chat_placeholder')}</span>
            <ChevronDown size={14} className={`text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-purple-500' : 'group-hover:text-slate-500'}`} />
        </div>
      </div>

      {/* DROPDOWN CHAT WINDOW */}
      {isOpen && (
        <div 
            className={`
            absolute top-full left-1/2 transform -translate-x-1/2 mt-3 bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden
            origin-top transition-all duration-200 animate-in fade-in zoom-in-95
            ${isExpanded ? 'fixed inset-10 translate-x-0 left-0 w-auto h-auto mt-0 z-[100]' : 'w-[400px] h-[550px] z-50'}
        `}>
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-slate-50 to-white border-b border-slate-100 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-2">
               <Bot size={16} className="text-purple-600" />
               <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">{t('ai.title')}</span>
            </div>
            <div className="flex gap-1">
                <button 
                    onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded); }}
                    className="text-slate-400 hover:text-purple-600 p-1.5 rounded-lg hover:bg-purple-50 transition-colors"
                >
                    {isExpanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                </button>
                <button 
                    onClick={(e) => { e.stopPropagation(); setIsOpen(false); }}
                    className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                >
                    <X size={16} />
                </button>
            </div>
          </div>
          
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30 scroll-smooth custom-scrollbar">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  m.role === 'user' 
                    ? 'bg-slate-800 text-white rounded-tr-none' 
                    : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none'
                }`}>
                  {m.role === 'bot' && (
                      <div className="flex items-center gap-1.5 mb-1 opacity-60 text-[10px] font-bold uppercase tracking-wider">
                          {aiName}
                      </div>
                  )}
                  <div className="whitespace-pre-wrap">{m.text}</div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 p-3 rounded-2xl rounded-tl-none shadow-sm flex gap-1.5 items-center">
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce delay-75"></div>
                  <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce delay-150"></div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="p-3 border-t border-slate-100 bg-white flex gap-2 items-end">
            <div className="relative flex-1 bg-slate-50 rounded-xl border border-slate-200 focus-within:ring-2 focus-within:ring-purple-100 focus-within:border-purple-300 transition-all">
                <input 
                  ref={inputRef}
                  type="text" 
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder={t('ai.chat_placeholder')}
                  className="w-full bg-transparent px-4 py-3 text-sm focus:outline-none"
                />
            </div>
            <button 
              type="submit" 
              disabled={isLoading || !input.trim()}
              className="bg-purple-600 text-white p-3 rounded-xl hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ChatBot;
