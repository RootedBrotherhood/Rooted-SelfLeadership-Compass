import React, { useRef, useState } from 'react';
import {
  RootedState,
  Language,
  GoogleCalendarSettings,
  TimelineItem,
  SupabaseSettings,
  AiSettings,
} from '../types';
import {
  downloadJsonBackup,
  validateAndParseBackup,
  getSampleState,
  INITIAL_EMPTY_STATE,
  generateRandomSyncKey,
} from '../utils/storage';
import { getT } from '../utils/i18n';
import {
  requestGoogleCalendarToken,
  fetchGoogleCalendarEvents,
  parseIcsCalendarFile,
} from '../utils/googleCalendar';
import {
  testSupabaseConnection,
  uploadStateToSupabase,
  fetchStateFromSupabase,
  getEffectiveSupabaseConfig,
} from '../utils/supabaseClient';
import { getLocalDateString } from '../utils/date';
import {
  Download,
  Upload,
  RotateCcw,
  Sparkles,
  Globe,
  Key,
  Check,
  Calendar,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Link2,
  Unlink,
  RefreshCw,
  FileText,
  BookOpen,
  Shield,
  ShieldCheck,
  UserCheck,
  Cloud,
  Database,
  Copy,
  CheckCircle2,
  Bot,
  Mic,
} from 'lucide-react';

interface SettingsBackupViewProps {
  state: RootedState;
  onRestoreState: (newState: RootedState) => void;
  onUpdateLanguage: (language: Language) => void;
  onUpdateAiSettings?: (aiSettings: AiSettings) => void;
  onUpdateGoogleCalendar?: (calendarSettings: GoogleCalendarSettings) => void;
  onUpdateSupabaseSettings?: (supabaseSettings: SupabaseSettings) => void;
  onImportItems?: (items: Partial<TimelineItem>[]) => void;
  onOpenOnboarding?: () => void;
  onOpenAuthModal?: () => void;
  onSignOut?: () => void;
}

