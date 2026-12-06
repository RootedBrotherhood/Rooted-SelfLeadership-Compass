import React, { useRef, useState } from 'react';
import {
  RootedState,
  AppTheme,
  Language,
  GoogleCalendarSettings,
  TimelineItem,
  SupabaseSettings,
  AiSettings,
  ResetSettings,
} from '../types';
import {
  downloadJsonBackup,
  validateAndParseBackup,
  getSampleState,
  INITIAL_EMPTY_STATE,
  DEFAULT_RESET_SETTINGS,
  backupIfOverwritten,
  listLocalBackups,
  readLocalBackup,
} from '../utils/storage';
import { getT } from '../utils/i18n';
import { getResetCurriculum } from '../data/resetCurriculum';
import { isFeatureEnabled } from '../config/features';
import {
  requestGoogleCalendarToken,
  fetchGoogleCalendarEvents,
  parseIcsCalendarFile,
  getEffectiveGoogleClientId,
} from '../utils/googleCalendar';
import {
  testSupabaseConnection,
  getEffectiveSupabaseConfig,
  DEFAULT_SUPABASE_URL,
  deleteCloudSyncRow,
  deleteSupabaseUserAccount,
} from '../utils/supabaseClient';
import { setAiProviderConsent } from '../utils/aiConsent';
import { getLocalDateString } from '../utils/date';
import { hasGivenCorePromise } from '../utils/resetKickoff';
import rootedSyncSchemaSql from '../../supabase/schema.sql?raw';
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
  Cloud,
  Database,
  Copy,
  CheckCircle2,
  Bot,
  Mic,
  Flame,
  Compass,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { RootedSheet } from './RootedSheet';

interface SettingsBackupViewProps {
  state: RootedState;
  onRestoreState: (newState: RootedState) => void;
  onSync: (direction: 'upload' | 'download') => Promise<{ success: boolean; message: string; timestamp?: string }>;
  onUpdateLanguage: (language: Language) => void;
  onUpdateTheme: (theme: AppTheme) => void;
  onUpdateAiSettings?: (aiSettings: AiSettings) => void;
  onRevokeAiConsent: () => void;
  onUpdateGoogleCalendar?: (calendarSettings: GoogleCalendarSettings) => void;
  onUpdateSupabaseSettings?: (supabaseSettings: SupabaseSettings) => void;
  onImportItems?: (items: Partial<TimelineItem>[]) => void;
  onOpenOnboarding?: () => void;
  onOpenTour?: () => void;
  onOpenAuthModal?: () => void;
  onSignOut?: () => void;
  onOpenResetKickoff: () => void;
  onUpdateResetSettings?: (updated: Partial<ResetSettings>) => void;
}

