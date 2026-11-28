import React from 'react';
import {
  CalendarDays,
  Flame,
  Image as ImageIcon,
  CheckCircle2,
  Target,
  ShieldCheck,
  Calendar,
  X,
  Timer,
  Copy,
  Cloud,
  Maximize2,
  Minimize2,
  Sprout,
  Sparkles,
} from 'lucide-react';
import { Language, AppMode } from '../types';
import { getT } from '../utils/i18n';

interface RootedMobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: 'today' | 'commitments' | 'vision' | 'habits' | 'goals' | 'tree' | 'settings';
  onSelectTab: (tab: 'today' | 'commitments' | 'vision' | 'habits' | 'goals' | 'tree' | 'settings') => void;
  appMode: AppMode;
  onToggleAppMode: (mode?: AppMode) => void;
  language: Language;
  onUpdateLanguage: (lang: Language) => void;
  activeDaysCount: number;
  onOpenFocusTimer: () => void;
  onCopyNotion: () => void;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  syncKey?: string;
}

export const RootedMobileNav: React.FC<RootedMobileNavProps> = ({
  isOpen,
  onClose,
  activeTab,
  onSelectTab,
  appMode,
  onToggleAppMode,
  language,
  onUpdateLanguage,
  activeDaysCount,
  onOpenFocusTimer,
  onCopyNotion,
  syncStatus,
  syncKey = 'lasse-rooted',
}) => {
  if (!isOpen) return null;

  const t = getT(language);
  const isEn = language === 'en';
  const isLv = language === 'lv';

  const navItems = [
    { id: 'today' as const, label: t.tabToday, icon: CalendarDays },
    { id: 'commitments' as const, label: isEn ? 'Commitments' : isLv ? 'Apņemšanās' : 'Commitments', icon: Flame },
    { id: 'vision' as const, label: isEn ? 'Vision Board' : isLv ? 'Vīzijas dēlis' : 'Vision Board', icon: ImageIcon },
    { id: 'habits' as const, label: t.tabHabits, icon: CheckCircle2 },
    { id: 'goals' as const, label: t.tabGoals, icon: Target },
    { id: 'tree' as const, label: t.tabTree, icon: ShieldCheck },
    { id: 'settings' as const, label: t.tabSettings, icon: Calendar },
  ];

  const handleNavClick = (tabId: typeof activeTab) => {
    if (appMode === 'minimal') {
      onToggleAppMode('dashboard');
    }
    onSelectTab(tabId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end animate-fade-in">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <div className="relative w-[85%] max-w-sm h-full bg-[#FAF7F2] border-l border-[#DDD6C8] shadow-2xl flex flex-col z-10 overflow-y-auto">
        {/* Drawer Header */}
        <div className="p-4 border-b border-[#DDD6C8]/80 flex items-center justify-between bg-white/70">
          <div className="flex items-center gap-2">
            <span className="font-serif font-bold text-lg text-[#1C261F] tracking-tight">
              Rooted
            </span>
            <span className="text-[10px] font-medium uppercase px-2 py-0.5 rounded-full bg-[#EAF0EB] text-[#203626]">
              Game of Life
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-[#EDE8DE] text-stone-600 transition-colors cursor-pointer"
            aria-label="Menü schließen"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-5 flex-1">
          {/* 1. Modus Umschalter (Groß & Intuitiv) */}
          <div className="bg-white p-3 rounded-2xl border border-[#DDD6C8]/80 shadow-xs space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              {isEn ? 'Display Mode' : isLv ? 'Rādīšanas režīms' : 'Ansichtsmodus'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onToggleAppMode('minimal');
                  onClose();
                }}
                className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  appMode === 'minimal'
                    ? 'bg-[#2E4736] text-white shadow-xs'
                    : 'bg-[#EDE8DE]/70 hover:bg-[#DDD6C8] text-[#1C261F]'
                }`}
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Minimal</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleAppMode('dashboard');
                  onClose();
                }}
                className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  appMode === 'dashboard'
                    ? 'bg-[#2E4736] text-white shadow-xs'
                    : 'bg-[#EDE8DE]/70 hover:bg-[#DDD6C8] text-[#1C261F]'
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </button>
            </div>
          </div>

          {/* 2. Sprachauswahl DE / EN / LV */}
          <div className="bg-white p-3 rounded-2xl border border-[#DDD6C8]/80 shadow-xs space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-stone-500">
              <span>{isEn ? 'Language' : isLv ? 'Valoda' : 'Sprache'}</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { code: 'de' as const, label: 'Deutsch', flag: '🇩🇪' },
                { code: 'en' as const, label: 'English', flag: '🇬🇧' },
                { code: 'lv' as const, label: 'Latviešu', flag: '🇱🇻' },
              ].map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onUpdateLanguage(lang.code)}
                  className={`py-1.5 px-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    language === lang.code
                      ? 'bg-[#2E4736] text-white font-semibold shadow-xs'
                      : 'bg-[#EDE8DE]/60 hover:bg-[#DDD6C8] text-stone-700'
                  }`}
                >
                  <span>{lang.flag}</span>
                  <span>{lang.code.toUpperCase()}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 3. Navigation zu Bereichen */}
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 px-1">
              {isEn ? 'Areas' : isLv ? 'Sadaļas' : 'Bereiche'}
            </span>
            <div className="space-y-1 pt-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = appMode === 'dashboard' && activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#2E4736] text-white shadow-xs'
                        : 'text-[#1C261F] hover:bg-white bg-white/40'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Schnelle Aktionen */}
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 px-1">
              {isEn ? 'Quick Actions' : isLv ? 'Ātrās darbības' : 'Schnellzugriff'}
            </span>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFocusTimer();
                }}
                className="p-2.5 rounded-xl bg-white border border-[#DDD6C8]/80 text-[#2E4736] hover:bg-[#EDE8DE] text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Timer className="w-4 h-4" />
                <span>{isEn ? 'Focus Timer' : isLv ? 'Fokuss' : 'Fokus Timer'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onCopyNotion();
                }}
                className="p-2.5 rounded-xl bg-white border border-[#DDD6C8]/80 text-stone-700 hover:bg-[#EDE8DE] text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Copy className="w-4 h-4" />
                <span>{isEn ? 'Copy Notion' : isLv ? 'Kopēt Notion' : 'Notion Copy'}</span>
              </button>
            </div>
          </div>

          {/* 5. Cloud Sync & Multi-User Info */}
          <div className="bg-white p-3 rounded-2xl border border-[#DDD6C8]/80 shadow-xs space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-stone-700 flex items-center gap-1.5">
                <Cloud className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-pulse text-amber-600' : 'text-[#2E4736]'}`} />
                <span>Supabase Sync</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#EAF0EB] text-[#203626] font-medium">
                {syncStatus === 'syncing'
                  ? 'Syncing...'
                  : syncStatus === 'error'
                  ? 'Error'
                  : 'Aktiv'}
              </span>
            </div>
            <p className="text-[11px] text-stone-600">
              User-ID: <strong className="font-mono text-[#2E4736]">{syncKey}</strong>
            </p>
            <button
              type="button"
              onClick={() => {
                handleNavClick('settings');
              }}
              className="text-[11px] font-semibold text-[#2E4736] hover:underline block pt-0.5 cursor-pointer"
            >
              {isEn ? 'Change sync profile / key &rarr;' : isLv ? 'Mainīt sinhronizācijas atslēgu &rarr;' : 'Sync-Profil / Schlüssel anpassen &rarr;'}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#DDD6C8]/80 bg-white/70 text-center">
          <div className="flex items-center justify-center gap-1.5 text-xs text-stone-600">
            <Sprout className="w-3.5 h-3.5 text-emerald-800" />
            <span>
              {activeDaysCount} {activeDaysCount === 1 ? 'Tag' : 'Tage'} verwurzelt
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