export const SettingsBackupView: React.FC<SettingsBackupViewProps> = ({
  state,
  onRestoreState,
  onUpdateLanguage,
  onUpdateAiSettings,
  onUpdateGoogleCalendar,
  onUpdateSupabaseSettings,
  onImportItems,
  onOpenOnboarding,
  onOpenAuthModal,
  onSignOut,
}) => {
  const t = getT(state.language);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const icsFileInputRef = useRef<HTMLInputElement>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    type: 'import' | 'sample' | 'reset';
    payload?: RootedState;
  } | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // KI & Whisper State
  const [aiApiKey, setAiApiKey] = useState(state.aiSettings?.apiKey || '');
  const [aiProvider, setAiProvider] = useState<'openrouter' | 'openai'>(
    state.aiSettings?.provider || 'openrouter'
  );
  const [aiModel, setAiModel] = useState(
    state.aiSettings?.model || (state.aiSettings?.provider === 'openai' ? 'gpt-4o-mini' : 'google/gemini-2.0-flash-001')
  );
  const [whisperApiKey, setWhisperApiKey] = useState(state.aiSettings?.whisperApiKey || '');
  const [whisperProvider, setWhisperProvider] = useState<'groq' | 'openai'>(
    state.aiSettings?.whisperProvider || 'groq'
  );
  const [aiSavedNotice, setAiSavedNotice] = useState(false);

  // Google Calendar State
  const [gcalClientId, setGcalClientId] = useState(state.googleCalendar?.clientId || '');
  const [gcalLoading, setGcalLoading] = useState(false);
  const [gcalAccessToken, setGcalAccessToken] = useState<string | null>(null);

  const [isCalendarInfoOpen, setIsCalendarInfoOpen] = useState(true);

  // Supabase State
  const effectiveSupabase = getEffectiveSupabaseConfig(state.supabaseSettings);
  const [supabaseUrl, setSupabaseUrl] = useState(state.supabaseSettings?.url || '');
  const [supabaseAnonKey, setSupabaseAnonKey] = useState(state.supabaseSettings?.anonKey || '');
  const [supabaseSyncKey, setSupabaseSyncKey] = useState(state.supabaseSettings?.syncKey || 'lasse-rooted');
  const [supabaseAutoSync, setSupabaseAutoSync] = useState(state.supabaseSettings?.autoSync ?? true);
  const [supabaseTesting, setSupabaseTesting] = useState(false);
  const [supabaseSyncing, setSupabaseSyncing] = useState(false);
  const [supabaseTestMsg, setSupabaseTestMsg] = useState<{ success: boolean; message: string } | null>(null);
  const [sqlCopied, setSqlCopied] = useState(false);
  const [showSqlGuide, setShowSqlGuide] = useState(false);

  const SQL_SNIPPET = `-- Rooted — Game of Life: Supabase Sync-Tabelle
CREATE TABLE IF NOT EXISTS public.rooted_sync (
    id TEXT PRIMARY KEY,
    state_data JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
ALTER TABLE public.rooted_sync ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow anon sync operations" ON public.rooted_sync;
CREATE POLICY "Allow anon sync operations" ON public.rooted_sync FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE INDEX IF NOT EXISTS idx_rooted_sync_updated_at ON public.rooted_sync (updated_at);`;

  const handleCopySql = () => {
    navigator.clipboard.writeText(SQL_SNIPPET);
    setSqlCopied(true);
    setTimeout(() => setSqlCopied(false), 2500);
  };

  const handleTestSupabaseConnection = async () => {
    setSupabaseTesting(true);
    setSupabaseTestMsg(null);
    const targetUrl = supabaseUrl.trim() || effectiveSupabase.url;
    const targetKey = supabaseAnonKey.trim() || effectiveSupabase.anonKey;
    const targetSyncKey = supabaseSyncKey.trim() || effectiveSupabase.syncKey;

    const res = await testSupabaseConnection(targetUrl, targetKey, targetSyncKey);
    setSupabaseTesting(false);
    setSupabaseTestMsg(res);

    if (res.success && onUpdateSupabaseSettings) {
      onUpdateSupabaseSettings({
        url: targetUrl,
        anonKey: targetKey,
        syncKey: targetSyncKey,
        connected: true,
        autoSync: supabaseAutoSync,
        lastSyncedAt: state.supabaseSettings?.lastSyncedAt,
      });
    }
  };

  const handleSaveSupabase = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (onUpdateSupabaseSettings) {
      onUpdateSupabaseSettings({
        url: supabaseUrl.trim() || undefined,
        anonKey: supabaseAnonKey.trim() || undefined,
        syncKey: supabaseSyncKey.trim() || 'lasse-rooted',
        connected: state.supabaseSettings?.connected || false,
        autoSync: supabaseAutoSync,
        lastSyncedAt: state.supabaseSettings?.lastSyncedAt,
      });
      setStatusMsg('Supabase-Einstellungen gespeichert.');
      setTimeout(() => setStatusMsg(null), 3000);
    }
  };

  const handleManualPush = async () => {
    setSupabaseSyncing(true);
    const res = await uploadStateToSupabase(state);
    setSupabaseSyncing(false);
    if (res.success) {
      if (onUpdateSupabaseSettings) {
        onUpdateSupabaseSettings({
          ...(state.supabaseSettings || { syncKey: 'lasse-rooted', autoSync: true }),
          connected: true,
          lastSyncedAt: res.timestamp,
        });
      }
      setStatusMsg('✅ Alle Daten erfolgreich in Supabase gesichert.');
    } else {
      setStatusMsg(`❌ Fehler: ${res.message}`);
    }
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const handleManualPull = async () => {
    if (!window.confirm('Möchtest du den Spielstand aus Supabase laden? Lokale ungespeicherte Daten werden überschrieben.')) {
      return;
    }
    setSupabaseSyncing(true);
    const res = await fetchStateFromSupabase(state.supabaseSettings);
    setSupabaseSyncing(false);
    if (res.success && res.state) {
      onRestoreState(res.state);
      setStatusMsg('✅ Daten erfolgreich aus Supabase Cloud wiederhergestellt!');
    } else {
      setStatusMsg(`❌ Fehler: ${res.message}`);
    }
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const handleExport = () => {
    downloadJsonBackup(state);
    setStatusMsg(
      state.language === 'en'
        ? 'Backup downloaded as JSON.'
        : state.language === 'lv'
        ? 'Dublējums lejupielādēts kā JSON.'
        : 'Backup erfolgreich als JSON heruntergeladen.'
    );
    setTimeout(() => setStatusMsg(null), 3000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const parsed = validateAndParseBackup(content);
      if (parsed) {
        setConfirmDialog({ type: 'import', payload: parsed });
      } else {
        alert('Die ausgewählte Datei ist kein gültiges Rooted-Backup.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmAction = () => {
    if (!confirmDialog) return;

    if (confirmDialog.type === 'import' && confirmDialog.payload) {
      onRestoreState(confirmDialog.payload);
      setStatusMsg('Backup erfolgreich wiederhergestellt.');
    } else if (confirmDialog.type === 'sample') {
      onRestoreState(getSampleState());
      setStatusMsg('Beispieldaten erfolgreich geladen.');
    } else if (confirmDialog.type === 'reset') {
      onRestoreState(INITIAL_EMPTY_STATE);
      setStatusMsg('Alle Einträge wurden zurückgesetzt.');
    }

    setConfirmDialog(null);
    setTimeout(() => setStatusMsg(null), 3000);
  };

  const handleSaveAi = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: AiSettings = {
      apiKey: aiApiKey.trim() || undefined,
      provider: aiProvider,
      model: aiModel.trim() || undefined,
      whisperApiKey: whisperApiKey.trim() || undefined,
      whisperProvider: whisperProvider,
    };
    onUpdateAiSettings?.(updated);
    setAiSavedNotice(true);
    setTimeout(() => setAiSavedNotice(false), 2500);
  };

  // Google Calendar Handlers
  const handleConnectGoogleCalendar = async () => {
    if (!gcalClientId.trim()) {
      alert('Bitte gib zuerst deine Google Client-ID ein oder nutze unten die Demo-Synchronisation.');
      return;
    }

    setGcalLoading(true);
    try {
      const token = await requestGoogleCalendarToken(gcalClientId.trim());
      setGcalAccessToken(token);
      onUpdateGoogleCalendar?.({
        clientId: gcalClientId.trim(),
        connected: true,
      });

      // Termine für heute direkt laden
      const today = getLocalDateString();
      const events = await fetchGoogleCalendarEvents(token, today);
      if (events.length > 0 && onImportItems) {
        onImportItems(events);
      }

      setStatusMsg(`Mit Google Kalender verbunden! ${events.length} Termine für heute synchronisiert.`);
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err: any) {
      console.error('Google Calendar Fehler:', err);
      alert(`Google Login Fehler: ${err.message || err}`);
    } finally {
      setGcalLoading(false);
    }
  };

  const handleDisconnectGoogleCalendar = () => {
    setGcalAccessToken(null);
    onUpdateGoogleCalendar?.({
      clientId: gcalClientId,
      connected: false,
    });
    setStatusMsg('Google Kalender-Verbindung getrennt.');
    setTimeout(() => setStatusMsg(null), 3000);
  };

  const handleSyncTodayEvents = async () => {
    if (!gcalAccessToken) {
      handleConnectGoogleCalendar();
      return;
    }

    setGcalLoading(true);
    try {
      const today = getLocalDateString();
      const events = await fetchGoogleCalendarEvents(gcalAccessToken, today);
      if (onImportItems) {
        onImportItems(events);
      }
      setStatusMsg(`${events.length} Google Kalender-Termine für heute aktualisiert.`);
      setTimeout(() => setStatusMsg(null), 3000);
    } catch (err: any) {
      alert(`Synchronisierungsfehler: ${err.message}`);
    } finally {
      setGcalLoading(false);
    }
  };

  const handleIcsFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const parsedItems = parseIcsCalendarFile(text);
      if (parsedItems.length > 0 && onImportItems) {
        onImportItems(parsedItems);
        setStatusMsg(`${parsedItems.length} Termine aus Kalenderdatei (.ics) importiert.`);
      } else {
        alert('Keine Termine in der .ics Datei gefunden.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const handleDemoCalendarSync = () => {
    const today = getLocalDateString();
    const demoEvents: Partial<TimelineItem>[] = [
      {
        id: `demo-cal-${Date.now()}-1`,
        title: 'Team Standup & Wochenfokus (Google Kalender)',
        type: 'appointment',
        date: today,
        startTime: '09:30',
        endTime: '10:00',
        notes: 'Aus Google Kalender importiert',
        isCompleted: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: `demo-cal-${Date.now()}-2`,
        title: '1:1 Coaching / Strategiegespräch (Google Kalender)',
        type: 'appointment',
        date: today,
        startTime: '14:00',
        endTime: '14:45',
        notes: 'Aus Google Kalender importiert',
        isCompleted: false,
        createdAt: new Date().toISOString(),
      },
    ];

    if (onImportItems) {
      onImportItems(demoEvents);
      setStatusMsg('2 Demo-Kalendertermine wurden in deine Tages-Timeline geladen!');
      setTimeout(() => setStatusMsg(null), 4000);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto animate-fade-in">
      {/* Kopfbereich */}
      <div className="border-b border-[#DDD6C8] pb-4">
        <h2 className="text-xl font-serif font-bold text-[#1C261F] tracking-tight">
          {t.settingsTitle}
        </h2>
        <p className="text-xs text-[#556358] mt-1">
          Passe Sprache, deinen optionalen KI-Schlüssel, Kalender-Integration und Datensicherung an.
        </p>
      </div>

      {statusMsg && (
        <div className="p-3 bg-[#EAF0EB] border border-[#BFD4C3] rounded-xl text-xs text-[#203626] font-medium flex items-center gap-2">
          <Check className="w-4 h-4 text-[#2E4736]" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* 1. Sprache */}
      <div className="rooted-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-[#2E4736]" />
          <h3 className="text-sm font-bold text-[#1C261F] font-serif">
            Sprache / Language / Valoda
          </h3>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex gap-2">
            {[
              { id: 'de', label: 'Deutsch' },
              { id: 'en', label: 'English' },
              { id: 'lv', label: 'Latviešu' },
            ].map((lang) => (
              <button
                key={lang.id}
                type="button"
                onClick={() => onUpdateLanguage(lang.id as Language)}
                className={`px-4 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                  state.language === lang.id
                    ? 'bg-[#2E4736] text-white border-[#2E4736] shadow-sm'
                    : 'bg-white text-[#556358] border-[#DDD6C8] hover:border-[#BDB3A1] hover:text-[#1C261F]'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>

          {onOpenOnboarding && (
            <button
              type="button"
              onClick={onOpenOnboarding}
              className="px-3.5 py-1.5 text-xs font-medium rounded-xl border border-[#DDD6C8] bg-white hover:bg-[#EDE8DE] text-[#2E4736] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sprout className="w-3.5 h-3.5" />
              <span>
                {state.language === 'en'
                  ? 'View Onboarding Tour'
                  : state.language === 'lv'
                  ? 'Atvērt ievadkursu'
                  : 'Onboarding-Tour ansehen'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Kalenderintegration (Google OAuth SSO + ICS-Import) */}
      <div className="rooted-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#2E4736]" />
            <h3 className="text-sm font-bold text-[#1C261F] font-serif">
              Google Kalender & Kalender-Import
            </h3>
          </div>
          {state.googleCalendar?.connected && (
            <span className="text-[11px] font-semibold bg-[#EAF0EB] text-[#203626] px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <Check className="w-3.5 h-3.5 text-[#2E4736]" /> Verbunden
            </span>
          )}
        </div>

        <p className="text-xs text-[#556358] leading-relaxed">
          Verbinde Rooted via <strong>Single Sign-On (Google OAuth 2.0)</strong>, um deine echten Google-Kalender-Termine direkt in deiner Timeline zu sehen.
        </p>

        {/* Google OAuth Client Box */}
        <div className="p-4 bg-[#FAF7F2] rounded-xl border border-[#DDD6C8] space-y-3">
          <div>
            <label className="block text-xs font-semibold text-[#556358] mb-1">
              Google Cloud OAuth Client-ID
            </label>
            <input
              type="text"
              value={gcalClientId}
              onChange={(e) => setGcalClientId(e.target.value)}
              placeholder="z.B. 123456789-abc.apps.googleusercontent.com"
              className="rooted-input w-full text-xs px-3 py-2 font-mono text-[11px]"
            />
            <p className="text-[10px] text-[#7C8B80] mt-1">
              Benötigt eine kostenlose Client-ID aus der Google Cloud Console mit autorisierter Herkunft <code className="bg-[#EDE8DE] px-1 py-0.5 rounded">{window.location.origin}</code>.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {!state.googleCalendar?.connected ? (
              <button
                type="button"
                onClick={handleConnectGoogleCalendar}
                disabled={gcalLoading}
                className="rooted-btn-primary px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
              >
                {gcalLoading ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Link2 className="w-3.5 h-3.5" />
                )}
                <span>Mit Google Kalender verbinden</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleSyncTodayEvents}
                  disabled={gcalLoading}
                  className="rooted-btn-primary px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${gcalLoading ? 'animate-spin' : ''}`} />
                  <span>Termine synchronisieren</span>
                </button>
                <button
                  type="button"
                  onClick={handleDisconnectGoogleCalendar}
                  className="px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Unlink className="w-3.5 h-3.5" />
                  <span>Trennen</span>
                </button>
              </>
            )}

            {/* Sofortige Test-Option */}
            <button
              type="button"
              onClick={handleDemoCalendarSync}
              className="px-3 py-2 text-xs font-semibold text-[#556358] bg-[#EDE8DE] hover:bg-[#E2DBD0] rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Lädt 2 Beispiel-Termine in die Timeline, um die Optik sofort zu testen"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#2E4736]" />
              <span>Demo-Kalender testen</span>
            </button>
          </div>
        </div>

        {/* Sofortiger Offline-Import via .ics Datei */}
        <div className="pt-2 border-t border-[#DDD6C8]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-xs font-semibold text-[#1C261F] flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[#556358]" />
              Offline-Kalenderdatei importieren (.ics)
            </h4>
            <p className="text-[11px] text-[#556358]">
              Exportiere eine .ics Datei aus Google, Apple oder Outlook und lade sie hier hinein.
            </p>
          </div>

          <input
            type="file"
            ref={icsFileInputRef}
            onChange={handleIcsFileChange}
            accept=".ics"
            className="hidden"
          />

          <button
            type="button"
            onClick={() => icsFileInputRef.current?.click()}
            className="px-3.5 py-1.5 text-xs font-semibold text-[#1C261F] bg-white border border-[#DDD6C8] hover:border-[#2E4736] rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer flex-shrink-0"
          >
            <Upload className="w-3.5 h-3.5 text-[#556358]" />
            <span>.ics Datei wählen</span>
          </button>
        </div>
      </div>

      {/* Notion & Wissensmanagement */}
      <div className="rooted-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#2E4736]" />
          <h3 className="text-sm font-bold text-[#1C261F] font-serif">
            Notion & Wissensmanagement: Architektur & Datenschutz
          </h3>
        </div>

        <p className="text-xs text-[#556358] leading-relaxed">
          Du nutzt Notion privat für Vision, Identität und langfristiges Journaling. Rooted ist als täglicher, handlungsorientierter Begleiter konzipiert — nicht als Duplikat deiner Notion-Datenbank.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          <div className="p-3.5 bg-[#FAF7F2] rounded-xl border border-[#DDD6C8] space-y-1.5">
            <h4 className="text-xs font-semibold text-[#1C261F] flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-[#2E4736]" /> Selektiver Import
            </h4>
            <p className="text-[11px] text-[#556358] leading-relaxed">
              Bilder und Leitsätze aus Notion werden über das <strong>Vision Board</strong> einzeln hochgeladen. Deine privaten Notion-Inhalte bleiben geschützt.
            </p>
          </div>

          <div className="p-3.5 bg-[#FAF7F2] rounded-xl border border-[#DDD6C8] space-y-1.5">
            <h4 className="text-xs font-semibold text-[#1C261F] flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5 text-[#2E4736]" /> 1-Klick Markdown-Export
            </h4>
            <p className="text-[11px] text-[#556358] leading-relaxed">
              Kopiere deinen Tag mit Check-in, erledigten YouTube-Aktionen und Reflexion sofort als sauberes Markdown in dein persönliches Notion-Tagebuch.
            </p>
          </div>

          <div className="p-3.5 bg-[#FAF7F2] rounded-xl border border-[#DDD6C8] space-y-1.5">
            <h4 className="text-xs font-semibold text-[#1C261F] flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-[#7C8B80]" /> Warum kein Auto-Sync?
            </h4>
            <p className="text-[11px] text-[#556358] leading-relaxed">
              Eine Live-Notion-API erfordert externe Token und Server. Der lokale Ansatz garantiert 100% Offline-Sicherheit ohne Fremdzugriff.
            </p>
          </div>
        </div>
      </div>

      {/* 2. KI-Begleiter (Optional) */}
      <div className="rooted-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-[#2E4736]" />
            <h3 className="text-sm font-bold text-[#1C261F] font-serif">
              {t.aiConfigTitle}
            </h3>
          </div>
          {aiApiKey ? (
            <span className="text-[11px] font-semibold bg-[#EAF0EB] text-[#203626] px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <Check className="w-3 h-3 text-[#2E4736]" /> API aktiv
            </span>
          ) : (
            <span className="text-[11px] text-[#7C8B80] bg-[#F5F2EB] px-2.5 py-0.5 rounded-full">
              Lokale Weisheit aktiv (kein Key nötig)
            </span>
          )}
        </div>

        <p className="text-xs text-[#556358] leading-relaxed">
          Rooted funktioniert vollständig lokal und privat. Wenn du deinen eigenen Key (z. B. von OpenRouter oder OpenAI) hinterlegst, formt die KI persönliche Tages-Impulse anhand deiner Werte und deines Identitätsprofils.
        </p>

        <form onSubmit={handleSaveAi} className="space-y-4 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#556358] mb-1">
                Anbieter
              </label>
              <select
                value={aiProvider}
                onChange={(e) => {
                  const p = e.target.value as 'openrouter' | 'openai';
                  setAiProvider(p);
                  if (p === 'openrouter' && !aiModel) setAiModel('google/gemini-2.0-flash-001');
                  if (p === 'openai' && !aiModel) setAiModel('gpt-4o-mini');
                }}
                className="rooted-input w-full text-xs px-3 py-2"
              >
                <option value="openrouter">OpenRouter (Empfohlen)</option>
                <option value="openai">OpenAI</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#556358] mb-1">
                Modell
              </label>
              <input
                type="text"
                value={aiModel}
                onChange={(e) => setAiModel(e.target.value)}
                placeholder="google/gemini-2.0-flash-001"
                className="rooted-input w-full text-xs px-3 py-2 font-mono text-[11px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#556358] mb-1 flex items-center gap-1">
              <Key className="w-3.5 h-3.5 text-[#556358]" /> API-Key
            </label>
            <input
              type="password"
              value={aiApiKey}
              onChange={(e) => setAiApiKey(e.target.value)}
              placeholder="sk-or-v1-... oder sk-proj-..."
              className="rooted-input w-full text-xs px-3 py-2 font-mono"
            />
            <p className="text-[11px] text-[#7C8B80] mt-1">
              Dein Key bleibt nur lokal im Speicher deines Browsers und wird niemals auf fremde Server geladen.
            </p>
          </div>

          {/* Whisper Spracherkennung (Präzises Diktat) */}
          <div className="pt-4 border-t border-[#DDD6C8]/60 space-y-3">
            <div className="flex items-center gap-2">
              <Mic className="w-4 h-4 text-[#2E4736]" />
              <h4 className="text-xs font-bold text-[#1C261F]">
                Sprachaufnahme & Whisper-Transkription
              </h4>
            </div>
            <p className="text-[11px] text-[#556358] leading-relaxed">
              Standard-Browser-Diktat bricht oft ab oder macht Fehler. Mit <strong>Whisper</strong> werden Audionotizen per Mikrofon aufgenommen und fehlerfrei transkribiert.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#556358] mb-1">
                  Whisper Anbieter
                </label>
                <select
                  value={whisperProvider}
                  onChange={(e) => setWhisperProvider(e.target.value as 'groq' | 'openai')}
                  className="rooted-input w-full text-xs px-3 py-2"
                >
                  <option value="groq">Groq Whisper (Empfohlen, ultraschnell, ~$0.0007/min)</option>
                  <option value="openai">OpenAI Whisper (whisper-1, ~$0.006/min)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#556358] mb-1">
                  Whisper API-Key (Groq oder OpenAI)
                </label>
                <input
                  type="password"
                  value={whisperApiKey}
                  onChange={(e) => setWhisperApiKey(e.target.value)}
                  placeholder="gsk_... oder sk-..."
                  className="rooted-input w-full text-xs px-3 py-2 font-mono text-[11px]"
                />
              </div>
            </div>
            <p className="text-[10px] text-[#7C8B80]">
              Tipp: Ein kostenloser API-Key bei <a href="https://console.groq.com" target="_blank" rel="noreferrer" className="underline font-medium text-[#2E4736]">Groq Console</a> liefert sofortige Transkriptionen in Echtzeit.
            </p>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="rooted-btn-primary px-4 py-2 text-xs cursor-pointer shadow-sm"
            >
              {aiSavedNotice ? (
                <span className="flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> Gespeichert
                </span>
              ) : (
                'KI- & Spracheinstellungen speichern'
              )}
            </button>
          </div>
        </form>
      </div>

      {/* 3. Supabase Cloud-Synchronisation (Multi-Device: Mac + iPhone) */}
      <div className="rooted-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cloud className="w-4 h-4 text-[#2E4736]" />
            <h3 className="text-sm font-bold text-[#1C261F] font-serif">
              Supabase Cloud-Synchronisation (Mac & iPhone)
            </h3>
          </div>
          {state.supabaseSettings?.connected ? (
            <span className="text-[11px] font-semibold bg-[#EAF0EB] text-[#203626] px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2E4736]" /> Cloud Aktiv
            </span>
          ) : (
            <span className="text-[11px] font-medium bg-[#EDE8DE] text-[#556358] px-2.5 py-0.5 rounded-full">
              Lokal (Nicht verbunden)
            </span>
          )}
        </div>

        <p className="text-xs text-[#556358] leading-relaxed">
          Sichere deine Daten in deiner eigenen <strong>kostenlosen Supabase-Cloud</strong>. So synchronisiert sich Rooted automatisch zwischen deinem Mac und deinem iPhone (PWA/Browser), ohne dass Daten durch Cache-Löschungen verloren gehen können.
        </p>

        {/* Account & Multi-User Status */}
        <div className="p-4 bg-white rounded-2xl border border-[#DDD6C8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EAF0EB] text-[#2E4736] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-[#1C261F]">
                {state.supabaseSettings?.userEmail
                  ? `Angemeldet als ${state.supabaseSettings.userEmail}`
                  : 'Lokaler Modus (Kein Account)'}
              </div>
              <div className="text-[11px] text-[#556358]">
                {state.supabaseSettings?.userEmail
                  ? 'Deine Daten sind an deinen Account gekoppelt und synchronisieren automatisch.'
                  : 'Erstelle einen Account oder melde dich an, um deinen Stand isoliert auf allen Geräten zu synchronisieren.'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {state.supabaseSettings?.userEmail ? (
              <button
                type="button"
                onClick={onSignOut}
                className="px-3.5 py-1.5 text-xs font-medium text-stone-700 bg-[#EDE8DE] hover:bg-[#DDD6C8] rounded-xl transition-colors cursor-pointer"
              >
                Abmelden
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="px-4 py-2 text-xs font-bold text-white bg-[#2E4736] hover:bg-[#203626] rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Key className="w-3.5 h-3.5" />
                <span>Anmelden / Account erstellen</span>
              </button>
            )}
          </div>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSaveSupabase} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#556358] mb-1">
                Supabase Projekt-URL
              </label>
              <input
                type="text"
                value={supabaseUrl}
                onChange={(e) => setSupabaseUrl(e.target.value)}
                placeholder="https://xyzproject.supabase.co"
                className="rooted-input w-full text-xs px-3 py-2 font-mono text-[11px]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#556358] mb-1">
                Supabase Anon / Public Key
              </label>
              <input
                type="password"
                value={supabaseAnonKey}
                onChange={(e) => setSupabaseAnonKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
                className="rooted-input w-full text-xs px-3 py-2 font-mono text-[11px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-[#556358]">
                  Persönlicher Sync-Schlüssel (Spielstand-ID)
                </label>
                <button
                  type="button"
                  onClick={() => setSupabaseSyncKey(generateRandomSyncKey())}
                  className="text-[10px] text-[#2E4736] hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                  title="Neue zufällige Spieler-ID für isolierten Cloud-Speicherstand erstellen"
                >
                  <Sparkles className="w-3 h-3 text-[#2E4736]" />
                  <span>Neue ID würfeln</span>
                </button>
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={supabaseSyncKey}
                  onChange={(e) => setSupabaseSyncKey(e.target.value)}
                  placeholder="lasse-rooted"
                  className="rooted-input flex-1 text-xs px-3 py-2 font-mono text-[11px]"
                />
                {supabaseSyncKey !== 'lasse-rooted' && (
                  <button
                    type="button"
                    onClick={() => setSupabaseSyncKey('lasse-rooted')}
                    className="px-2.5 py-1 text-[11px] font-medium text-[#556358] bg-[#EDE8DE] hover:bg-[#DDD6C8] rounded-xl transition-colors cursor-pointer shrink-0"
                    title="Auf Standard 'lasse-rooted' zurücksetzen"
                  >
                    Lasse
                  </button>
                )}
              </div>
              <p className="text-[10px] text-[#7C8B80] mt-1 leading-normal">
                💡 <strong>Multi-Device:</strong> Nutze auf Mac und iPhone dieselbe ID (z.B. <code className="bg-[#EDE8DE] px-1 rounded">lasse-rooted</code>), um deinen Stand zu teilen. 
                Für andere Nutzer eine neue ID würfeln, damit deren Daten getrennt bleiben.
              </p>
            </div>

            <div className="pt-2">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={supabaseAutoSync}
                  onChange={(e) => setSupabaseAutoSync(e.target.checked)}
                  className="rounded border-[#BDB3A1] text-[#2E4736] focus:ring-[#2E4736] w-4 h-4 cursor-pointer"
                />
                <span className="text-xs text-[#1C261F] font-medium">
                  Auto-Sync: Änderungen im Hintergrund sichern
                </span>
              </label>
              {state.supabaseSettings?.lastSyncedAt && (
                <p className="text-[10px] text-[#7C8B80] mt-1">
                  Letzter Cloud-Sync: {new Date(state.supabaseSettings.lastSyncedAt).toLocaleString('de-DE')}
                </p>
              )}
            </div>
          </div>

          {/* Test Feedback Message */}
          {supabaseTestMsg && (
            <div
              className={`p-3 rounded-xl text-xs font-medium flex items-center gap-2 ${
                supabaseTestMsg.success
                  ? 'bg-[#EAF0EB] text-[#203626] border border-[#BFD4C3]'
                  : 'bg-amber-50 text-amber-900 border border-amber-200'
              }`}
            >
              {supabaseTestMsg.success ? (
                <CheckCircle2 className="w-4 h-4 text-[#2E4736] flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
              )}
              <span className="flex-1">{supabaseTestMsg.message}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              disabled={supabaseTesting}
              onClick={handleTestSupabaseConnection}
              className="rooted-btn-primary px-3.5 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${supabaseTesting ? 'animate-spin' : ''}`} />
              <span>{supabaseTesting ? 'Teste Verbindung...' : 'Verbindung testen & aktivieren'}</span>
            </button>

            {state.supabaseSettings?.connected && (
              <>
                <button
                  type="button"
                  disabled={supabaseSyncing}
                  onClick={handleManualPush}
                  className="rooted-btn-secondary px-3.5 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5 text-[#2E4736]" />
                  <span>{supabaseSyncing ? 'Synchronisiere...' : 'Jetzt hochladen (Cloud-Save)'}</span>
                </button>

                <button
                  type="button"
                  disabled={supabaseSyncing}
                  onClick={handleManualPull}
                  className="rooted-btn-secondary px-3.5 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer text-amber-900 border-amber-300 hover:bg-amber-50 disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Aus Cloud wiederherstellen</span>
                </button>
              </>
            )}

            <button
              type="submit"
              className="px-3.5 py-1.5 text-xs font-semibold text-[#556358] bg-[#EDE8DE] hover:bg-[#E2DBD0] rounded-xl cursor-pointer transition-colors ml-auto"
            >
              Nur Einstellungen speichern
            </button>
          </div>
        </form>

        {/* 1-Klick SQL Setup Helper */}
        <div className="mt-4 pt-3 border-t border-[#DDD6C8]/60">
          <button
            type="button"
            onClick={() => setShowSqlGuide((prev) => !prev)}
            className="flex items-center justify-between w-full text-left text-xs font-semibold text-[#2E4736] hover:text-[#1C261F] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5" />
              <span>🛠️ 1-Klick SQL-Setup für Supabase (Einmalig erforderlich)</span>
            </span>
            {showSqlGuide ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showSqlGuide && (
            <div className="mt-3 p-3 bg-[#FAF7F2] rounded-xl border border-[#DDD6C8] space-y-2.5 text-xs text-[#556358] animate-fade-in">
              <ol className="list-decimal list-inside space-y-1 leading-relaxed text-[11px]">
                <li>Öffne dein Supabase Dashboard auf <a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer" className="underline font-semibold text-[#2E4736]">supabase.com</a>.</li>
                <li>Wähle dein Projekt und klicke links in der Leiste auf <strong>SQL Editor</strong>.</li>
                <li>Klicke auf <strong>New query</strong>, füge das untenstehende Skript ein und klicke auf <strong>Run</strong>.</li>
              </ol>

              <div className="relative mt-2">
                <pre className="p-2.5 bg-[#1C261F] text-[#EDE8DE] rounded-lg text-[10px] font-mono overflow-x-auto leading-relaxed max-h-36">
                  {SQL_SNIPPET}
                </pre>
                <button
                  type="button"
                  onClick={handleCopySql}
                  className="absolute top-2 right-2 px-2 py-1 bg-white/20 hover:bg-white/30 text-white rounded text-[10px] font-semibold flex items-center gap-1 backdrop-blur-sm cursor-pointer transition-colors"
                >
                  {sqlCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{sqlCopied ? 'Kopiert!' : 'SQL kopieren'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4. Datensicherung & Export */}
      <div className="rooted-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Download className="w-4 h-4 text-[#2E4736]" />
          <h3 className="text-sm font-bold text-[#1C261F] font-serif">
            {t.backupTitle}
          </h3>
        </div>
        <p className="text-xs text-[#556358] leading-relaxed">
          Deine Aufgaben, Ziele, Check-ins und Notizen werden ausschließlich in diesem Browser aufbewahrt. Erstelle regelmäßig ein Backup als JSON-Datei, um deine Daten jederzeit auf einem anderen Gerät oder nach dem Bereinigen des Caches wiederherzustellen.
        </p>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleExport}
            className="rooted-btn-primary px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>{t.downloadBackup}</span>
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json"
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rooted-btn-secondary px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{t.restoreBackup}</span>
          </button>
        </div>
      </div>

      {/* 4. Beispieldaten & Reset */}
      <div className="rooted-card p-6 space-y-3">
        <h3 className="text-sm font-bold text-[#1C261F] font-serif">
          Testdaten & Zurücksetzen
        </h3>
        <p className="text-xs text-[#556358]">
          Möchtest du die App mit vorbereiteten Beispielen ausprobieren oder ganz von vorne beginnen?
        </p>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => setConfirmDialog({ type: 'sample' })}
            className="px-3.5 py-1.5 text-xs font-semibold text-[#556358] bg-[#EDE8DE] hover:bg-[#E2DBD0] rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#2E4736]" />
            <span>Beispieldaten laden</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmDialog({ type: 'reset' })}
            className="px-3.5 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Alles zurücksetzen</span>
          </button>
        </div>
      </div>

      {/* 5. Kalenderintegration (Dezent & einklappbar) */}
      <div className="rooted-card overflow-hidden">
        <button
          type="button"
          onClick={() => setIsCalendarInfoOpen((prev) => !prev)}
          className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-[#FAF7F2] transition-colors"
        >
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#556358]" />
            <span className="text-xs font-bold text-[#1C261F] font-serif">
              Hinweis: Echte Kalender-Synchronisation (Google / Apple)
            </span>
          </div>
          {isCalendarInfoOpen ? (
            <ChevronUp className="w-4 h-4 text-[#556358]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#556358]" />
          )}
        </button>

        {isCalendarInfoOpen && (
          <div className="px-6 pb-5 pt-2 text-xs text-[#556358] space-y-2 border-t border-[#DDD6C8]/60 leading-relaxed">
            <p>
              Im aktuellen MVP kannst du für zeitlich geplante Termine eine standardisierte <strong>.ics-Kalenderdatei</strong> mit einem Klick exportieren und in deinen Apple- oder Google-Kalender übernehmen.
            </p>
            <p>
              Für eine echte automatische 2-Wege-Synchronisation wären externe Cloud-Server, OAuth-Freigaben und weitreichende Leserechte auf all deine privaten Kalenderdaten notwendig. Solange du die App für dich testest, bleibt deine Privatsphäre so zu 100% geschützt.
            </p>
          </div>
        )}
      </div>

      {/* Bestätigungsdialog für Import / Sample / Reset */}
      {confirmDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="rooted-card w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center gap-3 mb-3 text-[#2E4736]">
              <AlertCircle className="w-6 h-6 flex-shrink-0 text-amber-600" />
              <h4 className="text-base font-serif font-bold text-[#1C261F]">
                {confirmDialog.type === 'import' && 'Backup wiederherstellen?'}
                {confirmDialog.type === 'sample' && 'Beispieldaten laden?'}
                {confirmDialog.type === 'reset' && 'Wirklich alles zurücksetzen?'}
              </h4>
            </div>

            <p className="text-xs text-[#556358] mb-5 leading-relaxed">
              {confirmDialog.type === 'import' &&
                'Deine aktuellen lokalen Einträge werden durch die Daten der Datei ersetzt.'}
              {confirmDialog.type === 'sample' &&
                'Deine aktuellen Einträge werden durch Beispieldaten ersetzt, damit du alle Funktionen direkt gefüllt siehst.'}
              {confirmDialog.type === 'reset' &&
                'Alle lokal im Browser gespeicherten Aufgaben, Ziele, Check-ins und Notizen werden unwiderruflich gelöscht.'}
            </p>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 text-xs font-semibold text-[#556358] hover:text-[#1C261F] rounded-xl hover:bg-[#EDE8DE] cursor-pointer"
              >
                Abbrechen
              </button>
              <button
                type="button"
                onClick={handleConfirmAction}
                className={`px-4 py-2 text-xs font-semibold rounded-xl text-white cursor-pointer ${
                  confirmDialog.type === 'reset'
                    ? 'bg-red-700 hover:bg-red-800'
                    : 'bg-[#2E4736] hover:bg-[#223528]'
                }`}
              >
                Bestätigen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
