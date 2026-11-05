import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  children,
  footer,
  maxWidth = 'md',
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const maxWidthClass = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
  }[maxWidth];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`bg-[#FFFFFF] border border-[#E8DFD8] rounded-3xl w-full ${maxWidthClass} shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200`}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E8DFD8] flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {icon && (
              <div className="p-2.5 rounded-2xl bg-[#FAF4EF] text-[#C98A8A] shrink-0">
                {icon}
              </div>
            )}
            <div>
              <h3 className="font-['Cormorant_Garamond'] text-xl font-semibold text-[#300715] tracking-tight">
                {title}
              </h3>
              {subtitle && (
                <p className="text-xs text-[#737370] mt-0.5 leading-snug">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-stone-400 hover:text-[#2B2B2B] hover:bg-[#FAF4EF] transition-colors cursor-pointer"
            aria-label="Tutup jendela modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body content */}
        <div className="px-6 py-5 overflow-y-auto flex-1 text-sm text-[#4A4A48]">
          {children}
        </div>

        {/* Footer actions */}
        {footer && (
          <div className="px-6 py-4 bg-[#FAF4EF]/60 border-t border-[#E8DFD8] flex items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
