import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export interface AccordionItem {
  id: string;
  title: string;
  icon?: React.ReactNode;
  badge?: string;
  content: React.ReactNode;
}

interface AccordionProps {
  items: AccordionItem[];
  allowMultiple?: boolean;
  defaultOpenIds?: string[];
  className?: string;
}

export const Accordion: React.FC<AccordionProps> = ({
  items,
  allowMultiple = false,
  defaultOpenIds = [],
  className = '',
}) => {
  const [openIds, setOpenIds] = useState<string[]>(defaultOpenIds);

  const toggleItem = (id: string) => {
    if (allowMultiple) {
      setOpenIds(prev =>
        prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
      );
    } else {
      setOpenIds(prev => (prev.includes(id) ? [] : [id]));
    }
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {items.map(item => {
        const isOpen = openIds.includes(item.id);

        return (
          <div
            key={item.id}
            className={`rounded-2xl transition-all duration-300 overflow-hidden ${
              isOpen
                ? 'bg-[#FFFFFF] border border-[#3B2418]/60 shadow-xs ring-1 ring-[#3B2418]/10'
                : 'bg-[#FFFFFF] border border-[#EBE0D3]/80 hover:border-[#3B2418]/30 shadow-2xs'
            }`}
          >
            <button
              type="button"
              onClick={() => toggleItem(item.id)}
              className="w-full px-5 py-3.5 flex items-center justify-between text-left cursor-pointer min-h-[48px]"
              aria-expanded={isOpen}
            >
              <div className="flex items-center gap-3">
                {item.icon && (
                  <div className={`p-1.5 rounded-xl transition-colors ${
                    isOpen ? 'bg-[#FCF6EE] text-[#3B2418]' : 'bg-[#FFFDF9] text-[#7A6455]'
                  }`}>
                    {item.icon}
                  </div>
                )}
                <div>
                  <h4 className="text-[13px] sm:text-sm font-medium text-[#2B1A11]">
                    {item.title}
                  </h4>
                  {item.badge && (
                    <span className="text-[11px] sm:text-[9.5px] font-medium text-[#3B2418] bg-[#FCF6EE] px-2 py-0.5 rounded-full inline-block mt-0.5 border border-[#EBE0D3]">
                      {item.badge}
                    </span>
                  )}
                </div>
              </div>

              <div className={`p-1.5 rounded-full transition-transform duration-300 ${
                isOpen ? 'rotate-180 text-[#3B2418]' : 'text-[#7A6455]'
              }`}>
                <ChevronDown className="w-4 h-4" />
              </div>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  key="content"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-4 pt-3 text-[13px] text-[#7A6455] border-t border-[#EBE0D3] leading-relaxed">
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};
