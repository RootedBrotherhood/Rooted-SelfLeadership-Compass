import React, { useEffect, useState } from 'react';
import { Activity, Camera, Trash2, X } from 'lucide-react';
import {
  BodyPhoto,
  Language,
  ResetSettings,
  SkillNode,
  SportActivityType,
  SportLog,
  SupabaseSettings,
} from '../types';
import { getLocalDateString } from '../utils/date';
import { RESET_CHALLENGES } from '../utils/resetGame';
import {
  getWeeklySportSummary,
} from '../utils/sportLog';
import {
  createBodyPhotoSignedUrl,
  getBodyPhotoUserId,
  removeBodyPhotoObject,
  uploadBodyPhoto,
} from '../utils/sportPhotos';

interface SportTrackingSheetProps {
  isOpen: boolean;
  language: Language;
  selectedDate: string;
  sportLogs: SportLog[];
  bodyPhotos: BodyPhoto[];
  values: string[];
  skills: SkillNode[];
  resetSettings?: ResetSettings;
  supabaseSettings?: SupabaseSettings;
  onClose: () => void;
  onSaveSportLog: (entry: SportLog) => void;
  onDeleteSportLog: (id: string) => void;
  onAddBodyPhoto: (photo: BodyPhoto) => void;
  onDeleteBodyPhoto: (id: string) => void;
}

