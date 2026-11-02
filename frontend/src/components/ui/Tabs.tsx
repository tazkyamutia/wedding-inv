import React from 'react';

export interface TabItem {
  id: string;
  label: string;
  count?: number;
}

export interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  ariaLabel?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  items,
  activeId,
  onChange,
  ariaLabel = 'Navigasi tab',
}) => {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-ivory-dark border border-border-warm overflow-x-auto max-w-full"
    >
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={[
              'min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-clay',
              active
                ? 'bg-surface text-ink shadow-[var(--shadow-soft)]'
                : 'text-ink-muted hover:text-ink',
            ].join(' ')}
          >
            <span>{item.label}</span>
            {typeof item.count === 'number' && (
              <span className="ml-2 text-xs text-ink-muted tabular-nums">({item.count})</span>
            )}
          </button>
        );
      })}
    </div>
  );
};