export const SettingsBackupView: React.FC<SettingsBackupViewProps> = ({
  state,
  onRestoreState,
  onSync,
  onUpdateLanguage,
  onUpdateTheme,
  onUpdateAiSettings,
  onRevokeAiConsent,
  onUpdateGoogleCalendar,
  onUpdateSupabaseSettings,
  onImportItems,
  onOpenOnboarding,
  onOpenTour,
  onOpenAuthModal,
  onSignOut,
  onOpenResetKickoff,
  onUpdateResetSettings,
}) => {
  const t = getT(state.language);
  const isEn = state.language === 'en';
  const isLv = state.language === 'lv';
  const themeOptions: { id: AppTheme; label: string }[] = [
    { id: 'natural', label: isEn ? 'Light' : isLv ? 'Gaišs' : 'Hell' },
    { id: 'dark', label: isEn ? 'Dark' : isLv ? 'Tumšs' : 'Dunkel' },
    {
      id: 'high-contrast',
      label: isEn ? 'High contrast' : isLv ? 'Augsts kontrasts' : 'Hoher Kontrast',
    },
  ];
  const resetCurriculum = getResetCurriculum(state.language);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const icsFileInputRef = useRef<HTMLInputElement>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    type: 'import' | 'sample' | 'reset';
    payload?: RootedState;
  } | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [backupKey, setBackupKey] = useState(() => listLocalBackups()[0] || '');

  // 10-Tage-Reset & Brotherhood State
  const resetConfig = state.resetSettings || DEFAULT_RESET_SETTINGS;
  const [skoolUrlInput, setSkoolUrlInput] = useState(
    resetConfig.skoolCommunityUrl || DEFAULT_RESET_SETTINGS.skoolCommunityUrl || ''
  );
  const [snippetInput, setSnippetInput] = useState(resetConfig.closingLetterSnippet || '');
  const [resetSavedNotice, setResetSavedNotice] = useState(false);

  const handleSaveResetSettings = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (onUpdateResetSettings) {
      onUpdateResetSettings({
        skoolCommunityUrl: skoolUrlInput.trim(),
        closingLetterSnippet: snippetInput.trim(),
      });
      setResetSavedNotice(true);
      setTimeout(() => setResetSavedNotice(false), 2500);
    }
  };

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
  const [aiConsentRevokedNotice, setAiConsentRevokedNotice] = useState(false);

  // Google Calendar State
  const [gcalClientId, setGcalClientId] = useState(state.googleCalendar?.clientId || '');
  const [gcalLoading, setGcalLoading] = useState(false);
  const [gcalAccessToken, setGcalAccessToken] = useState<string | null>(null);

  const [isCalendarInfoOpen, setIsCalendarInfoOpen] = useState(false);
  const [isEthicsPrinciplesOpen, setIsEthicsPrinciplesOpen] = useState(false);
  const [isPwaWalkthroughOpen, setIsPwaWalkthroughOpen] = useState(false);
  const [pwaWalkthroughCopied, setPwaWalkthroughCopied] = useState(false);

  // Supabase State
  const effectiveSupabase = getEffectiveSupabaseConfig(state.supabaseSettings);
  const [supabaseUrl, setSupabaseUrl] = useState(state.supabaseSettings?.url || '');
  const [supabaseAnonKey, setSupabaseAnonKey] = useState(state.supabaseSettings?.anonKey || '');
  const [supabaseAutoSync, setSupabaseAutoSync] = useState(state.supabaseSettings?.autoSync ?? false);
  const [supabaseTesting, setSupabaseTesting] = useState(false);
  const [supabaseSyncing, setSupabaseSyncing] = useState(false);
  const [supabaseDeleting, setSupabaseDeleting] = useState(false);
  const [supabaseTestMsg, setSupabaseTestMsg] = useState<{ success: boolean; message: string } | null>(null);
  const [sqlCopied, setSqlCopied] = useState(false);
  const [showSqlGuide, setShowSqlGuide] = useState(false);
  const [showAdvancedDb, setShowAdvancedDb] = useState(false);

  const handleCopySql = () => {
    navigator.clipboard.writeText(rootedSyncSchemaSql);
    setSqlCopied(true);
    setTimeout(() => setSqlCopied(false), 2500);
  };

  const handleCopyPwaWalkthrough = () => {
    const appOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://rooted-app.vercel.app';
    const text = isEn
      ? `Rooted — iPhone & Mobile: Add App to Home Screen (5 Steps)\nLink: ${appOrigin}\n\n1. Open the link in Safari (do not stay inside the Instagram or WhatsApp in-app browser).\n2. Tap Share at the bottom → Add to Home Screen → Add.\n3. Open the app directly via the new Rooted icon on your Home Screen (full screen without browser bar).\n4. Sign in with email or Google.\n5. Start with one small step; the 10-Day Reset is optional.`
      : isLv
      ? `Rooted — iPhone un telefons: Pievienot lietotni sākuma ekrānam (5 soļi)\nSaite: ${appOrigin}\n\n1. Atveriet saiti Safari pārlūkā (nepalieciet Instagram vai WhatsApp iekšējā pārlūkā).\n2. Apakšā nospiediet Kopīgot (Share) → Pievienot sākuma ekrānam (Add to Home Screen) → Pievienot.\n3. Atveriet lietotni tieši no jaunās Rooted ikonas sākuma ekrānā (pilnekrāna režīmā bez pārlūka joslas).\n4. Piesakieties ar e-pastu vai Google.\n5. Sāciet ar mazu soli; 10 dienu Reset ir izvēles iespēja.`
      : `Rooted — iPhone & Handy: App auf den Home-Bildschirm legen (5 Schritte)\nLink: ${appOrigin}\n\n1. Link in Safari öffnen (nicht im Instagram- oder WhatsApp-In-App-Browser lassen).\n2. Unten auf Teilen tippen → Zum Home-Bildschirm → Hinzufügen.\n3. App direkt über das neue Rooted-Icon vom Home-Bildschirm öffnen (Vollbild ohne Browserleiste).\n4. Mit E-Mail oder Google anmelden.\n5. Mit einem kleinen Schritt beginnen; der 10-Tage-Reset ist optional.`;
    navigator.clipboard.writeText(text);
    setPwaWalkthroughCopied(true);
    setTimeout(() => setPwaWalkthroughCopied(false), 2500);
  };

  const handleTestSupabaseConnection = async () => {
    setSupabaseTesting(true);
    setSupabaseTestMsg(null);
    const targetUrl = supabaseUrl.trim() || effectiveSupabase.url;
    const targetKey = supabaseAnonKey.trim() || effectiveSupabase.anonKey;
    const res = await testSupabaseConnection(targetUrl, targetKey);
    setSupabaseTesting(false);
    setSupabaseTestMsg(res);

    if (res.success && onUpdateSupabaseSettings) {
      onUpdateSupabaseSettings({
        ...state.supabaseSettings,
        url: targetUrl,
        anonKey: targetKey,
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
        ...state.supabaseSettings,
        url: supabaseUrl.trim() || undefined,
        anonKey: supabaseAnonKey.trim() || undefined,
        connected: state.supabaseSettings?.connected || false,
        autoSync: supabaseAutoSync,
        lastSyncedAt: state.supabaseSettings?.lastSyncedAt,
      });
      setStatusMsg(isEn ? 'Supabase settings saved.' : isLv ? 'Supabase iestatījumi saglabāti.' : 'Supabase-Einstellungen gespeichert.');
      setTimeout(() => setStatusMsg(null), 3000);
    }
  };

  const handleManualPush = async () => {
    setSupabaseSyncing(true);
    const res = await onSync('upload');
    setSupabaseSyncing(false);
    if (res.success) {
      setStatusMsg(isEn ? 'All data successfully saved to Supabase.' : isLv ? 'Dati veiksmīgi saglabāti Supabase.' : 'Alle Daten erfolgreich in Supabase gesichert.');
    } else {
      setStatusMsg(`${isEn ? 'Error' : isLv ? 'Kļūda' : 'Fehler'}: ${res.message}`);
    }
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const handleManualPull = async () => {
    if (
      !window.confirm(
        isEn
          ? 'Merge your local and cloud state? Entries are combined; local API keys stay on this device.'
          : isLv
          ? 'Apvienot lokālos un mākoņa datus? Ieraksti tiek apvienoti; API atslēgas paliek ierīcē.'
          : 'Lokalen und Cloud-Stand zusammenführen? Einträge werden kombiniert; lokale API-Schlüssel bleiben auf dem Gerät.'
      )
    ) {
      return;
    }
    setSupabaseSyncing(true);
    const res = await onSync('download');
    setSupabaseSyncing(false);
    if (res.success) {
      setStatusMsg(isEn ? 'Local and cloud data merged.' : isLv ? 'Lokālie un mākoņa dati apvienoti.' : 'Lokale und Cloud-Daten zusammengeführt.');
    } else {
      setStatusMsg(`${isEn ? 'Error' : isLv ? 'Kļūda' : 'Fehler'}: ${res.message}`);
    }
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const handleDeleteCloudCopy = async () => {
    if (
      !window.confirm(
        isEn
          ? 'Delete your server copy in Supabase (rooted_sync) now and turn off Auto-Sync? Your local data on this device will remain untouched.'
          : isLv
          ? 'Vai dzēst servera kopiju Supabase (rooted_sync) un izslēgt automātisko sinhronizāciju? Lokālie dati šajā ierīcē paliks neskarti.'
          : 'Möchtest du deine Server-Kopie in Supabase (rooted_sync) jetzt löschen und Auto-Sync deaktivieren? Deine Daten auf diesem Gerät bleiben vollständig erhalten.'
      )
    ) {
      return;
    }
    setSupabaseDeleting(true);
    const res = await deleteCloudSyncRow(state.supabaseSettings);
    setSupabaseDeleting(false);
    setSupabaseAutoSync(false);
    if (onUpdateSupabaseSettings && state.supabaseSettings) {
      onUpdateSupabaseSettings({
        ...state.supabaseSettings,
        autoSync: false,
      });
    }
    setSupabaseTestMsg(res);
    setStatusMsg(res.message);
    setTimeout(() => setStatusMsg(null), 4500);
  };

  const handleDeleteAccountAndServerData = async () => {
    if (
      !window.confirm(
        isEn
          ? 'Permanently delete your server data in Supabase AND your account? Your local state on this device will stay, and you will be signed out.'
          : isLv
          ? 'Neatgriezeniski dzēst servera datus Supabase UN savu kontu? Lokālais stāvoklis šajā ierīcē paliks, un jūs tiksiet izrakstīts.'
          : 'Möchtest du deine Server-Daten in Supabase UND dein Benutzerkonto endgültig löschen? Dein lokaler Stand auf diesem Gerät bleibt erhalten und du wirst abgemeldet.'
      )
    ) {
      return;
    }
    setSupabaseDeleting(true);
    const res = await deleteSupabaseUserAccount(state.supabaseSettings);
    setSupabaseDeleting(false);
    setSupabaseAutoSync(false);
    onSignOut?.();
    setSupabaseTestMsg(res);
    setStatusMsg(res.message);
    setTimeout(() => setStatusMsg(null), 5000);
  };

  const handleRevokeAiConsent = () => {
    setAiProviderConsent('openrouter', false);
    setAiProviderConsent('openai', false);
    try {
      localStorage.removeItem('rooted_whisper_consent_groq');
      localStorage.removeItem('rooted_whisper_consent_openai');
    } catch {
      // Ignore storage errors
    }
    onRevokeAiConsent();
    setAiConsentRevokedNotice(true);
    setTimeout(() => setAiConsentRevokedNotice(false), 3000);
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

  const handleLocalBackup = () => {
    const restored = readLocalBackup(backupKey || listLocalBackups()[0] || '');
    if (!restored || !window.confirm(t.localBackupConfirm)) return;
    try {
      const next = {
        ...restored,
        supabaseSettings: { ...state.supabaseSettings, connected: state.supabaseSettings?.connected ?? false, autoSync: false },
        aiSettings: {
          ...restored.aiSettings,
          apiKey: restored.aiSettings.apiKey || state.aiSettings.apiKey,
          whisperApiKey: restored.aiSettings.whisperApiKey || state.aiSettings.whisperApiKey,
        },
      };
      backupIfOverwritten(state, next);
      setSupabaseAutoSync(false);
      onRestoreState(next);
      setStatusMsg(t.localBackupRestored);
      setTimeout(() => setStatusMsg(null), 3000);
    } catch {
      setStatusMsg(t.backupStorageError);
    }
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
        alert(isEn ? 'The selected file is not a valid Rooted backup.' : isLv ? 'Izvēlētais fails nav derīgs Rooted dublējums.' : 'Die ausgewählte Datei ist kein gültiges Rooted-Backup.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmAction = () => {
    if (!confirmDialog) return;

    if (confirmDialog.type === 'import' && confirmDialog.payload) {
      onRestoreState(confirmDialog.payload);
      setStatusMsg(isEn ? 'Backup successfully restored.' : isLv ? 'Dublējums veiksmīgi atjaunots.' : 'Backup erfolgreich wiederhergestellt.');
    } else if (confirmDialog.type === 'sample') {
      onRestoreState(getSampleState());
      setStatusMsg(isEn ? 'Sample data successfully loaded.' : isLv ? 'Parauga dati veiksmīgi ielādēti.' : 'Beispieldaten erfolgreich geladen.');
    } else if (confirmDialog.type === 'reset') {
      onRestoreState(INITIAL_EMPTY_STATE);
      setStatusMsg(isEn ? 'All entries have been reset.' : isLv ? 'Visi ieraksti ir atiestatīti.' : 'Alle Einträge wurden zurückgesetzt.');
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
      consentGivenProvider: state.aiSettings?.consentGivenProvider,
    };
    onUpdateAiSettings?.(updated);
    setAiSavedNotice(true);
    setTimeout(() => setAiSavedNotice(false), 2500);
  };

  // Google Calendar Handlers
  const handleConnectGoogleCalendar = async () => {
    const effectiveId = getEffectiveGoogleClientId(gcalClientId);
    if (!effectiveId) {
      alert(
        isEn
          ? 'Please use the .ics Calendar Import or Demo Sync below (or configure VITE_GOOGLE_CLIENT_ID as app operator).'
          : isLv
          ? 'Lūdzu, izmantojiet .ics kalendāra importu vai demonstrācijas sinhronizāciju zemāk.'
          : 'Bitte nutze den direkten .ics Kalender-Import oder die Demo-Vorschau unten.'
      );
      return;
    }

    setGcalLoading(true);
    try {
      const token = await requestGoogleCalendarToken(effectiveId);
      setGcalAccessToken(token);
      onUpdateGoogleCalendar?.({
        clientId: effectiveId,
        connected: true,
      });

      // Load today's events directly
      const today = getLocalDateString();
      const events = await fetchGoogleCalendarEvents(token, today);
      if (events.length > 0 && onImportItems) {
        onImportItems(events);
      }

      setStatusMsg(
        isEn
          ? `Connected to Google Calendar! ${events.length} events synced for today.`
          : isLv
          ? `Savienots ar Google Calendar! Šodienai sinhronizēti ${events.length} notikumi.`
          : `Mit Google Kalender verbunden! ${events.length} Termine für heute synchronisiert.`
      );
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err: any) {
      console.error('Google Calendar Error:', err);
      alert(`${isEn ? 'Google Login Error' : 'Google Login Fehler'}: ${err.message || err}`);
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
    setStatusMsg(isEn ? 'Google Calendar disconnected.' : isLv ? 'Google Calendar atvienots.' : 'Google Kalender-Verbindung getrennt.');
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
      setStatusMsg(
        isEn
          ? `${events.length} Google Calendar events updated for today.`
          : isLv
          ? `Šodienai atjaunoti ${events.length} Google Calendar notikumi.`
          : `${events.length} Google Kalender-Termine für heute aktualisiert.`
      );
      setTimeout(() => setStatusMsg(null), 3000);
    } catch (err: any) {
      alert(`${isEn ? 'Sync error' : 'Synchronisierungsfehler'}: ${err.message}`);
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
      {/* Header */}
      <div className="border-b border-[#DDD6C8] pb-4">
        <h2 className="text-xl font-serif font-bold text-[#1C261F] tracking-tight">
          {t.settingsTitle}
        </h2>
        <p className="text-xs text-[#556358] mt-1">
          {isEn
            ? 'Language, AI, calendar, and data.'
            : isLv
            ? 'Valoda, AI, kalendārs un dati.'
            : 'Sprache, KI, Kalender und Daten.'}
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
              className="px-3.5 py-1.5 text-xs font-semibold rounded-xl border border-[#DDD6C8] bg-white hover:bg-[#EDE8DE] text-[#2E4736] inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Compass className="w-3.5 h-3.5 text-[#2E4736]" />
              <span>{isEn ? 'Open onboarding' : isLv ? 'Atvērt ievadu' : 'Onboarding öffnen'}</span>
            </button>
          )}
          {onOpenTour && (
            <button
              type="button"
              onClick={onOpenTour}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-xl border border-[#DDD6C8] bg-white hover:bg-[#EDE8DE] text-[#2E4736] inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Compass className="w-3.5 h-3.5 text-[#2E4736]" />
              <span>
                {state.language === 'en'
                  ? 'See introduction again'
                  : state.language === 'lv'
                  ? 'Skatīt ievadu vēlreiz'
                  : 'Einführung erneut ansehen'}
              </span>
            </button>
          )}
          {onOpenTour && (
            <button
              type="button"
              onClick={onOpenTour}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-xl border border-[#DDD6C8] bg-white hover:bg-[#EDE8DE] text-[#2E4736] inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Compass className="w-3.5 h-3.5 text-[#2E4736]" />
              <span>
                {state.language === 'en'
                  ? 'See introduction again'
                  : state.language === 'lv'
                  ? 'Skatīt ievadu vēlreiz'
                  : 'Einführung erneut ansehen'}
              </span>
            </button>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 border-t pt-4" style={{ borderColor: 'var(--border-subtle)' }}>
          <label htmlFor="rooted-theme" className="text-sm font-semibold" style={{ color: 'var(--text-main)' }}>
            {isEn ? 'Appearance' : isLv ? 'Izskats' : 'Darstellung'}
          </label>
          <select
            id="rooted-theme"
            value={state.theme}
            onChange={(event) => {
              const selectedTheme = themeOptions.find((option) => option.id === event.target.value);
              if (selectedTheme) onUpdateTheme(selectedTheme.id);
            }}
            className="min-h-11 rounded-xl border px-3 text-sm"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-main)',
            }}
          >
            {themeOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="rooted-card p-6 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#2E4736]" />
          <h3 className="text-sm font-bold text-[#1C261F] font-serif">
            {isEn ? 'Privacy & AI' : isLv ? 'Privātums un AI' : 'Datenschutz & KI'}
          </h3>
        </div>
        <ul className="space-y-2 text-xs leading-relaxed text-[#556358]">
          <li>
            {isEn
              ? 'Ad-free. Without an account, your data stays on this device; with an account, you can sync it in the EU (Frankfurt).'
              : isLv
              ? 'Bez reklāmām. Bez konta dati paliek šajā ierīcē; ar kontu vari tos sinhronizēt ES (Frankfurte).'
              : 'Werbefrei. Ohne Konto bleibt dein Stand auf diesem Gerät; mit Konto kannst du ihn in der EU (Frankfurt) synchronisieren.'}
          </li>
          <li>
            {isEn
              ? 'AI is optional. With your key and consent, inputs go to OpenRouter or OpenAI; Whisper uses Groq or OpenAI.'
              : isLv
              ? 'AI nav obligāts. Ar tavu atslēgu un piekrišanu ievade tiek sūtīta OpenRouter vai OpenAI; Whisper izmanto Groq vai OpenAI.'
              : 'KI ist optional. Mit deinem Schlüssel und deiner Einwilligung gehen Eingaben an OpenRouter oder OpenAI; Whisper nutzt Groq oder OpenAI.'}
          </li>
          <li>
            {isEn
              ? 'Without a key, AI impulses stay local; voice input uses your browser’s Web Speech API.'
              : isLv
              ? 'Bez atslēgas AI impulsi paliek lokāli; balss ievade izmanto pārlūka Web Speech API.'
              : 'Ohne Schlüssel bleiben KI-Impulse lokal; Spracheingabe nutzt die Web Speech API deines Browsers.'}
          </li>
        </ul>
      </div>

      {/* iPhone & Handy: App auf den Home-Bildschirm legen (5 Schritte) */}
      <div className="rooted-card overflow-hidden">
        <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setIsPwaWalkthroughOpen(true)}
            aria-haspopup="dialog"
            className="flex items-center gap-2.5 text-left cursor-pointer flex-1 min-w-[220px]"
          >
            <div className="w-8 h-8 rounded-xl bg-[#EAF0EB] text-[#2E4736] flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#1C261F] font-serif">
                {isEn
                  ? 'iPhone & Mobile: Add App to Home Screen (5 Steps)'
                  : isLv
                  ? 'iPhone un telefons: Pievienot lietotni sākuma ekrānam (5 soļi)'
                  : 'iPhone & Handy: App auf den Home-Bildschirm legen (5 Schritte)'}
              </h3>
              <p className="text-[11px] text-[#556358]">
                {isEn
                  ? 'Quick walkthrough for full-screen use without browser bars'
                  : isLv
                  ? 'Īsa instrukcija pilnekrāna lietošanai bez pārlūka joslas'
                  : 'Kurzanleitung für die Nutzung im Vollbild ohne Browserleiste'}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyPwaWalkthrough}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl border border-[#DDD6C8] bg-[#FAF7F2] hover:bg-[#EDE8DE] text-[#2E4736] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {pwaWalkthroughCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#2E4736]" />
                  <span>{isEn ? 'Copied!' : isLv ? 'Nokopēts!' : 'Kopiert!'}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#2E4736]" />
                  <span>
                    {isEn
                      ? 'Copy Walkthrough for Testers'
                      : isLv
                      ? 'Kopēt instrukciju testētājiem'
                      : 'Walkthrough für Tester kopieren'}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {isPwaWalkthroughOpen && (
          <RootedSheet
            ariaLabel={isEn ? 'Add app to Home Screen' : isLv ? 'Pievienot sākuma ekrānam' : 'App zum Home-Bildschirm hinzufügen'}
            onClose={() => setIsPwaWalkthroughOpen(false)}
          >
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="h-full w-full overflow-y-auto bg-[var(--bg-card)] p-6 text-[var(--text-main)]">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h2 className="font-serif text-lg font-bold">
                {isEn ? 'Add to Home Screen' : isLv ? 'Pievienot sākuma ekrānam' : 'Zum Home-Bildschirm hinzufügen'}
              </h2>
              <button
                type="button"
                onClick={() => setIsPwaWalkthroughOpen(false)}
                aria-label={isEn ? 'Close' : isLv ? 'Aizvērt' : 'Schließen'}
                className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--bg-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ol className="list-decimal list-inside space-y-2 leading-relaxed text-[#556358]">
              {isEn ? (
                <>
                  <li>
                    Open the link in <strong className="text-[#1C261F]">Safari</strong> (do not stay inside the Instagram or WhatsApp in-app browser).
                  </li>
                  <li>
                    Tap <strong className="text-[#1C261F]">Share</strong> at the bottom → <strong className="text-[#1C261F]">Add to Home Screen</strong> → <strong className="text-[#1C261F]">Add</strong>.
                  </li>
                  <li>
                    Open the app directly via the new <strong className="text-[#1C261F]">Rooted icon on your Home Screen</strong> (full screen without browser bar).
                  </li>
                  <li>
                    Sign in with <strong className="text-[#1C261F]">email or Google</strong>.
                  </li>
                  <li>
                    Start the 10-Day Reset if you want a guided path.
                  </li>
                </>
              ) : isLv ? (
                <>
                  <li>
                    Atveriet saiti <strong className="text-[#1C261F]">Safari</strong> pārlūkā (nepalieciet Instagram vai WhatsApp iekšējā pārlūkā).
                  </li>
                  <li>
                    Apakšā nospiediet <strong className="text-[#1C261F]">Kopīgot (Share)</strong> → <strong className="text-[#1C261F]">Pievienot sākuma ekrānam</strong> → <strong className="text-[#1C261F]">Pievienot</strong>.
                  </li>
                  <li>
                    Atveriet lietotni tieši no jaunās <strong className="text-[#1C261F]">Rooted ikonas sākuma ekrānā</strong> (pilnekrāna režīmā bez pārlūka joslas).
                  </li>
                  <li>
                    Piesakieties ar <strong className="text-[#1C261F]">e-pastu vai Google</strong>.
                  </li>
                  <li>
                    Ja vēlies, sāc 10 dienu Reset.
                  </li>
                </>
              ) : (
                <>
                  <li>
                    Link in <strong className="text-[#1C261F]">Safari</strong> öffnen (nicht im Instagram- oder WhatsApp-In-App-Browser lassen).
                  </li>
                  <li>
                    Unten auf <strong className="text-[#1C261F]">Teilen</strong> tippen → <strong className="text-[#1C261F]">Zum Home-Bildschirm</strong> → <strong className="text-[#1C261F]">Hinzufügen</strong>.
                  </li>
                  <li>
                    App direkt über das neue <strong className="text-[#1C261F]">Rooted-Icon vom Home-Bildschirm</strong> öffnen (Vollbild ohne Browserleiste).
                  </li>
                  <li>
                    Mit <strong className="text-[#1C261F]">E-Mail oder Google anmelden</strong>.
                  </li>
                  <li>
                    Wenn du möchtest, starte den 10-Tage-Reset.
                  </li>
                </>
              )}
            </ol>
          </div>
          </div>
          </RootedSheet>
        )}
      </div>

      {/* 10-Day Reset & Brotherhood Companion */}
      <div className="rooted-card p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#2E4736] text-amber-300 flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#1C261F] font-serif">
                {isEn ? '10-Day Reset & Brotherhood Companion' : isLv ? '10 dienu Reset un Brālība' : '10-Tage-Reset & Brotherhood Begleiter'}
              </h3>
              <p className="text-[11px] text-[#556358]">
                {isEn
                  ? 'Intensive phase for grounding, stimulus reduction, shadow work & archetypes'
                  : isLv
                  ? 'Intensīva fāze sazemēšanai, stimulu mazināšanai un arhetipiem'
                  : 'Intensivphase für Erdung, Reizreduktion, Schattenarbeit & Archetypen'}
              </p>
            </div>
          </div>
          {resetConfig.enabled ? (
            <span className="text-[11px] font-semibold bg-[#EAF0EB] text-[#203626] px-2.5 py-0.5 rounded-full flex items-center gap-1 border border-[#BFD4C3]">
              <Check className="w-3 h-3 text-[#2E4736]" />{' '}
              {isEn ? `Active (Day ${resetConfig.currentDay ?? 0})` : isLv ? `Aktīvs (${resetConfig.currentDay ?? 0}. diena)` : `Aktiv (Tag ${resetConfig.currentDay ?? 0})`}
            </span>
          ) : (
            <span className="text-[11px] text-[#7C8B80] bg-[#F5F2EB] px-2.5 py-0.5 rounded-full border border-[#DDD6C8]">
              {isEn ? 'Inactive / Free Mode' : isLv ? 'Neaktīvs / Brīvais režīms' : 'Inaktiv / Freier Modus'}
            </span>
          )}
        </div>

        {/* Toggle Reset Mode */}
        <div className="p-4 bg-[#FAF7F2] rounded-2xl border border-[#DDD6C8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-[#1C261F]">
              {resetConfig.enabled
                ? isEn ? '10-Day Reset is active' : isLv ? '10 dienu Reset ir aktīvs' : '10-Tage-Reset ist aktiv'
                : isEn ? 'Free Compass Mode' : isLv ? 'Brīvais Kompasa režīms' : 'Freier Kompass-Modus'}
            </div>
            <p className="text-[11px] text-[#556358] leading-relaxed">
              {resetConfig.enabled
                ? isEn
                  ? 'The reset day card is shown in your daily view. You can pause at any time without losing progress.'
                  : isLv
                  ? 'Reset dienas karte tiek rādīta jūsu dienas skatā. Varat apturēt jebkurā laikā.'
                  : 'Die Reset-Tageskarte wird in deiner Tagesansicht angezeigt. Du kannst jederzeit pausieren, ohne dass dein Fortschritt verloren geht.'
                : isEn
                ? 'Would you like to activate the guided 10-day structure with original standards and daily impulses?'
                : isLv
                ? 'Vai vēlaties aktivizēt 10 dienu struktūru ar dienas impulsiem?'
                : 'Möchtest du die begleitete 10-Tage-Struktur mit Original-Standards und täglichen Impulsen aktivieren?'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!resetConfig.enabled && !hasGivenCorePromise(state.commitments)) {
                onOpenResetKickoff();
                return;
              }
              if (onUpdateResetSettings) {
                onUpdateResetSettings({
                  enabled: !resetConfig.enabled,
                  startDate: !resetConfig.enabled
                    ? resetConfig.startDate || getLocalDateString()
                    : resetConfig.startDate,
                });
              }
            }}
            className={`px-4 py-2 text-xs font-bold rounded-xl shrink-0 cursor-pointer transition-all ${
              resetConfig.enabled
                ? 'bg-stone-200 text-stone-700 hover:bg-stone-300'
                : 'bg-[#2E4736] text-white hover:bg-[#203626] shadow-xs'
            }`}
          >
            {resetConfig.enabled
              ? isEn ? 'Pause Reset' : isLv ? 'Apturēt Reset' : 'Reset pausieren'
              : isEn ? 'Activate Reset now' : isLv ? 'Aktivizēt Reset' : 'Reset jetzt aktivieren'}
          </button>
        </div>

        {/* Konfiguration wenn aktiviert oder zur Vorbereitung */}
        <div className="space-y-4 pt-1">
          {/* Level Auswahl & Tag Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#556358] mb-1">
                {isEn ? 'Intensity Level' : isLv ? 'Intensitātes līmenis' : 'Intensitäts-Level'}
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateResetSettings?.({ level: 1 })}
                  className={`flex-1 py-2 px-3 text-xs rounded-xl border text-left cursor-pointer transition-all ${
                    resetConfig.level === 1
                      ? 'bg-[#2E4736] text-white border-[#2E4736] shadow-xs'
                      : 'bg-white text-stone-700 border-[#DDD6C8] hover:border-[#BDB3A1]'
                  }`}
                >
                  <div className="font-bold">Level 1</div>
                  <div className={`text-[10px] ${resetConfig.level === 1 ? 'text-emerald-100' : 'text-stone-500'}`}>
                    {isEn ? 'Focus & Reduction' : isLv ? 'Fokuss un samazināšana' : 'Fokus & Reduktion'}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateResetSettings?.({ level: 2 })}
                  className={`flex-1 py-2 px-3 text-xs rounded-xl border text-left cursor-pointer transition-all ${
                    resetConfig.level === 2
                      ? 'bg-[#2E4736] text-white border-[#2E4736] shadow-xs'
                      : 'bg-white text-stone-700 border-[#DDD6C8] hover:border-[#BDB3A1]'
                  }`}
                >
                  <div className="font-bold">Level 2</div>
                  <div className={`text-[10px] ${resetConfig.level === 2 ? 'text-emerald-100' : 'text-stone-500'}`}>
                    {isEn ? 'Full Asceticism' : isLv ? 'Pilnīga askēze' : 'Vollständige Askese'}
                  </div>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#556358] mb-1">
                {isEn ? 'Current Reset Day' : isLv ? 'Pašreizējā Reset diena' : 'Aktueller Reset-Tag'}
              </label>
              <select
                value={resetConfig.currentDay ?? 0}
                onChange={(e) =>
                  onUpdateResetSettings?.({ currentDay: Number(e.target.value) })
                }
                className="rooted-input w-full text-xs px-3 py-2"
              >
                {resetCurriculum.map((day) => (
                  <option key={day.dayNumber} value={day.dayNumber}>
                    {isEn ? `Day ${day.dayNumber}` : isLv ? `${day.dayNumber}. diena` : `Tag ${day.dayNumber}`}: {day.subtitle}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Skool Community URL Configuration */}
          <div className="space-y-2 pt-2 border-t border-[#DDD6C8]/60">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-[#556358]">
                Rooted Brotherhood Skool Community URL
              </label>
              {!skoolUrlInput.trim() ? (
                <span className="text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full">
                  {t.materialPending}
                </span>
              ) : (
                <span className="text-[10px] font-semibold bg-[#EAF0EB] text-[#203626] border border-[#BFD4C3] px-2 py-0.5 rounded-full">
                  {isEn ? 'Configured' : isLv ? 'Konfigurēts' : 'Konfiguriert'}
                </span>
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="url"
                value={skoolUrlInput}
                onChange={(e) => setSkoolUrlInput(e.target.value)}
                placeholder="https://www.skool.com/rooted-brotherhood/..."
                className="rooted-input flex-1 text-xs px-3 py-2 font-mono text-[11px]"
              />
              <button
                type="button"
                onClick={handleSaveResetSettings}
                className="rooted-btn-primary px-3.5 py-2 text-xs cursor-pointer shadow-xs"
              >
                {resetSavedNotice ? (
                  <span className="flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> {t.saved}
                  </span>
                ) : (
                  t.save
                )}
              </button>
            </div>
            <p className="text-[11px] text-[#7C8B80]">
              {isEn
                ? 'Without a link, you simply keep using the app. Opening the community link takes you to Skool; your entries are not sent along.'
                : isLv
                ? 'Bez saites tu vienkārši turpini lietot lietotni. Saite atver Skool; tavi ieraksti netiek līdzsūtīti.'
                : 'Ohne Link nutzt du die App einfach weiter. Der Community-Link öffnet Skool; deine Einträge werden dabei nicht mitgeschickt.'}
            </p>
          </div>

          {/* Day 10 Commitment Snippet for the Circle */}
          <div className="space-y-2 pt-2 border-t border-[#DDD6C8]/60">
            <label className="block text-xs font-semibold text-[#556358]">
              {isEn
                ? 'Day 10 — Shared Commitment for the Brotherhood Circle (Optional)'
                : isLv
                ? '10. diena — Kopīgā apņemšanās Brālības lokam (neobl.)'
                : 'Tag 10 — Geteiltes Commitment für den Brotherhood-Kreis (Optional)'}
            </label>
            <textarea
              rows={2}
              value={snippetInput}
              onChange={(e) => setSnippetInput(e.target.value)}
              placeholder={
                isEn
                  ? '1–2 sentences you want to speak aloud in your Brotherhood circle or call...'
                  : isLv
                  ? '1–2 teikumi, ko vēlaties pateikt skaļi savā Brālības lokā...'
                  : '1–2 Sätze, die du in deinem Brotherhood-Kreis oder Call laut aussprechen möchtest...'
              }
              className="rooted-input w-full text-xs px-3 py-2 resize-none"
            />
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#7C8B80]">
                {isEn
                  ? 'The letter itself is not saved in the app. The sentence for the circle is part of your state: on this device until you sign in, then on the Supabase server.'
                  : isLv
                  ? 'Pati vēstule lietotnē netiek saglabāta. Teikums lokam ir daļa no lietotnes stāvokļa un pēc pieteikšanās tiek sinhronizēts.'
                  : 'Der Brief selbst wird in der App nicht gespeichert. Der Satz für den Kreis gehört zum App-Stand und wird nach der Anmeldung synchronisiert.'}
              </span>
              <button
                type="button"
                onClick={handleSaveResetSettings}
                className="px-3 py-1 text-xs font-semibold rounded-xl bg-[#EDE8DE] hover:bg-[#E2DBD0] text-[#1C261F] transition-colors cursor-pointer"
              >
                {isEn ? 'Save snippet' : isLv ? 'Saglabāt fragmentu' : 'Snippet sichern'}
              </button>
            </div>
          </div>

          {/* Gentle Restart */}
          <div className="pt-2 border-t border-[#DDD6C8]/60 flex items-center justify-between">
            <span className="text-xs text-[#556358]">
              {isEn ? 'Realign after a pause?' : isLv ? 'Pielāgoties pēc pauzes?' : 'Nach einer Pause neu ausrichten?'}
            </span>
            <button
              type="button"
              onClick={() => {
                if (
                  window.confirm(
                    isEn
                      ? 'Do you want to restart the reset from Day 0 without any blame?'
                      : isLv
                      ? 'Vai vēlaties atsākt Reset no 0. dienas bez pārmetumiem?'
                      : 'Möchtest du den Reset ohne Vorwurf auf Tag 0 neu starten?'
                  )
                ) {
                  onUpdateResetSettings?.({
                    currentDay: 0,
                    completedDays: [],
                    startDate: getLocalDateString(),
                    hasDismissedPauseBanner: false,
                  });
                }
              }}
              className="px-3 py-1.5 text-xs font-semibold text-stone-700 bg-white border border-[#DDD6C8] hover:bg-[#FAF7F2] rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-stone-500" />
              <span>{isEn ? 'Gentle Restart (Day 0)' : isLv ? 'Maigs restarts (0. diena)' : 'Sanfter Neustart (Tag 0)'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Calendar Integration (Google OAuth SSO + ICS Import) */}
      <div className="rooted-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#2E4736]" />
            <h3 className="text-sm font-bold text-[#1C261F] font-serif">
              {isEn ? 'Google Calendar & Calendar Import' : isLv ? 'Google Calendar un kalendāra imports' : 'Google Kalender & Kalender-Import'}
            </h3>
          </div>
          {state.googleCalendar?.connected && (
            <span className="text-[11px] font-semibold bg-[#EAF0EB] text-[#203626] px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <Check className="w-3.5 h-3.5 text-[#2E4736]" /> {isEn ? 'Connected' : isLv ? 'Savienots' : 'Verbunden'}
            </span>
          )}
        </div>

        <p className="text-xs text-[#556358] leading-relaxed">
          {isEn ? (
            <>Connect Rooted via <strong>Single Sign-On (Google OAuth 2.0)</strong> to see your real Google Calendar events directly in your timeline.</>
          ) : isLv ? (
            <>Savienojiet Rooted ar <strong>Single Sign-On (Google OAuth 2.0)</strong>, lai redzētu Google Calendar notikumus savā laika joslā.</>
          ) : (
            <>Verbinde Rooted via <strong>Single Sign-On (Google OAuth 2.0)</strong>, um deine echten Google-Kalender-Termine direkt in deiner Timeline zu sehen.</>
          )}
        </p>

        {/* Google OAuth & Demo Box (Client ID input hidden for regular users, only shown in Developer mode) */}
        <div className="p-4 bg-[#FAF7F2] rounded-xl border border-[#DDD6C8] space-y-3">
          {isFeatureEnabled('enableDeveloperSettings') && (
            <div>
              <label className="block text-xs font-semibold text-[#556358] mb-1">
                Google Cloud OAuth Client ID (Admin / Entwickler)
              </label>
              <input
                type="text"
                value={gcalClientId}
                onChange={(e) => setGcalClientId(e.target.value)}
                placeholder={isEn ? 'e.g. 123456789-abc.apps.googleusercontent.com' : 'z.B. 123456789-abc.apps.googleusercontent.com'}
                className="rooted-input w-full text-xs px-3 py-2 font-mono text-[11px]"
              />
              <p className="text-[10px] text-[#7C8B80] mt-1">
                {isEn ? (
                  <>Set centrally via <code className="bg-[#EDE8DE] px-1 py-0.5 rounded">VITE_GOOGLE_CLIENT_ID</code> for <code className="bg-[#EDE8DE] px-1 py-0.5 rounded">{window.location.origin}</code>.</>
                ) : (
                  <>Zentral für alle Nutzer über <code className="bg-[#EDE8DE] px-1 py-0.5 rounded">VITE_GOOGLE_CLIENT_ID</code> hinterlegbar (<code className="bg-[#EDE8DE] px-1 py-0.5 rounded">{window.location.origin}</code>).</>
                )}
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-1">
            {getEffectiveGoogleClientId(gcalClientId) && !state.googleCalendar?.connected && (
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
                <span>{isEn ? 'Connect Google Calendar' : isLv ? 'Savienot Google Calendar' : 'Mit Google Kalender verbinden'}</span>
              </button>
            )}
            {state.googleCalendar?.connected && (
              <>
                <button
                  type="button"
                  onClick={handleSyncTodayEvents}
                  disabled={gcalLoading}
                  className="rooted-btn-primary px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${gcalLoading ? 'animate-spin' : ''}`} />
                  <span>{isEn ? 'Sync events' : isLv ? 'Sinhronizēt notikumus' : 'Termine synchronisieren'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDisconnectGoogleCalendar}
                  className="px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Unlink className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Disconnect' : isLv ? 'Atvienot' : 'Trennen'}</span>
                </button>
              </>
            )}

            {/* Instant Test Option */}
            <button
              type="button"
              onClick={handleDemoCalendarSync}
              className="px-3 py-2 text-xs font-semibold text-[#556358] bg-[#EDE8DE] hover:bg-[#E2DBD0] rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              title={isEn ? 'Loads 2 sample events into the timeline to test the layout' : 'Lädt 2 Beispiel-Termine in die Timeline, um die Optik sofort zu testen'}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#2E4736]" />
              <span>{isEn ? 'Test demo calendar' : isLv ? 'Testēt demonstrācijas kalendāru' : 'Demo-Kalender testen'}</span>
            </button>
          </div>
        </div>

        {/* Instant Offline Import via .ics file */}
        <div className="pt-2 border-t border-[#DDD6C8]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-xs font-semibold text-[#1C261F] flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[#556358]" />
              {isEn ? 'Import offline calendar file (.ics)' : isLv ? 'Importēt bezsaistes kalendāra failu (.ics)' : 'Offline-Kalenderdatei importieren (.ics)'}
            </h4>
            <p className="text-[11px] text-[#556358]">
              {isEn ? 'Export a .ics file from Google, Apple, or Outlook and upload it here.' : isLv ? 'Eksportējiet .ics failu un augšupielādējiet šeit.' : 'Exportiere eine .ics Datei aus Google, Apple oder Outlook und lade sie hier hinein.'}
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
            <span>{isEn ? 'Choose .ics file' : isLv ? 'Izvēlēties .ics failu' : '.ics Datei wählen'}</span>
          </button>
        </div>
      </div>

      {/* Notion & Knowledge Management */}
      {isFeatureEnabled('enableNotionExport') && (
      <div className="rooted-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#2E4736]" />
          <h3 className="text-sm font-bold text-[#1C261F] font-serif">
            {isEn ? 'Notion & Knowledge Management: Architecture & Privacy' : isLv ? 'Notion un zināšanu pārvaldība' : 'Notion & Wissensmanagement: Architektur & Datenschutz'}
          </h3>
        </div>

        <p className="text-xs text-[#556358] leading-relaxed">
          {isEn
            ? 'You use Notion privately for vision, identity, and long-term journaling. Rooted is designed as a daily, action-oriented companion — not a duplicate of your Notion database.'
            : isLv
            ? 'Jūs izmantojat Notion privāti vīzijai un ilgtermiņa žurnālam. Rooted ir izstrādāts kā ikdienas darbības pavadonis.'
            : 'Du nutzt Notion privat für Vision, Identität und langfristiges Journaling. Rooted ist als täglicher, handlungsorientierter Begleiter konzipiert — nicht als Duplikat deiner Notion-Datenbank.'}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          <div className="p-3.5 bg-[#FAF7F2] rounded-xl border border-[#DDD6C8] space-y-1.5">
            <h4 className="text-xs font-semibold text-[#1C261F] flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-[#2E4736]" /> {isEn ? 'Selective Import' : isLv ? 'Selektīvs imports' : 'Selektiver Import'}
            </h4>
            <p className="text-[11px] text-[#556358] leading-relaxed">
              {isEn ? (
                <>You copy images and guiding phrases into the <strong>Vision Board</strong> yourself. The app does not read your Notion pages. What you add follows the same path as the rest of your state.</>
              ) : isLv ? (
                <>Attēlus un vadošās frāzes tu pats ieliec <strong>vīzijas dēlī</strong>. Lietotne nelasa tavas Notion lapas. Tas, ko pievieno, iet pa to pašu ceļu kā pārējais stāvoklis.</>
              ) : (
                <>Bilder und Leitsätze übernimmst du selbst ins <strong>Vision Board</strong>. Die App liest deine Notion-Seiten nicht. Was du hinzufügst, folgt demselben Weg wie der übrige Stand.</>
              )}
            </p>
          </div>

          <div className="p-3.5 bg-[#FAF7F2] rounded-xl border border-[#DDD6C8] space-y-1.5">
            <h4 className="text-xs font-semibold text-[#1C261F] flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5 text-[#2E4736]" /> {isEn ? '1-Click Markdown Export' : isLv ? '1-klikšķa Markdown eksports' : '1-Klick Markdown-Export'}
            </h4>
            <p className="text-[11px] text-[#556358] leading-relaxed">
              {isEn
                ? 'Copy your day with check-in, completed commitments, and reflection as clean Markdown straight into your personal Notion journal.'
                : 'Kopiere deinen Tag mit Check-in, erledigten Commitments und Reflexion sofort als sauberes Markdown in dein persönliches Notion-Tagebuch.'}
            </p>
          </div>

          <div className="p-3.5 bg-[#FAF7F2] rounded-xl border border-[#DDD6C8] space-y-1.5">
            <h4 className="text-xs font-semibold text-[#1C261F] flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-[#7C8B80]" /> {isEn ? 'No Notion connection' : isLv ? 'Nav Notion savienojuma' : 'Keine Notion-Verbindung'}
            </h4>
            <p className="text-[11px] text-[#556358] leading-relaxed">
              {isEn
                ? 'There is no Notion connection. You copy the day yourself as Markdown. Notion only sees what you paste there.'
                : isLv
                ? 'Notion savienojuma nav. Dienu tu nokopē pats kā Markdown. Notion redz tikai to, ko tu tur ielīmē.'
                : 'Es gibt keine Verbindung zu Notion. Du kopierst den Tag selbst als Markdown. Notion sieht nur, was du dort einfügst.'}
            </p>
          </div>
        </div>
      </div>
      )}

      {/* 2. KI-Begleiter (Optional) */}
      {isFeatureEnabled('enableAiChat') && (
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
              <Check className="w-3 h-3 text-[#2E4736]" /> {isEn ? 'API active' : isLv ? 'API aktīvs' : 'API aktiv'}
            </span>
          ) : (
            <span className="text-[11px] text-[#7C8B80] bg-[#F5F2EB] px-2.5 py-0.5 rounded-full">
              {isEn ? 'Local wisdom active (no key needed)' : isLv ? 'Vietējā gudrība aktīva (atslēga nav nepieciešama)' : 'Lokale Weisheit aktiv (kein Key nötig)'}
            </span>
          )}
        </div>

        <p className="text-xs text-[#556358] leading-relaxed">
          {t.aiConfigDesc}
        </p>

        <form onSubmit={handleSaveAi} className="space-y-4 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#556358] mb-1">
                {t.apiProviderLabel}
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
                <option value="openrouter">{isEn ? 'OpenRouter (Recommended)' : isLv ? 'OpenRouter (Ieteicams)' : 'OpenRouter (Empfohlen)'}</option>
                <option value="openai">OpenAI</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#556358] mb-1">
                {isEn ? 'Model' : isLv ? 'Modelis' : 'Modell'}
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
              <Key className="w-3.5 h-3.5 text-[#556358]" /> API Key
            </label>
            <input
              type="password"
              value={aiApiKey}
              onChange={(e) => setAiApiKey(e.target.value)}
              placeholder={isEn ? 'sk-or-v1-... or sk-proj-...' : 'sk-or-v1-... oder sk-proj-...'}
              className="rooted-input w-full text-xs px-3 py-2 font-mono"
            />
            <p className="text-[11px] text-[#7C8B80] mt-1">
              {isEn
                ? 'Your API keys (OpenRouter / OpenAI and Groq / OpenAI Whisper) stay exclusively on this device (localStorage) and are stripped out before any Supabase cloud sync. Only when you use an AI feature or Whisper with your consent are the relevant inputs sent to your chosen provider (OpenRouter, OpenAI, or Groq); without a Whisper key, voice input uses your browser’s Web Speech API.'
                : isLv
                ? 'Jūsu API atslēgas (OpenRouter / OpenAI un Groq / OpenAI Whisper) paliek tikai šajā ierīcē (localStorage) un tiek izfiltrētas pirms Supabase mākoņa sinhronizācijas. Tikai lietojot AI vai Whisper ar jūsu piekrišanu, dati tiek sūtīti izvēlētajam sniedzējam (OpenRouter, OpenAI vai Groq); bez Whisper atslēgas balss ievade izmanto pārlūka Web Speech API.'
                : 'Deine API-Schlüssel (OpenRouter / OpenAI sowie Groq / OpenAI Whisper) bleiben ausschließlich auf diesem Gerät (localStorage) und werden vor einer Supabase-Cloud-Synchronisation herausgefiltert. Erst wenn du KI-Funktionen oder Whisper mit deiner Einwilligung nutzt, gehen die jeweiligen Eingaben an den gewählten Anbieter (OpenRouter, OpenAI oder Groq); ohne Whisper-Schlüssel nutzt die Spracheingabe die Web Speech API deines Browsers.'}
            </p>
          </div>

          {/* Whisper Speech Recognition */}
          <div className="pt-4 border-t border-[#DDD6C8]/60 space-y-3">
            <div className="flex items-center gap-2">
              <Mic className="w-4 h-4 text-[#2E4736]" />
              <h4 className="text-xs font-bold text-[#1C261F]">
                {isEn ? 'Voice Recording & Whisper Transcription' : isLv ? 'Balss ieraksts un Whisper transkripcija' : 'Sprachaufnahme & Whisper-Transkription'}
              </h4>
            </div>
            <p className="text-[11px] text-[#556358] leading-relaxed">
              {isEn ? (
                <>Standard browser dictation uses the Web Speech API. With an optional <strong>Whisper</strong> key (Groq or OpenAI), voice notes are recorded via microphone and transcribed after your consent.</>
              ) : isLv ? (
                <>Standarta pārlūka diktāts izmanto Web Speech API. Ar izvēles <strong>Whisper</strong> atslēgu (Groq vai OpenAI) balss piezīmes tiek transkribētas pēc jūsu piekrišanas.</>
              ) : (
                <>Standard-Browser-Diktat nutzt die Web Speech API. Mit optionalem <strong>Whisper</strong>-Schlüssel (Groq oder OpenAI) werden Audionotizen nach deiner Einwilligung präzise transkribiert.</>
              )}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#556358] mb-1">
                  {isEn ? 'Whisper Provider' : isLv ? 'Whisper sniedzējs' : 'Whisper Anbieter'}
                </label>
                <select
                  value={whisperProvider}
                  onChange={(e) => setWhisperProvider(e.target.value as 'groq' | 'openai')}
                  className="rooted-input w-full text-xs px-3 py-2"
                >
                  <option value="groq">{isEn ? 'Groq Whisper (Recommended, ultra-fast, ~$0.0007/min)' : 'Groq Whisper (Empfohlen, ultraschnell, ~$0.0007/min)'}</option>
                  <option value="openai">OpenAI Whisper (whisper-1, ~$0.006/min)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#556358] mb-1">
                  {isEn ? 'Whisper API Key (Groq or OpenAI)' : isLv ? 'Whisper API atslēga (Groq vai OpenAI)' : 'Whisper API-Key (Groq oder OpenAI)'}
                </label>
                <input
                  type="password"
                  value={whisperApiKey}
                  onChange={(e) => setWhisperApiKey(e.target.value)}
                  placeholder={isEn ? 'gsk_... or sk-...' : 'gsk_... oder sk-...'}
                  className="rooted-input w-full text-xs px-3 py-2 font-mono text-[11px]"
                />
              </div>
            </div>
            <p className="text-[10px] text-[#7C8B80]">
              {isEn ? (
                <>Tip: A free API key from <a href="https://console.groq.com" target="_blank" rel="noreferrer" className="underline font-medium text-[#2E4736]">Groq Console</a> delivers instant real-time transcriptions.</>
              ) : (
                <>Tipp: Ein kostenloser API-Key bei <a href="https://console.groq.com" target="_blank" rel="noreferrer" className="underline font-medium text-[#2E4736]">Groq Console</a> liefert sofortige Transkriptionen in Echtzeit.</>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={handleRevokeAiConsent}
              className="px-3 py-1.5 rounded-xl border border-[#DDD6C8] bg-white hover:bg-[#FAF7F2] text-[11px] font-semibold text-[#556358] hover:text-[#1C261F] transition-colors cursor-pointer"
            >
              {aiConsentRevokedNotice
                ? isEn
                  ? '✓ AI & Whisper consent revoked'
                  : isLv
                  ? '✓ AI un Whisper piekrišana atsaukta'
                  : '✓ KI- & Whisper-Einwilligung widerrufen'
                : isEn
                ? 'Revoke AI & Whisper consent'
                : isLv
                ? 'Atsaukt AI un Whisper piekrišanu'
                : 'KI- & Whisper-Einwilligung widerrufen'}
            </button>

            <button
              type="submit"
              className="rooted-btn-primary px-4 py-2 text-xs cursor-pointer shadow-sm"
            >
              {aiSavedNotice ? (
                <span className="flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> {t.saved}
                </span>
              ) : (
                isEn ? 'Save AI & Voice Settings' : isLv ? 'Saglabāt AI un balss iestatījumus' : 'KI- & Spracheinstellungen speichern'
              )}
            </button>
          </div>
        </form>
      </div>
      )}

      {/* 3. Supabase Cloud Synchronization (Multi-Device) */}
      <div className="rooted-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cloud className="w-4 h-4 text-[#2E4736]" />
            <h3 className="text-sm font-bold text-[#1C261F] font-serif">
              {isEn ? 'Rooted Cloud (Multi-Device Sync)' : isLv ? 'Rooted Cloud (Vairāku ierīču sinhronizācija)' : 'Rooted Cloud (Multi-Device Synchronisation)'}
            </h3>
          </div>
          {state.supabaseSettings?.connected ? (
            <span className="text-[11px] font-semibold bg-[#EAF0EB] text-[#203626] px-2.5 py-0.5 rounded-full flex items-center gap-1 border border-[#BFD4C3]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2E4736]" /> {isEn ? 'Cloud Active' : isLv ? 'Mākonis aktīvs' : 'Cloud Aktiv'}
            </span>
          ) : (
            <span className="text-[11px] font-medium bg-[#EDE8DE] text-[#556358] px-2.5 py-0.5 rounded-full">
              {isEn ? 'Local (Not synced)' : isLv ? 'Vietējais (nav sinhronizēts)' : 'Lokal (Nicht synchronisiert)'}
            </span>
          )}
        </div>

        <p className="text-xs text-[#556358] leading-relaxed">
          {isEn ? (
            <>After signing in with Google or an email link, your app state syncs to Supabase in the EU (Frankfurt). Personal AI and Whisper API keys stay on this device and are excluded from sync. You can turn off automatic sync or delete your server copy here.</>
          ) : isLv ? (
            <>Pēc pieteikšanās ar Google vai e-pasta saiti lietotnes stāvoklis tiek sinhronizēts ar Supabase serveri ES (Frankfurte). Personīgās AI un Whisper API atslēgas paliek šajā ierīcē un netiek sinhronizētas. Vari izslēgt automātisko sinhronizāciju vai dzēst servera kopiju šeit.</>
          ) : (
            <>Nach der Anmeldung mit Google oder E-Mail-Link wird dein App-Stand mit Supabase in der EU (Frankfurt) synchronisiert. Eigene KI- und Whisper-API-Schlüssel bleiben auf diesem Gerät und werden nicht synchronisiert. Du kannst die automatische Synchronisierung ausschalten oder deine Server-Kopie hier löschen.</>
          )}
        </p>

        {/* Account Status / Login Card */}
        <div className="p-4 bg-white rounded-2xl border border-[#DDD6C8] shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EAF0EB] text-[#2E4736] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#1C261F]">
                  {state.supabaseSettings?.userEmail
                    ? isEn ? `Signed in as ${state.supabaseSettings.userEmail}` : isLv ? `Pieslēdzies kā ${state.supabaseSettings.userEmail}` : `Angemeldet als ${state.supabaseSettings.userEmail}`
                    : isEn ? 'Central User Account (Recommended)' : isLv ? 'Centrālais lietotāja konts (Ieteicams)' : 'Zentrales Benutzerkonto (Empfohlen)'}
                </div>
                <div className="text-[11px] text-[#556358]">
                  {state.supabaseSettings?.userEmail
                    ? isEn ? 'Your state is stored with this account on the Supabase server in the EU (Frankfurt).' : isLv ? 'Tavs stāvoklis tiek glabāts ar šo kontu Supabase serverī ES (Frankfurte).' : 'Dein Stand liegt mit diesem Konto auf dem Supabase-Server in der EU (Frankfurt).'
                    : isEn ? 'Sign in with Google or email when you want this device and your others to share the same state.' : isLv ? 'Pieslēdzies ar Google vai e-pastu, ja vēlies, lai šī un citas ierīces dala vienu stāvokli.' : 'Melde dich mit Google oder E-Mail an, wenn dieses Gerät und deine anderen denselben Stand teilen sollen.'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {state.supabaseSettings?.userEmail ? (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="px-3.5 py-1.5 text-xs font-semibold text-stone-700 bg-[#EDE8DE] hover:bg-[#DDD6C8] rounded-xl transition-colors cursor-pointer"
                >
                  {isEn ? 'Sign Out' : isLv ? 'Izrakstīties' : 'Abmelden'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAuthModal}
                  className="px-4 py-2 text-xs font-bold text-white bg-[#2E4736] hover:bg-[#203626] rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Key className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Create Account / Sign In' : isLv ? 'Izveidot kontu / Pieslēgties' : 'Account erstellen / Anmelden'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Quick Actions & Auto-Sync toggle for users */}
          <div className="pt-2 border-t border-[#DDD6C8]/60 flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={supabaseAutoSync}
                onChange={(e) => {
                  setSupabaseAutoSync(e.target.checked);
                  if (onUpdateSupabaseSettings) {
                    onUpdateSupabaseSettings({
                      ...(state.supabaseSettings || { connected: false }),
                      autoSync: e.target.checked,
                    });
                  }
                }}
                className="rounded border-[#BDB3A1] text-[#2E4736] focus:ring-[#2E4736] w-4 h-4 cursor-pointer"
              />
              <span className="text-xs text-[#1C261F] font-medium">
                {isEn ? 'Auto-sync on changes' : isLv ? 'Automātiska sinhronizācija' : 'Auto-Sync bei Änderungen'}
              </span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={supabaseSyncing}
                onClick={handleManualPush}
                className="rooted-btn-primary px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>
                  {supabaseSyncing
                    ? isEn ? 'Saving...' : isLv ? 'Saglabā...' : 'Sichere...'
                    : isEn ? 'Save to Cloud now' : isLv ? 'Saglabāt mākonī' : 'Jetzt in Cloud sichern'}
                </span>
              </button>

              <button
                type="button"
                disabled={supabaseSyncing}
                onClick={handleManualPull}
                className="rooted-btn-secondary px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer text-amber-900 border-amber-300 hover:bg-amber-50 disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5 text-amber-800" />
                <span>{isEn ? 'Load from Cloud' : isLv ? 'Ielādēt no mākoņa' : 'Aus Cloud laden'}</span>
              </button>
            </div>
          </div>

          {/* #36 Delete Server Copy & Delete Account Buttons */}
          <div className="pt-2.5 border-t border-[#DDD6C8]/60 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-[#556358]">
              {isEn
                ? 'Server data control (GDPR):'
                : isLv
                ? 'Servera datu kontrole (VDAR):'
                : 'Kontrolle über deine Server-Daten:'}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={supabaseDeleting}
                onClick={handleDeleteCloudCopy}
                className="px-3 py-1.5 text-xs font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5 text-amber-800" />
                <span>
                  {isEn
                    ? 'Delete server copy in Supabase'
                    : isLv
                    ? 'Dzēst servera kopiju Supabase'
                    : 'Server-Kopie in Supabase löschen'}
                </span>
              </button>

              {state.supabaseSettings?.userEmail && (
                <button
                  type="button"
                  disabled={supabaseDeleting}
                  onClick={handleDeleteAccountAndServerData}
                  className="px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-700" />
                  <span>
                    {isEn
                      ? 'Delete account & server data'
                      : isLv
                      ? 'Dzēst kontu un servera datus'
                      : 'Konto & Server-Daten löschen'}
                  </span>
                </button>
              )}
            </div>
          </div>

          {state.supabaseSettings?.lastSyncedAt && (
            <p className="text-[10px] text-[#7C8B80]">
              {isEn ? 'Last cloud sync:' : isLv ? 'Pēdējā sinhronizācija:' : 'Letzter Cloud-Sync:'}{' '}
              {new Date(state.supabaseSettings.lastSyncedAt).toLocaleString(isEn ? 'en-US' : isLv ? 'lv-LV' : 'de-DE')}
            </p>
          )}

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
        </div>

        {/* Developer & Custom Database Accordion */}
        {isFeatureEnabled('enableDeveloperSettings') && (
        <div className="pt-2 border-t border-[#DDD6C8]/60">
          <button
            type="button"
            onClick={() => setShowAdvancedDb((prev) => !prev)}
            className="flex items-center justify-between w-full text-left text-xs font-semibold text-[#556358] hover:text-[#1C261F] transition-colors cursor-pointer py-1"
          >
            <span className="flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-[#2E4736]" />
              <span>
                {isEn
                  ? 'Developer / Custom Supabase Database & SQL Setup (Optional)'
                  : isLv
                  ? 'Izstrādātājs / Pielāgota Supabase datubāze un SQL (neobl.)'
                  : 'Entwickler / Eigene Supabase-Datenbank & SQL-Setup (Optional)'}
              </span>
            </span>
            {showAdvancedDb ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showAdvancedDb && (
            <div className="mt-3 p-4 bg-[#FAF7F2] rounded-2xl border border-[#DDD6C8] space-y-4 animate-fade-in">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-[#203626] leading-relaxed">
                {isEn ? (
                  <><strong>Pre-configured Central Database:</strong> Your Rooted installation connects by default to your hosted Supabase instance. Users do <strong>not</strong> need to register at Supabase — they simply create their account in the app.</>
                ) : (
                  <><strong>Vorkonfigurierte Zentral-Datenbank:</strong> Deine Rooted-Installation verbindet sich standardmäßig mit deiner gehosteten Supabase-Instanz. Deine Nutzer müssen sich <strong>nicht</strong> bei Supabase registrieren, sondern erstellen einfach ihr Benutzerkonto in der App.</>
                )}
              </div>

              <form onSubmit={handleSaveSupabase} className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#556358] mb-1">
                      {isEn ? 'Supabase Project URL' : 'Supabase Projekt-URL'}
                    </label>
                    <input
                      type="text"
                      value={supabaseUrl}
                      onChange={(e) => setSupabaseUrl(e.target.value)}
                      placeholder={DEFAULT_SUPABASE_URL}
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

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={supabaseTesting}
                    onClick={handleTestSupabaseConnection}
                    className="rooted-btn-primary px-3.5 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${supabaseTesting ? 'animate-spin' : ''}`} />
                    <span>{supabaseTesting ? (isEn ? 'Testing connection...' : 'Teste Verbindung...') : (isEn ? 'Test Connection' : 'Verbindung testen')}</span>
                  </button>

                  <button
                    type="submit"
                    className="px-3.5 py-1.5 text-xs font-semibold text-[#556358] bg-[#EDE8DE] hover:bg-[#E2DBD0] rounded-xl cursor-pointer transition-colors ml-auto"
                  >
                    {t.saveSettings}
                  </button>
                </div>
              </form>

              {/* 1-Click SQL Setup Helper */}
              <div className="pt-3 border-t border-[#DDD6C8]/60 space-y-2">
                <button
                  type="button"
                  onClick={() => setShowSqlGuide((prev) => !prev)}
                  className="flex items-center justify-between w-full text-left text-xs font-semibold text-[#2E4736] hover:text-[#1C261F] transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5" />
                    <span>
                      {isEn
                        ? 'SQL Setup for Supabase (Fixes Error 42501 Permission Denied)'
                        : 'SQL-Setup für Supabase (Behebt Fehler 42501 Permission Denied)'}
                    </span>
                  </span>
                  {showSqlGuide ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>

                {showSqlGuide && (
                  <div className="p-3 bg-white rounded-xl border border-[#DDD6C8] space-y-2 text-xs text-[#556358]">
                    <ol className="list-decimal list-inside space-y-1 leading-relaxed text-[11px]">
                      {isEn ? (
                        <>
                          <li>Open your Supabase Dashboard at <a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer" className="underline font-semibold text-[#2E4736]">supabase.com</a>.</li>
                          <li>Select your project and click <strong>SQL Editor</strong> on the left.</li>
                          <li>Click <strong>New query</strong>, paste the script, and press <strong>Run</strong>:</li>
                        </>
                      ) : (
                        <>
                          <li>Öffne dein Supabase Dashboard auf <a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer" className="underline font-semibold text-[#2E4736]">supabase.com</a>.</li>
                          <li>Wähle dein Projekt und klicke links auf <strong>SQL Editor</strong>.</li>
                          <li>Klicke auf <strong>New query</strong>, füge das Skript ein und drücke <strong>Run</strong>:</li>
                        </>
                      )}
                    </ol>

                    <div className="relative mt-2">
                      <pre className="p-2.5 bg-[#1C261F] text-[#EDE8DE] rounded-lg text-[10px] font-mono overflow-x-auto leading-relaxed max-h-36">
                        {rootedSyncSchemaSql}
                      </pre>
                      <button
                        type="button"
                        onClick={handleCopySql}
                        className="absolute top-2 right-2 px-2 py-1 bg-white/20 hover:bg-white/30 text-white rounded text-[10px] font-semibold flex items-center gap-1 backdrop-blur-sm cursor-pointer transition-colors"
                      >
                        {sqlCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{sqlCopied ? (isEn ? 'Copied!' : 'Kopiert!') : (isEn ? 'Copy SQL' : 'SQL kopieren')}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        )}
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
          {isEn
            ? 'Download a JSON file of your state here and restore it later if you want your own copy. “Reset everything” below clears the state on this device only. To delete your server copy in Supabase or your account, use the deletion buttons in the Rooted Cloud section above. Chapter audiobook files are loaded separately from Supabase Storage — those are the chapters, not your entries.'
            : isLv
            ? 'Šeit vari lejupielādēt sava stāvokļa JSON failu un vēlāk to atjaunot. “Atiestatīt visu” zemāk iztīra tikai šo ierīci. Lai dzēstu savu kopiju Supabase serverī vai kontu, izmanto dzēšanas pogas Rooted Cloud sadaļā augstāk. Nodaļu audiogrāmatas faili tiek ielādēti atsevišķi no Supabase krātuves — tās ir nodaļas, nevis tavi ieraksti.'
            : 'Hier lädst du eine JSON-Datei deines Stands herunter und kannst sie später wieder einspielen. „Alles zurücksetzen“ weiter unten leert den Stand nur auf diesem Gerät. Um deine Server-Kopie in Supabase oder dein Konto zu löschen, nutze die Lösch-Buttons im Bereich „Rooted Cloud“ direkt darüber. Die Hörbuch-Dateien der Kapitel kommen getrennt aus dem Supabase-Speicher — das sind die Kapitel, nicht deine Einträge.'}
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
          {listLocalBackups().length > 0 && (
            <>
              <label className="text-xs" htmlFor="local-backup">{t.localBackups}</label>
              <span className="text-xs">{t.localBackupNotice}</span>
              <select id="local-backup" value={backupKey || listLocalBackups()[0]} onChange={(event) => setBackupKey(event.target.value)}>
                {listLocalBackups().map((key) => (
                  <option key={key} value={key}>{key.replace('rooted_backup_', '')}</option>
                ))}
              </select>
              <button type="button" onClick={handleLocalBackup} className="rooted-btn-secondary px-4 py-2 text-xs">
                {t.localBackupRestore}
              </button>
            </>
          )}
        </div>
      </div>

      {/* 4. Sample Data & Reset */}
      <div className="rooted-card p-6 space-y-3">
        <h3 className="text-sm font-bold text-[#1C261F] font-serif">
          {isEn ? 'Sample Data & Reset' : isLv ? 'Parauga dati un atiestatīšana' : 'Testdaten & Zurücksetzen'}
        </h3>
        <p className="text-xs text-[#556358]">
          {isEn
            ? 'Would you like to try the app with prepared examples or start completely fresh?'
            : isLv
            ? 'Vai vēlaties izmēģināt lietotni ar sagatavotiem piemēriem vai sākt no nulles?'
            : 'Möchtest du die App mit vorbereiteten Beispielen ausprobieren oder ganz von vorne beginnen?'}
        </p>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => setConfirmDialog({ type: 'sample' })}
            className="px-3.5 py-1.5 text-xs font-semibold text-[#556358] bg-[#EDE8DE] hover:bg-[#E2DBD0] rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#2E4736]" />
            <span>{isEn ? 'Load sample data' : isLv ? 'Ielādēt parauga datus' : 'Beispieldaten laden'}</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmDialog({ type: 'reset' })}
            className="px-3.5 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isEn ? 'Reset everything' : isLv ? 'Atiestatīt visu' : 'Alles zurücksetzen'}</span>
          </button>
        </div>
      </div>

      {/* 5. Calendar Integration Note */}
      <div className="rooted-card overflow-hidden">
        <button
          type="button"
          onClick={() => setIsCalendarInfoOpen(true)}
          aria-haspopup="dialog"
          className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-[#FAF7F2] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#556358]" />
            <span className="text-xs font-bold text-[#1C261F] font-serif">
              {isEn ? 'Note: True Calendar Sync (Google / Apple)' : isLv ? 'Piezīme: Kalendāra sinhronizācija' : 'Hinweis: Echte Kalender-Synchronisation (Google / Apple)'}
            </span>
          </div>
        </button>

        {isCalendarInfoOpen && (
          <RootedSheet
            ariaLabel={isEn ? 'Calendar information' : isLv ? 'Kalendāra informācija' : 'Kalender-Information'}
            onClose={() => setIsCalendarInfoOpen(false)}
          >
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="h-full w-full overflow-y-auto bg-[var(--bg-card)] p-6">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h2 className="font-serif text-lg font-bold">
                {isEn ? 'Calendar information' : isLv ? 'Kalendāra informācija' : 'Kalender-Information'}
              </h2>
              <button
                type="button"
                onClick={() => setIsCalendarInfoOpen(false)}
                aria-label={isEn ? 'Close' : isLv ? 'Aizvērt' : 'Schließen'}
                className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--bg-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          <div className="text-xs text-[#556358] space-y-2 leading-relaxed">
            {isEn ? (
              <>
                <p>
                  For a single appointment you can save an <strong>.ics file</strong> and bring it into Apple or Google Calendar yourself.
                </p>
                <p>
                  If you connect Google Calendar, the app reads the events you fetch into your timeline. It does not quietly change your Google Calendar in return. Appointments kept in Rooted follow the same path as the rest of your state: on this device until you sign in, then on the Supabase server.
                </p>
              </>
            ) : isLv ? (
              <>
                <p>
                  Atsevišķam notikumam vari saglabāt <strong>.ics failu</strong> un pats to ienest Apple vai Google kalendārā.
                </p>
                <p>
                  Ja savieno Google Calendar, lietotne nolasa notikumus, kurus tu pieprasi, tavā laika joslā. Tā klusi nemaina tavu Google kalendāru pretī. Notikumi Rooted iet pa to pašu ceļu kā pārējais stāvoklis: šajā ierīcē, līdz pieslēdzies, pēc tam Supabase serverī.
                </p>
              </>
            ) : (
              <>
                <p>
                  Für einen einzelnen Termin kannst du eine <strong>.ics-Datei</strong> speichern und sie selbst in den Apple- oder Google-Kalender übernehmen.
                </p>
                <p>
                  Wenn du Google Kalender verbindest, liest die App die Termine, die du abrufst, in deine Timeline. Sie verändert deinen Google-Kalender nicht still im Gegenzug. Termine in Rooted folgen demselben Weg wie der übrige Stand: auf diesem Gerät, bis du dich anmeldest, danach auf dem Supabase-Server.
                </p>
              </>
            )}
          </div>
          </div>
          </div>
          </RootedSheet>
        )}
      </div>

      {/* 6. Ethik-Leitsätze & KI-Transparenz (Rooted) — Issue #45 */}
      <div className="rooted-card overflow-hidden">
        <button
          type="button"
          onClick={() => setIsEthicsPrinciplesOpen(true)}
          aria-haspopup="dialog"
          className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-[#FAF7F2] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#2E4736]" />
            <span className="text-xs font-bold text-[#1C261F] font-serif">
              {isEn
                ? 'Ethics Principles & AI Transparency (Rooted)'
                : isLv
                ? 'Ētikas vadlīnijas un AI caurspīdīgums (Rooted)'
                : 'Ethik-Leitsätze & KI-Transparenz (Rooted)'}
            </span>
          </div>
        </button>

        {isEthicsPrinciplesOpen && (
          <RootedSheet
            ariaLabel={isEn ? 'Ethics principles and AI transparency' : isLv ? 'Ētikas vadlīnijas un AI caurspīdīgums' : 'Ethik-Leitsätze und KI-Transparenz'}
            onClose={() => setIsEthicsPrinciplesOpen(false)}
          >
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="h-full w-full overflow-y-auto bg-[var(--bg-card)] p-6">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h2 className="font-serif text-lg font-bold">
                {isEn ? 'Ethics and AI' : isLv ? 'Ētika un AI' : 'Ethik und KI'}
              </h2>
              <button
                type="button"
                onClick={() => setIsEthicsPrinciplesOpen(false)}
                aria-label={isEn ? 'Close' : isLv ? 'Aizvērt' : 'Schließen'}
                className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--bg-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          <div className="px-6 pb-5 pt-3 text-xs text-[#556358] space-y-3 border-t border-[#DDD6C8]/60 leading-relaxed">
            <p className="text-[11px]">
              {isEn
                ? 'Our 6 binding ethical guardrails for data, AI impulses, and human self-leadership in Rooted:'
                : isLv
                ? 'Mūsu 6 saistošās ētikas vadlīnijas datiem, AI impulsiem un cilvēka pašvadībai Rooted:'
                : 'Unsere 6 verbindlichen ethischen Leitplanken für Daten, KI-Impulse und menschliche Selbstführung in Rooted:'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(isEn
                ? [
                    {
                      num: '1.',
                      title: 'Openness about Storage & AI',
                      desc: 'We state clearly when data stays on your device, when it syncs in the EU (Frankfurt), and when an external AI provider (OpenRouter, OpenAI, Groq) is involved.',
                    },
                    {
                      num: '2.',
                      title: 'Purpose Limitation & No Model Training',
                      desc: 'Your reflections serve only your own compass. Rooted never uses them for its own AI model training or external profiling (no function creep).',
                    },
                    {
                      num: '3.',
                      title: 'Explainable Impulses',
                      desc: 'Every impulse transparently displays the 2 to 3 inputs (Energy, Today’s State, Key Step) on which it is based (“Why this impulse?”).',
                    },
                    {
                      num: '4.',
                      title: 'Human Sovereignty',
                      desc: 'You decide. Every impulse is a voluntary draft suggestion you can adopt, adapt, or dismiss with one click (“Does not fit”).',
                    },
                    {
                      num: '5.',
                      title: 'Dignity without Loss Mechanics',
                      desc: 'A quiet day or a pause is never a failure. There are no punishment streaks, no point deductions, and no leaderboards.',
                    },
                    {
                      num: '6.',
                      title: 'Accountability & Correction',
                      desc: 'We take responsibility for unfitting impulses and maintain a clear feedback and improvement path.',
                    },
                  ]
                : isLv
                ? [
                    {
                      num: '1.',
                      title: 'Atklātība par datu glabāšanu un AI',
                      desc: 'Mēs skaidri norādām, kad dati paliek tavā ierīcē, kad tie tiek sinhronizēti ES (Frankfurte) un kad ir iesaistīts AI sniedzējs (OpenRouter, OpenAI, Groq).',
                    },
                    {
                      num: '2.',
                      title: 'Mērķa ierobežojums bez modeļu apmācības',
                      desc: 'Tavas refleksijas kalpo tikai tavam kompasam. Rooted tās neizmanto savu AI modeļu apmācībai vai svešiem mērķiem.',
                    },
                    {
                      num: '3.',
                      title: 'Izskaidrojami impulsi',
                      desc: 'Katrs impulss caurspīdīgi parāda 2 līdz 3 ievades (Enerģija, Stāvoklis, Galvenais solis), uz kurām tas balstās („Kāpēc šis impulss?“).',
                    },
                    {
                      num: '4.',
                      title: 'Cilvēka suverenitāte',
                      desc: 'Tu izlem. Katrs impulss ir brīvprātīgs melnraksts, ko vari pieņemt, pielāgot vai ar vienu klikšķi („Neder“) noraidīt.',
                    },
                    {
                      num: '5.',
                      title: 'Cieņa bez zaudējumu mehānikas',
                      desc: 'Klusa diena vai pauze nav neveiksme. Nav sodu par sērijām, punktu atņemšanas vai reitingu tabulu.',
                    },
                    {
                      num: '6.',
                      title: 'Atbildība un korekcija',
                      desc: 'Mēs uzņemamies atbildību par nepiemērotiem impulsiem un nodrošinām skaidru atgriezeniskās saites un uzlabošanas ceļu.',
                    },
                  ]
                : [
                    {
                      num: '1.',
                      title: 'Offenheit über Speicher & KI',
                      desc: 'Wir sagen klar, wann Daten auf deinem Gerät bleiben, wann sie in der EU (Frankfurt) synchronisiert werden und wann ein KI-Anbieter (OpenRouter, OpenAI, Groq) beteiligt ist.',
                    },
                    {
                      num: '2.',
                      title: 'Zweckbindung ohne eigenes Modelltraining',
                      desc: 'Deine Reflexionen dienen ausschließlich deinem eigenen Kompass. Rooted nutzt sie nicht für eigenes KI-Training oder fremde Zwecke (kein Function Creep).',
                    },
                    {
                      num: '3.',
                      title: 'Erklärbare Impulse',
                      desc: 'Jeder Impuls zeigt transparent die 2 bis 3 Angaben (Energie, Zustand, Kernschritt), auf denen er beruht („Warum dieser Impuls?“).',
                    },
                    {
                      num: '4.',
                      title: 'Menschliche Souveränität',
                      desc: 'Du entscheidest. Jeder Impuls ist ein freiwilliger Vorschlag (Entwurf), den du annehmen, anpassen oder mit einem Klick („Passt nicht“) verwerfen kannst.',
                    },
                    {
                      num: '5.',
                      title: 'Würde ohne Verlustmechanik',
                      desc: 'Ein stiller Tag oder eine Pause ist kein Scheitern. Es gibt keine Straf-Streaks, keinen Punkteabzug und keine Ranglisten.',
                    },
                    {
                      num: '6.',
                      title: 'Verantwortung & Korrektur',
                      desc: 'Wir übernehmen Verantwortung für unpassende Impulse und halten einen klaren Melde- und Verbesserungsweg bereit.',
                    },
                  ]
              ).map((item) => (
                <div
                  key={item.num}
                  className="p-3 rounded-xl bg-[#FAF7F2] border border-[#DDD6C8] space-y-1"
                >
                  <div className="text-xs font-bold text-[#1C261F]">
                    {item.num} {item.title}
                  </div>
                  <p className="text-[11px] text-[#556358] leading-snug">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
          </div>
          </div>
          </RootedSheet>
        )}
      </div>

      {/* Confirmation dialog for Import / Sample / Reset */}
      {confirmDialog && (
        <RootedSheet
          ariaLabel={confirmDialog.type === 'import'
            ? isEn ? 'Restore backup?' : isLv ? 'Atjaunot dublējumu?' : 'Backup wiederherstellen?'
            : confirmDialog.type === 'sample'
            ? isEn ? 'Load sample data?' : isLv ? 'Ielādēt parauga datus?' : 'Beispieldaten laden?'
            : isEn ? 'Really reset everything?' : isLv ? 'Tiešām atiestatīt visu?' : 'Wirklich alles zurücksetzen?'}
          onClose={() => setConfirmDialog(null)}
        >
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="rooted-card w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center gap-3 mb-3 text-[#2E4736]">
              <AlertCircle className="w-6 h-6 flex-shrink-0 text-amber-600" />
              <h4 className="text-base font-serif font-bold text-[#1C261F]">
                {confirmDialog.type === 'import' && (isEn ? 'Restore backup?' : isLv ? 'Atjaunot dublējumu?' : 'Backup wiederherstellen?')}
                {confirmDialog.type === 'sample' && (isEn ? 'Load sample data?' : isLv ? 'Ielādēt parauga datus?' : 'Beispieldaten laden?')}
                {confirmDialog.type === 'reset' && (isEn ? 'Really reset everything?' : isLv ? 'Tiešām atiestatīt visu?' : 'Wirklich alles zurücksetzen?')}
              </h4>
            </div>

            <p className="text-xs text-[#556358] mb-5 leading-relaxed">
              {confirmDialog.type === 'import' &&
                (isEn
                  ? 'The state on this device will be replaced by the file. If you are signed in and sync is on, that state is sent to the server as well.'
                  : isLv
                  ? 'Stāvoklis šajā ierīcē tiks aizstāts ar failu. Ja esi pieslēdzies un sinhronizācija ir ieslēgta, šis stāvoklis aiziet arī uz serveri.'
                  : 'Der Stand auf diesem Gerät wird durch die Datei ersetzt. Bist du angemeldet und die Synchronisation ist an, geht dieser Stand auch auf den Server.')}
              {confirmDialog.type === 'sample' &&
                (isEn
                  ? 'The entries on this device will be replaced with sample data. If sync is on, that state is sent to the server as well.'
                  : isLv
                  ? 'Ieraksti šajā ierīcē tiks aizstāti ar parauga datiem. Ja sinhronizācija ir ieslēgta, šis stāvoklis aiziet arī uz serveri.'
                  : 'Die Einträge auf diesem Gerät werden durch Beispieldaten ersetzt. Ist die Synchronisation an, geht dieser Stand auch auf den Server.')}
              {confirmDialog.type === 'reset' &&
                (isEn
                  ? 'Everything on this device will be cleared: tasks, goals, check-ins, reflections, and the rest of the state. A copy already on the Supabase server stays there. The app cannot delete it.'
                  : isLv
                  ? 'Viss šajā ierīcē tiks iztīrīts: uzdevumi, mērķi, dienas atzīmes, refleksijas un pārējais stāvoklis. Kopija, kas jau ir Supabase serverī, tur paliek. Lietotne to nevar izdzēst.'
                  : 'Alles auf diesem Gerät wird geleert: Aufgaben, Ziele, Check-ins, Reflexionen und der übrige Stand. Eine Kopie, die schon auf dem Supabase-Server liegt, bleibt dort. Die App kann sie nicht löschen.')}
            </p>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 text-xs font-semibold text-[#556358] hover:text-[#1C261F] rounded-xl hover:bg-[#EDE8DE] cursor-pointer"
              >
                {t.cancel}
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
                {t.confirm}
              </button>
            </div>
          </div>
        </div>
        </RootedSheet>
      )}
    </div>
  );
};
