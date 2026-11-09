import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface AccordionItemData {
  id: string;
   pertanyaan: string;
  jawaban: React.ReactNode;
}

export interface AccordionProps {
  items: AccordionItemData[];
  defaultOpenId?: string;
}

export const Accordion: React.FC<AccordionProps> = ({ items, defaultOpenId }) => {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId || items[0]?.id || null);

  return (
    <div className="divide-y divide-border-warm border-t border-b border-border-warm">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="py-2">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="w-full min-h-[48px] py-3 flex items-center justify-between gap-4 text-left text-[13px] sm:text-sm font-medium text-ink hover:text-rose-clay transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-clay rounded-xl"
            >
              <span>{item.pertanyaan}</span>
              <ChevronDown
                className={`w-5 h-5 text-ink-muted shrink-0 transition-transform duration-200 ${
                  isOpen ? 'rotate-180 text-rose-clay' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div className="pb-4 pr-8 text-sm text-ink-muted leading-relaxed">
                {item.jawaban}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
