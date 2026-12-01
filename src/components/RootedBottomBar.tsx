import React from 'react';
import {
  CalendarDays,
  Compass,
  Repeat,
  Target,
  Menu,
} from 'lucide-react';
import { Language, AppMode } from '../types';

interface RootedBottomBarProps {
  activeTab: 'today' | 'commitments' | 'vision' | 'habits' | 'goals' | 'tree' | 'book' | 'settings';
  appMode: AppMode;
  onSelectTab: (tab: 'today' | 'commitments' | 'vision' | 'habits' | 'goals' | 'tree' | 'book' | 'settings') => void;
  onOpenMobileNav: () => void;
  language?: Language;
}

export const RootedBottomBar: React.FC<RootedBottomBarProps> = ({
  activeTab,
  appMode,
  onSelectTab,
  onOpenMobileNav,
  language = 'de',
}) => {
  const isEn = language === 'en';
  const isLv = language === 'lv';

  const items = [
    {
      id: 'today' as const,
      label: isEn ? 'Today' : isLv ? 'Šodien' : 'Heute',
      icon: CalendarDays,
      isActive: (tab: string, mode: AppMode) => (mode === 'minimal' || tab === 'today'),
      onClick: () => onSelectTab('today'),
    },
    {
      id: 'habits' as const,
      label: isEn ? 'Routines' : isLv ? 'Rutīnas' : 'Routinen',
      icon: Repeat,
      isActive: (tab: string, mode: AppMode) => mode === 'dashboard' && (tab === 'habits' || tab === 'commitments'),
      onClick: () => onSelectTab('habits'),
    },
    {
      id: 'goals' as const,
      label: isEn ? 'Goals & Vision' : isLv ? 'Mērķi' : 'Ziele',
      icon: Target,
      isActive: (tab: string, mode: AppMode) => mode === 'dashboard' && (tab === 'goals' || tab === 'vision'),
      onClick: () => onSelectTab('goals'),
    },
    {
      id: 'tree' as const,
      label: isEn ? 'Compass' : isLv ? 'Kompass' : 'Kompass',
      icon: Compass,
      isActive: (tab: string, mode: AppMode) => mode === 'dashboard' && tab === 'tree',
      onClick: () => onSelectTab('tree'),
    },
    {
      id: 'menu' as const,
      label: isEn ? 'Menu' : isLv ? 'Izvēlne' : 'Menü',
      icon: Menu,
      isActive: (tab: string, mode: AppMode) => mode === 'dashboard' && tab === 'settings',
      onClick: onOpenMobileNav,
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation Bar"
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-md border-t border-[#DDD6C8] px-2 pt-1.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.04)]"
    >
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {items.map((item) => {
          const active = item.isActive(activeTab, appMode);
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition-all cursor-pointer select-none active:scale-95 ${
                active
                  ? 'text-[#2E4736] font-bold'
                  : 'text-stone-500 hover:text-stone-800 font-medium'
              }`}
            >
              <div
                className={`p-1 rounded-lg transition-all ${
                  active ? 'bg-[#EAF0EB] text-[#2E4736]' : 'text-stone-500'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-[10px] tracking-tight mt-0.5 leading-none">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
