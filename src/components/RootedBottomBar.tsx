import React from 'react';
import { CalendarDays, Compass, BookOpen, Repeat } from 'lucide-react';
import { Language } from '../types';
import { PrimaryTab } from '../utils/compassNavigation';

interface RootedBottomBarProps {
  activeTab: PrimaryTab | 'settings';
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
      isActive: activeTab === 'habits',
    },
    {
      id: 'tree',
      label: 'Kompass',
      icon: Compass,
      isActive: activeTab === 'tree',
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
      className="rc-tabbar"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTab(item.id)}
            aria-current={item.isActive ? 'page' : undefined}
            className="rc-tab"
          >
            <Icon className="rc-icon" strokeWidth={1.5} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