export const SportTrackingSheet: React.FC<SportTrackingSheetProps> = ({
  isOpen,
  language,
  selectedDate,
  sportLogs,
  bodyPhotos,
  values,
  skills,
  resetSettings,
  supabaseSettings,
  onClose,
  onSaveSportLog,
  onDeleteSportLog,
  onAddBodyPhoto,
  onDeleteBodyPhoto,
}) => {
  const isEn = language === 'en';
  const isLv = language === 'lv';
  const [date, setDate] = useState(selectedDate || getLocalDateString());
  const [activityType, setActivityType] = useState<SportActivityType>('walking');
  const [duration, setDuration] = useState('');
  const [distance, setDistance] = useState('');
  const [note, setNote] = useState('');
  const [linkedValueId, setLinkedValueId] = useState('');
  const [linkedSkillId, setLinkedSkillId] = useState('');
  const [resetMissionId, setResetMissionId] = useState('');
  const [hasAccountSession, setHasAccountSession] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;
    setDate(selectedDate || getLocalDateString());
  }, [isOpen, selectedDate]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    getBodyPhotoUserId(supabaseSettings).then((userId) => {
      if (active) setHasAccountSession(Boolean(userId));
    });
    return () => {
      active = false;
    };
  }, [isOpen, supabaseSettings]);

  useEffect(() => {
    if (!isOpen || !hasAccountSession || bodyPhotos.length === 0) {
      setSignedUrls({});
      return;
    }

    let active = true;
    const refreshSignedUrls = async () => {
      const entries = await Promise.all(
        bodyPhotos.map(async (photo) => {
          try {
            return [photo.storagePath, await createBodyPhotoSignedUrl(photo.storagePath, supabaseSettings)] as const;
          } catch {
            return null;
          }
        })
      );
      if (!active) return;
      setSignedUrls(
        Object.fromEntries(entries.filter((entry): entry is readonly [string, string] => entry !== null))
      );
    };

    void refreshSignedUrls();
    const timer = window.setInterval(() => void refreshSignedUrls(), 240_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [isOpen, hasAccountSession, bodyPhotos, supabaseSettings]);

  if (!isOpen) return null;

  const t = (de: string, en: string, lv: string) => (isEn ? en : isLv ? lv : de);
  const completedMissions = new Set([
    ...(resetSettings?.gameProgress?.completedMissionsByDate?.[date] || []),
    ...(resetSettings?.gameProgress?.awardedMissions || [])
      .filter((award) => award.startsWith(`${date}:`))
      .map((award) => award.slice(date.length + 1)),
  ]);
  const resetMissions = [
    ...RESET_CHALLENGES.filter(
      (mission) => mission.stat === 'body' && completedMissions.has(mission.id)
    ).map((mission) => ({ id: mission.id, title: mission.title[language] })),
    ...(resetSettings?.customChallenges || [])
      .filter((mission) => mission.stat === 'body' && completedMissions.has(mission.id))
      .map((mission) => ({ id: mission.id, title: mission.title })),
  ];
  const canSave = Boolean(date && (Number(duration) > 0 || Number(distance) > 0));
  const weeklySummary = getWeeklySportSummary(sportLogs);

  const handleSave = () => {
    if (!canSave) return;
    onSaveSportLog({
      id: globalThis.crypto.randomUUID(),
      date,
      type: activityType,
      ...(Number(duration) > 0 ? { durationMinutes: Number(duration) } : {}),
      ...(Number(distance) > 0 ? { distanceKm: Number(distance) } : {}),
      ...(note.trim() ? { note: note.trim().slice(0, 140) } : {}),
      ...(linkedValueId ? { linkedValueId } : {}),
      ...(linkedSkillId ? { linkedSkillId } : {}),
      ...(resetMissionId ? { resetMissionId } : {}),
    });
    setActivityType('walking');
    setDuration('');
    setDistance('');
    setNote('');
    setLinkedValueId('');
    setLinkedSkillId('');
    setResetMissionId('');
    onClose();
  };

  const handleUpload = async (file?: File) => {
    if (!file) return;
    setMessage('');
    setIsUploading(true);
    try {
      const storagePath = await uploadBodyPhoto(file, supabaseSettings);
      onAddBodyPhoto({ id: globalThis.crypto.randomUUID(), date, storagePath });
      setMessage(t('Bild privat gespeichert.', 'Photo saved privately.', 'Attēls saglabāts privāti.'));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t('Speichern fehlgeschlagen.', 'Could not save.', 'Neizdevās saglabāt.'));
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeletePhoto = async (photo: BodyPhoto) => {
    try {
      await removeBodyPhotoObject(photo.storagePath, supabaseSettings);
      onDeleteBodyPhoto(photo.id);
      setMessage('');
    } catch {
      setMessage(t('Bild konnte nicht gelöscht werden.', 'Could not delete photo.', 'Neizdevās dzēst attēlu.'));
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="sport-sheet-title"
        className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-t-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 text-[var(--text-main)] sm:rounded-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[var(--accent)]" />
            <h2 id="sport-sheet-title" className="text-sm font-semibold">
              {t('Bewegung', 'Movement', 'Kustība')}
            </h2>
          </div>
          <button type="button" onClick={onClose} aria-label={t('Schließen', 'Close', 'Aizvērt')} className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--bg-muted)]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs text-[var(--text-muted)]">
            {t('Art', 'Activity', 'Aktivitāte')}
            <select value={activityType} onChange={(event) => setActivityType(event.target.value as SportActivityType)} className="rooted-input mt-1 w-full text-sm">
              <option value="walking">{t('Gehen', 'Walking', 'Iešana')}</option>
              <option value="running">{t('Laufen', 'Running', 'Skriešana')}</option>
              <option value="yoga">Yoga</option>
              <option value="other">{t('Frei', 'Other', 'Cita')}</option>
            </select>
          </label>
          <label className="text-xs text-[var(--text-muted)]">
            {t('Datum', 'Date', 'Datums')}
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="rooted-input mt-1 w-full text-sm" />
          </label>
          <label className="text-xs text-[var(--text-muted)]">
            {t('Dauer · Min.', 'Duration · min', 'Ilgums · min')}
            <input type="number" min="1" step="1" value={duration} onChange={(event) => setDuration(event.target.value)} className="rooted-input mt-1 w-full text-sm" />
          </label>
          <label className="text-xs text-[var(--text-muted)]">
            {t('Distanz · km', 'Distance · km', 'Distance · km')}
            <input type="number" min="0.1" step="0.1" value={distance} onChange={(event) => setDistance(event.target.value)} className="rooted-input mt-1 w-full text-sm" />
          </label>
        </div>

        <label className="mt-2 block text-xs text-[var(--text-muted)]">
          {t('Kurze Notiz · optional', 'Short note · optional', 'Īsa piezīme · neobligāti')}
          <input maxLength={140} value={note} onChange={(event) => setNote(event.target.value)} className="rooted-input mt-1 w-full text-sm" />
        </label>

        <div className="mt-2 grid grid-cols-2 gap-2">
          <label className="text-xs text-[var(--text-muted)]">
            {t('Wert · optional', 'Value · optional', 'Vērtība · neobligāti')}
            <select value={linkedValueId} onChange={(event) => setLinkedValueId(event.target.value)} className="rooted-input mt-1 w-full text-sm">
              <option value="">{t('Keiner', 'None', 'Nav')}</option>
              {values.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label className="text-xs text-[var(--text-muted)]">
            {t('Skill · optional', 'Skill · optional', 'Prasme · neobligāti')}
            <select value={linkedSkillId} onChange={(event) => setLinkedSkillId(event.target.value)} className="rooted-input mt-1 w-full text-sm">
              <option value="">{t('Keiner', 'None', 'Nav')}</option>
              {skills.map((skill) => <option key={skill.id} value={skill.id}>{skill.title}</option>)}
            </select>
          </label>
        </div>

        {resetMissions.length > 0 && (
          <label className="mt-2 block text-xs text-[var(--text-muted)]">
            {t('Dokumentiert eine Reset-Mission?', 'Recording a Reset mission?', 'Vai dokumentē Reset misiju?')}
            <select value={resetMissionId} onChange={(event) => setResetMissionId(event.target.value)} className="rooted-input mt-1 w-full text-sm">
              <option value="">{t('Nein', 'No', 'Nē')}</option>
              {resetMissions.map((mission) => <option key={mission.id} value={mission.id}>{mission.title}</option>)}
            </select>
          </label>
        )}

        <button type="button" disabled={!canSave} onClick={handleSave} className="rooted-btn-primary mt-3 w-full px-3 py-2 text-xs disabled:opacity-40">
          {t('Einheit speichern', 'Save activity', 'Saglabāt aktivitāti')}
        </button>

        <section className="mt-5 border-t border-[var(--border-subtle)] pt-4">
          <h3 className="mb-2 text-xs font-semibold">{t('Dein Verlauf · Wochen', 'Your weekly history', 'Tavs nedēļas pārskats')}</h3>
          <div className="space-y-1">
            {weeklySummary.map((week) => (
              <div key={week.weekStart} className="flex justify-between gap-3 text-xs text-[var(--text-muted)]">
                <span>{new Date(`${week.weekStart}T12:00:00`).toLocaleDateString(language, { day: 'numeric', month: 'short' })}</span>
                <span>{week.entries ? `${week.durationMinutes} min · ${week.distanceKm.toFixed(1)} km` : '—'}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 space-y-1">
            {sportLogs.slice(-5).reverse().map((log) => (
              <div key={log.id} className="flex items-center justify-between gap-3 rounded-lg bg-[var(--bg-muted)] px-2 py-1.5 text-xs">
                <span>{log.date} · {log.type} · {[log.durationMinutes ? `${log.durationMinutes} min` : '', log.distanceKm ? `${log.distanceKm} km` : ''].filter(Boolean).join(' · ')}</span>
                <button type="button" onClick={() => onDeleteSportLog(log.id)} aria-label={t('Einheit löschen', 'Delete activity', 'Dzēst aktivitāti')} className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-main)]">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-5 border-t border-[var(--border-subtle)] pt-4">
          <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold">
            <Camera className="h-3.5 w-3.5" />
            {t('Körperbild · freiwillig', 'Body photo · optional', 'Ķermeņa attēls · brīvprātīgi')}
          </h3>
          {hasAccountSession ? (
            <>
              <label className="rooted-btn-secondary inline-flex cursor-pointer items-center gap-2 px-3 py-2 text-xs">
                <Camera className="h-3.5 w-3.5" />
                {isUploading ? t('Speichern…', 'Saving…', 'Saglabā…') : t('Privates Bild hinzufügen', 'Add private photo', 'Pievienot privātu attēlu')}
                <input type="file" accept="image/jpeg,image/png,image/webp" disabled={isUploading} className="sr-only" onChange={(event) => void handleUpload(event.target.files?.[0])} />
              </label>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {bodyPhotos.map((photo) => (
                  <div key={photo.id} className="relative overflow-hidden rounded-lg bg-[var(--bg-muted)]">
                    {signedUrls[photo.storagePath] && <img src={signedUrls[photo.storagePath]} alt={`${photo.date}`} className="aspect-square w-full object-cover" />}
                    <span className="block p-1 text-center text-[10px] text-[var(--text-muted)]">{photo.date}</span>
                    <button type="button" onClick={() => void handleDeletePhoto(photo)} aria-label={t('Bild löschen', 'Delete photo', 'Dzēst attēlu')} className="absolute right-1 top-1 rounded-full bg-[var(--bg-card)] p-1 text-[var(--text-main)]">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-xs text-[var(--text-muted)]">
              {t('Für private Bilder brauchst du ein angemeldetes Konto. Bewegung bleibt lokal.', 'Sign in for private photos. Activities can stay local.', 'Privātiem attēliem jāpiesakās kontā. Aktivitātes paliek lokālas.')}
            </p>
          )}
          {message && <p role="status" className="mt-2 text-xs text-[var(--text-muted)]">{message}</p>}
        </section>
      </section>
    </div>
  );
};
