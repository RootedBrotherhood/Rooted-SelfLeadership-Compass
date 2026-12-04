import React from 'react';
import { CalendarDays, Compass, Repeat, BookOpen } from 'lucide-react';
import { Language } from '../types';

export type PrimaryTab = 'today' | 'habits' | 'tree' | 'book';

interface RootedBottomBarProps {
  activeTab: PrimaryTab | 'commitments' | 'vision' | 'goals' | 'settings';
  onSelectTab: (tab: PrimaryTab) => void;
  language?: Language;
}

export const RootedBottomBar: React.FC<RootedBottomBarProps> = ({
  activeTab,
  onSelectTab,
  language = 'de',
}) => {
  const isEn = language === 'en';
  const isLv = language === 'lv';

  const items: {
    id: PrimaryTab;
    label: string;
    icon: typeof CalendarDays;
    isActive: boolean;
  }[] = [
    {
      id: 'today',
      label: isEn ? 'Today' : isLv ? 'Šodien' : 'Heute',
      icon: CalendarDays,
      isActive: activeTab === 'today',
    },
    {
      id: 'habits',
      label: isEn ? 'Routines' : isLv ? 'Rutīnas' : 'Routinen',
      icon: Repeat,
      isActive: activeTab === 'habits' || activeTab === 'commitments',
    },
    {
      id: 'tree',
      label: isEn ? 'Compass' : isLv ? 'Kompass' : 'Kompass',
      icon: Compass,
      isActive: activeTab === 'tree' || activeTab === 'goals' || activeTab === 'vision',
    },
    {
      id: 'book',
      label: isEn ? 'Learning World' : isLv ? 'Mācību pasaule' : 'Lernwelt',
      icon: BookOpen,
      isActive: activeTab === 'book',
    },
  ];

  return (
    <nav
      aria-label={isEn ? 'Primary Navigation' : isLv ? 'Galvenā navigācija' : 'Hauptnavigation'}
      className="min-[600px]:hidden fixed bottom-0 left-0 right-0 z-30 border-t px-3 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
        boxShadow: 'var(--shadow-nav)',
      }}
    >
      <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={item.isActive ? 'page' : undefined}
              className="min-h-[48px] min-w-[48px] flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 transition-colors cursor-pointer select-none active:scale-95"
              style={
                item.isActive
                  ? {
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-text)',
                    }
                  : {
                      backgroundColor: 'transparent',
                      color: 'var(--text-muted)',
                    }
              }
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={item.isActive ? 2.25 : 1.75} />
              <span className="text-[11px] font-medium leading-none tracking-tight">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
