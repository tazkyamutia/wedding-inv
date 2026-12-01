import React from 'react';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';

interface Props {
  collapsed: boolean;
  onToggle: () => void;
}

/** Tombol di header (desktop) untuk melipat / membuka sidebar seperti laci. */
export const SidebarToggle: React.FC<Props> = ({ collapsed, onToggle }) => (
  <button
    type="button"
    onClick={onToggle}
    aria-label={collapsed ? 'Buka sidebar' : 'Lipat sidebar'}
    aria-expanded={!collapsed}
    title={collapsed ? 'Buka sidebar' : 'Lipat sidebar'}
    className="hidden lg:flex h-10 w-10 rounded-xl border border-[#EBE0D3] items-center justify-center text-[#3B2418] hover:bg-[#FCF6EE] cursor-pointer"
  >
    {collapsed ? <PanelLeftOpen className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
  </button>
);
