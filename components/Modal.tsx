
import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  noPadding?: boolean;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, size = 'md', noPadding = false }) => {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'md:max-w-sm',
    md: 'md:max-w-lg',
    lg: 'md:max-w-2xl',
    xl: 'md:max-w-4xl',
    '2xl': 'md:max-w-6xl',
    full: 'md:max-w-[95vw]'
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center bg-slate-900/60 backdrop-blur-sm md:p-4 animate-in fade-in duration-200">
      <div 
        ref={modalRef}
        className={`bg-white w-full h-[100dvh] md:h-auto md:rounded-xl shadow-2xl flex flex-col max-h-[100dvh] md:max-h-[90vh] animate-in slide-in-from-bottom-10 md:zoom-in-95 duration-200 ${sizeClasses[size]} overflow-hidden`}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex justify-between items-center p-4 border-b border-slate-100 shrink-0 bg-white z-10 pt-safe-top md:pt-4">
          <h3 className="text-lg font-bold text-slate-800 line-clamp-1">{title}</h3>
          <button 
            onClick={onClose} 
            className="p-2 -mr-2 md:mr-0 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600 active:bg-slate-200"
          >
            <X size={24} />
          </button>
        </div>
        <div className={`overflow-y-auto custom-scrollbar flex-1 flex flex-col ${noPadding ? 'p-0' : 'p-4 md:p-6'} pb-safe-bottom`}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
