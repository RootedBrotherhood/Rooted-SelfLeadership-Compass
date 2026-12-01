import React from 'react';
import {
  CalendarDays,
  Flame,
  CheckCircle2,
  Target,
  Calendar,
  Compass,
  X,
  Timer,
  Copy,
  Cloud,
  Maximize2,
  Minimize2,
  Sprout,
  BookOpen,
} from 'lucide-react';
import { Language, AppMode } from '../types';
import { getT } from '../utils/i18n';

interface RootedMobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab: 'today' | 'commitments' | 'vision' | 'habits' | 'goals' | 'tree' | 'book' | 'settings';
  onSelectTab: (tab: 'today' | 'commitments' | 'vision' | 'habits' | 'goals' | 'tree' | 'book' | 'settings') => void;
  appMode: AppMode;
  onToggleAppMode: (mode?: AppMode) => void;
  language: Language;
  onUpdateLanguage?: (lang: Language) => void;
  activeDaysCount: number;
  onOpenFocusTimer: () => void;
  onCopyNotion: () => void;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  syncKey?: string;
  userEmail?: string;
  onOpenAuthModal?: () => void;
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
  syncKey = '',
  userEmail,
  onOpenAuthModal,
}) => {
  if (!isOpen) return null;

  const t = getT(language);
  const isEn = language === 'en';
  const isLv = language === 'lv';

  const navItems = [
    { id: 'today' as const, label: t.tabToday, icon: CalendarDays },
    { id: 'habits' as const, label: t.tabHabits, icon: CheckCircle2 },
    { id: 'goals' as const, label: t.tabGoals, icon: Target },
    { id: 'tree' as const, label: t.tabTree, icon: Compass },
    { id: 'book' as const, label: isEn ? 'Book & Audio' : isLv ? 'Grāmata un audio' : 'Buch & Hörbuch', icon: BookOpen },
    { id: 'commitments' as const, label: isEn ? 'Daily Commitments' : isLv ? 'Apņemšanās' : 'Commitments & Fokus', icon: Flame },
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
            aria-label={isEn ? 'Close menu' : isLv ? 'Aizvērt izvēlni' : 'Menü schließen'}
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
          <div className="bg-white p-3 rounded-2xl border border-[#DDD6C8]/80 shadow-xs space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-stone-700 flex items-center gap-1.5">
                <Cloud className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-pulse text-amber-600' : 'text-[#2E4736]'}`} />
                <span>Supabase Sync</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSelectTab('settings');
                }}
                className={`text-[10px] px-2 py-0.5 rounded-full font-medium transition-colors cursor-pointer ${
                  syncStatus === 'syncing'
                    ? 'bg-amber-100 text-amber-800'
                    : syncStatus === 'error'
                    ? 'bg-amber-200 text-amber-900 hover:bg-amber-300'
                    : 'bg-[#EAF0EB] text-[#203626]'
                }`}
                title={isEn ? 'Click for cloud settings & SQL setup' : isLv ? 'Klikšķiniet mākoņa iestatījumiem un SQL' : 'Klicken für Cloud-Einstellungen & SQL-Setup'}
              >
                {syncStatus === 'syncing'
                  ? isEn ? 'Syncing...' : isLv ? 'Sinhronizē...' : 'Syncing...'
                  : syncStatus === 'error'
                  ? isEn ? 'Setup needed ⚠️' : isLv ? 'Nepieciešama iestatīšana ⚠️' : 'Setup nötig ⚠️'
                  : isEn ? 'Active' : isLv ? 'Aktīvs' : 'Aktiv'}
              </button>
            </div>

            {syncStatus === 'error' && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSelectTab('settings');
                }}
                className="w-full text-left p-2 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 hover:bg-amber-100 transition-colors cursor-pointer"
              >
                <div className="font-semibold flex items-center justify-between">
                  <span>{isEn ? 'Supabase permission missing (42501)' : isLv ? 'Trūkst Supabase atļaujas (42501)' : 'Supabase-Berechtigung fehlt (42501)'}</span>
                  <span className="text-[10px] underline">{isEn ? 'Show fix →' : isLv ? 'Rādīt risinājumu →' : 'Fix anzeigen →'}</span>
                </div>
                <div className="text-[10px] text-amber-800 mt-0.5">
                  {isEn
                    ? 'Run the 1-click SQL script in the Supabase Editor to allow read & write access.'
                    : isLv
                    ? 'Palaidiet 1-klikšķa SQL skriptu Supabase redaktorā, lai atļautu piekļuvi.'
                    : 'Führe das 1-Klick SQL-Skript im Supabase Editor aus, um Lese- & Schreibzugriff zu erlauben.'}
                </div>
              </button>
            )}

            {userEmail ? (
              <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200/60 text-[11px] text-[#203626]">
                <div className="font-semibold text-emerald-900 truncate">
                  👤 {userEmail}
                </div>
                <div className="text-[10px] text-emerald-700 font-mono mt-0.5 truncate">
                  Key: {syncKey}
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-stone-600">
                User-ID: <strong className="font-mono text-[#2E4736]">{syncKey}</strong>
              </p>
            )}

            <div className="flex flex-col gap-1.5 pt-1">
              {onOpenAuthModal && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAuthModal();
                  }}
                  className="w-full text-center py-1.5 px-2 rounded-lg bg-[#2E4736] hover:bg-[#203626] text-white text-[11px] font-semibold transition-colors cursor-pointer"
                >
                  {userEmail
                    ? (isEn ? 'Manage Account / Switch' : isLv ? 'Pārvaldīt kontu' : 'Account wechseln / verwalten')
                    : (isEn ? 'Login / Create Account' : isLv ? 'Pieslēgties / Izveidot' : 'Anmelden / Account erstellen')}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  handleNavClick('settings');
                }}
                className="text-[11px] font-semibold text-[#2E4736] hover:underline text-center cursor-pointer"
              >
                {isEn ? 'Settings & Backup &rarr;' : isLv ? 'Iestatījumi un dublējumkopija &rarr;' : 'Einstellungen & Backup &rarr;'}
              </button>
            </div>
          </div>

          {onUpdateLanguage && (
            <div className="flex items-center justify-center gap-1.5 pt-2">
              {(['de', 'en', 'lv'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onUpdateLanguage(lang)}
                  className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                    language === lang
                      ? 'bg-[#2E4736] text-white shadow-xs'
                      : 'bg-stone-200/80 text-stone-600 hover:bg-stone-300'
                  }`}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>
          )}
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
