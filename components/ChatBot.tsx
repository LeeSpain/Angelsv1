
import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot, Sparkles, Maximize2, Minimize2, GripVertical } from 'lucide-react';
import { geminiService } from '../services/geminiService';

const ChatBot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [aiName, setAiName] = useState('Daisy');
  const [aiAvatar, setAiAvatar] = useState('');
  const [messages, setMessages] = useState<{role: 'user' | 'bot', text: string}[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Draggable State
  const [position, setPosition] = useState({ x: window.innerWidth - 120, y: 100 });
  const [isDragging, setIsDragging] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });
  const hasMoved = useRef(false);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
      // Initial Load
      const updateSettings = () => {
          const storedName = localStorage.getItem('aiName') || 'Daisy';
          setAiName(storedName);
          // If no stored avatar, use default DiceBear logic, otherwise use stored URL
          const storedAvatar = localStorage.getItem('aiAvatar') || `https://api.dicebear.com/7.x/bottts/svg?seed=${storedName}&backgroundColor=ffdfbf`;
          setAiAvatar(storedAvatar);
      };

      updateSettings();
      setMessages([{ role: 'bot', text: `Hola! I am ${localStorage.getItem('aiName') || 'Daisy'} 🌼. How can I help you today?` }]);

      // Adjust initial position to be visible
      setPosition({ x: window.innerWidth - 140, y: 96 });

      // Listen for changes from Admin Panel
      window.addEventListener('ai-settings-changed', updateSettings);
      return () => window.removeEventListener('ai-settings-changed', updateSettings);
  }, []);

  useEffect(() => {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  // --- DRAG HANDLERS ---
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
        if (!isDragging) return;
        e.preventDefault();
        hasMoved.current = true;
        
        const newX = e.clientX - dragOffset.current.x;
        const newY = e.clientY - dragOffset.current.y;

        // Simple boundary checks
        const maxX = window.innerWidth - 60;
        const maxY = window.innerHeight - 60;
        
        setPosition({
            x: Math.min(Math.max(0, newX), maxX),
            y: Math.min(Math.max(0, newY), maxY)
        });
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    if (isDragging) {
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging]);

  const handleMouseDown = (e: React.MouseEvent) => {
      // Only allow drag from the container, not buttons inside if open
      setIsDragging(true);
      hasMoved.current = false;
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      dragOffset.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
      };
  };

  const handleToggle = (e: React.MouseEvent) => {
      if (!hasMoved.current) {
          setIsOpen(!isOpen);
      }
  };

  const handleSend = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!input.trim()) return;

      const userMsg = input;
      setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
      setInput('');
      setIsLoading(true);

      const response = await geminiService.chat(userMsg);
      setMessages(prev => [...prev, { role: 'bot', text: response }]);
      setIsLoading(false);
  };

  // Calculate Window Position relative to button (to prevent off-screen)
  const getWindowStyle = () => {
      if (isExpanded) return {}; // Full screen / Large mode styles handles via class
      
      // Default to opening to the left and down, unless too close to edges
      const isRightSide = position.x > window.innerWidth / 2;
      const isBottomSide = position.y > window.innerHeight / 2;

      return {
          top: isBottomSide ? 'auto' : position.y + 60,
          bottom: isBottomSide ? window.innerHeight - position.y : 'auto',
          left: isRightSide ? 'auto' : position.x,
          right: isRightSide ? window.innerWidth - position.x - 50 : 'auto',
      };
  };

  return (
    <>
      {/* Draggable Trigger Pill */}
      <div 
        onMouseDown={handleMouseDown}
        onClick={handleToggle}
        style={{ left: position.x, top: position.y }}
        className={`fixed z-50 flex items-center gap-3 p-1.5 rounded-full shadow-xl transition-shadow duration-200 cursor-move select-none
          ${isOpen ? 'bg-white pr-1.5 border-slate-200' : 'bg-slate-900 hover:bg-slate-800 pr-5 border-transparent'}
          border group
        `}
        title="Drag to move, Click to chat"
      >
        <div className="relative shrink-0 pointer-events-none">
          <div className="w-11 h-11 rounded-full flex items-center justify-center shadow-inner border-2 border-white overflow-hidden bg-amber-100">
             <img 
               src={aiAvatar} 
               alt="AI Avatar" 
               className="w-full h-full object-cover"
               onError={(e) => { e.currentTarget.src = `https://api.dicebear.com/7.x/bottts/svg?seed=${aiName}&backgroundColor=ffdfbf` }}
             />
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 text-sm filter drop-shadow-sm">🌼</span>
          <span className="absolute top-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
        </div>
        
        {!isOpen && (
          <div className="text-left text-white pointer-events-none">
              <div className="text-sm font-bold leading-none mb-0.5">{aiName}</div>
              <div className="text-[10px] text-slate-300 leading-none font-medium">AI Assistant</div>
          </div>
        )}
        
        {isOpen && (
           <div className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-100 text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors cursor-pointer">
              <X size={18} />
           </div>
        )}
        
        {/* Drag Handle Hint */}
        <div className="absolute -top-1 -right-1 bg-white/20 rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
             <GripVertical size={10} className="text-white" />
        </div>
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div 
            style={isExpanded ? {} : getWindowStyle()}
            className={`
            fixed z-40 bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden
            transition-all duration-300 animate-in fade-in zoom-in-95 origin-top-right
            ${isExpanded 
                ? 'top-24 right-6 bottom-6 left-6 md:left-auto md:w-[600px]' 
                : 'w-96 h-[600px] max-h-[calc(100vh-140px)]'}
        `}>
          {/* Chat Header */}
          <div 
            className="p-4 bg-gradient-to-r from-slate-900 to-slate-800 text-white flex justify-between items-center shrink-0 cursor-default"
          >
            <div className="flex items-center gap-3">
               <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center overflow-hidden border border-white/20">
                   <img 
                    src={aiAvatar} 
                    alt="AI"
                    className="w-full h-full object-cover"
                    onError={(e) => { e.currentTarget.src = `https://api.dicebear.com/7.x/bottts/svg?seed=${aiName}&backgroundColor=ffdfbf` }}
                   />
               </div>
               <div>
                   <div className="font-bold text-sm flex items-center gap-2">
                       {aiName} 
                       <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-1.5 py-0.5 rounded border border-emerald-500/30">Online</span>
                   </div>
                   <div className="text-[10px] text-slate-400">Powered by Gemini 2.5 Flash</div>
               </div>
            </div>
            <div className="flex gap-1">
                <button 
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                >
                    {isExpanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                </button>
            </div>
          </div>
          
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 scroll-smooth custom-scrollbar">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  m.role === 'user' 
                    ? 'bg-slate-800 text-white rounded-tr-none' 
                    : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none'
                }`}>
                  {m.role === 'bot' && (
                      <div className="flex items-center gap-2 mb-1 opacity-50 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          <Bot size={10} /> {aiName}
                      </div>
                  )}
                  <div className="whitespace-pre-wrap">{m.text}</div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none shadow-sm flex gap-2 items-center">
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce delay-75"></div>
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce delay-150"></div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input Area */}
          <form onSubmit={handleSend} className="p-3 border-t border-slate-200 bg-white flex gap-2">
            <div className="relative flex-1">
                <input 
                  type="text" 
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder={`Ask ${aiName} anything...`}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 pl-4 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                />
            </div>
            <button 
              type="submit" 
              disabled={isLoading || !input.trim()}
              className="bg-purple-600 text-white p-3 rounded-xl hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default ChatBot;
