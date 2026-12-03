import React, { useState } from 'react';
import { TimelineItem, Goal, Language } from '../types';
import { getT } from '../utils/i18n';
import {
  formatHumanDate,
  shiftDateString,
  getLocalDateString,
  formatShortDate,
} from '../utils/date';
import { exportItemToIcs } from '../utils/ics';
import { getGoogleCalendarIntentUrl } from '../utils/googleCalendar';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  CheckCircle2,
  Circle,
  Clock,
  Download,
  Trash2,
  Edit2,
  ArrowRight,
  Sparkles,
  AlertCircle,
  Calendar,
} from 'lucide-react';

interface TimelineViewProps {
  selectedDate: string;
  language: Language;
  onSelectDate: (date: string) => void;
  items: TimelineItem[];
  goals: Goal[];
  onToggleComplete: (itemId: string) => void;
  onDeleteItem: (itemId: string) => void;
  onEditItem: (item: TimelineItem) => void;
  onMoveItemDate: (itemId: string, newDate: string) => void;
  onOpenNewItemModal: () => void;
}

export const TimelineView: React.FC<TimelineViewProps> = ({
  selectedDate,
  language,
  onSelectDate,
  items,
  goals,
  onToggleComplete,
  onDeleteItem,
  onEditItem,
  onMoveItemDate,
  onOpenNewItemModal,
}) => {
  const t = getT(language);
  const isEn = language === 'en';
  const isLv = language === 'lv';
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [icsNotification, setIcsNotification] = useState<string | null>(null);

  const todayStr = getLocalDateString();
  const isToday = selectedDate === todayStr;

  // Alle Items für den gewählten Tag
  const dayItems = items.filter((it) => it.date === selectedDate);

  // Zeitlich geplante Einträge (haben startTime)
  const scheduledItems = dayItems
    .filter((it) => Boolean(it.startTime))
    .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));

  // Flexible Aufgaben (ohne feste Uhrzeit)
  const unscheduledItems = dayItems.filter((it) => !it.startTime);

  // Unerledigte Aufgaben aus vergangenen Tagen (vor dem ausgewählten Tag)
  const overduePastItems = items.filter(
    (it) => it.date < selectedDate && !it.isCompleted
  );

  const handleExportIcs = (item: TimelineItem) => {
    exportItemToIcs(item);
    setIcsNotification(
      isEn
        ? `"${item.title}" downloaded as .ics file (one-time export).`
        : isLv
        ? `„${item.title}“ lejupielādēts kā .ics fails (vienreizējs eksports).`
        : `„${item.title}“ wurde als .ics-Datei heruntergeladen (einmaliger Export).`
    );
    setTimeout(() => setIcsNotification(null), 4000);
  };

  const getGoalForId = (goalId?: string) => {
    if (!goalId) return null;
    return goals.find((g) => g.id === goalId);
  };

  return (
    <div className="space-y-6">
      {/* Datumsnavigation */}
      <div className="rooted-card p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onSelectDate(shiftDateString(selectedDate, -1))}
              aria-label={isEn ? 'Previous day' : isLv ? 'Iepriekšējā diena' : 'Vorheriger Tag'}
              className="p-2 hover:bg-[#EDE8DE] text-[#556358] hover:text-[#1C261F] rounded-xl transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => onSelectDate(shiftDateString(selectedDate, 1))}
              aria-label={isEn ? 'Next day' : isLv ? 'Nākamā diena' : 'Nächster Tag'}
              className="p-2 hover:bg-[#EDE8DE] text-[#556358] hover:text-[#1C261F] rounded-xl transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div>
              <h2 className="text-lg font-serif font-bold text-[#1C261F] leading-snug">
                {formatHumanDate(selectedDate, language)}
              </h2>
              <p className="text-xs text-[#556358]">
                {dayItems.length === 0
                  ? isEn ? 'No entries for this day' : isLv ? 'Nav ierakstu šai dienai' : 'Keine Einträge für diesen Tag'
                  : isEn
                  ? `${dayItems.filter((i) => i.isCompleted).length} of ${dayItems.length} completed`
                  : isLv
                  ? `${dayItems.filter((i) => i.isCompleted).length} no ${dayItems.length} izpildīts`
                  : `${dayItems.filter((i) => i.isCompleted).length} von ${dayItems.length} erledigt`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {!isToday && (
              <button
                type="button"
                onClick={() => onSelectDate(todayStr)}
                className="px-3 py-1.5 text-xs font-semibold bg-[#EDE8DE] hover:bg-[#E2DBD0] text-[#1C261F] rounded-xl transition-colors cursor-pointer"
              >
                {t.toToday}
              </button>
            )}

            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && onSelectDate(e.target.value)}
              aria-label={isEn ? 'Choose date directly' : isLv ? 'Izvēlēties datumu' : 'Datum direkt wählen'}
              className="rooted-input px-3 py-1.5 text-xs font-medium cursor-pointer"
            />

            <button
              type="button"
              onClick={onOpenNewItemModal}
              className="rooted-btn-primary px-4 py-1.5 text-xs inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.newEntry}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ICS-Hinweisbox (erscheint nach Export) */}
      {icsNotification && (
        <div className="p-3 bg-[#EAF0EB] border border-[#BFD4C3] rounded-xl text-xs text-[#203626] flex items-start justify-between gap-2 animate-fade-in font-medium">
          <span>{icsNotification}</span>
          <button
            onClick={() => setIcsNotification(null)}
            className="text-[#2E4736] hover:underline text-xs font-bold cursor-pointer"
          >
            {t.close}
          </button>
        </div>
      )}

      {/* Sanfter Hinweis auf unerledigte Aufgaben vergangener Tage */}
      {overduePastItems.length > 0 && isToday && (
        <div className="rooted-card p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: 'var(--text-muted)' }} />
            <div className="flex-1">
              <h3 className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--text-main)' }}>
                {t.overdueNoticeTitle} ({overduePastItems.length})
              </h3>
              <p className="text-xs mt-0.5 mb-2.5 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                {t.overdueNoticeSub}
              </p>
              <div className="space-y-2">
                {overduePastItems.map((pastItem) => (
                  <div
                    key={pastItem.id}
                    className="flex items-center justify-between bg-white border border-[#ECD9B9] rounded-xl px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2 overflow-hidden">
                      <span className="text-[10px] font-mono text-amber-800">
                        {formatShortDate(pastItem.date, language)}
                      </span>
                      <span className="font-semibold text-[#1C261F] truncate">
                        {pastItem.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        onClick={() => onMoveItemDate(pastItem.id, selectedDate)}
                        className="px-2.5 py-1 text-[11px] font-semibold bg-[#EDE8DE] hover:bg-[#E2DBD0] text-[#1C261F] rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <ArrowRight className="w-3 h-3" /> {t.moveToToday}
                      </button>
                      <button
                        onClick={() => onToggleComplete(pastItem.id)}
                        className="px-2 py-1 text-[11px] text-[#556358] hover:text-[#1C261F] transition-colors cursor-pointer"
                      >
                        {t.done}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1. Sektion: Zeitlich geplante Einträge (Timeline) */}
      <div className="rooted-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#2E4736]" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#1C261F]">
              {t.timelineTitle}
            </h3>
          </div>
          <span className="text-xs text-[#556358]">
            {scheduledItems.length} {scheduledItems.length === 1 ? t.entryCountSingle : t.entryCountPlural}
          </span>
        </div>

        {scheduledItems.length === 0 ? (
          <div className="text-center py-6 px-4 border border-dashed border-[#DDD6C8] rounded-xl bg-[#FAF7F2]">
            <p className="text-xs text-[#7C8B80]">
              {t.timelineEmpty}
            </p>
          </div>
        ) : (
          <div className="relative pl-6 space-y-3 before:content-[''] before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#DDD6C8]">
            {scheduledItems.map((item) => {
              const goal = getGoalForId(item.goalId);
              return (
                <div
                  key={item.id}
                  className={`relative flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl transition-all ${
                    item.isCompleted
                      ? 'bg-[#FAF7F2] border border-[#DDD6C8] opacity-60'
                      : item.isKeyFocus
                      ? 'bg-white border-2 border-[#2E4736] shadow-md'
                      : 'bg-white border border-[#DDD6C8] hover:border-[#BDB3A1] shadow-sm'
                  }`}
                >
                  {/* Timeline-Punkt */}
                  <div
                    className={`absolute -left-[21px] top-4 w-3.5 h-3.5 rounded-full border-2 border-white ${
                      item.isCompleted ? 'bg-[#7C8B80]' : 'bg-[#2E4736]'
                    }`}
                  />

                  {/* Inhalt links */}
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <button
                      onClick={() => onToggleComplete(item.id)}
                      className="mt-0.5 text-[#556358] hover:text-[#2E4736] transition-colors cursor-pointer"
                      aria-label={item.isCompleted ? 'Als unerledigt markieren' : 'Als erledigt markieren'}
                    >
                      {item.isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-[#2E4736]" />
                      ) : (
                        <Circle className="w-5 h-5 opacity-40 hover:opacity-100" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono font-bold bg-[#EDE8DE] text-[#1C261F] px-2 py-0.5 rounded-md">
                          {item.startTime}
                          {item.endTime ? ` – ${item.endTime}` : ''}
                        </span>

                        <span
                          className={`text-sm font-semibold text-[#1C261F] ${
                            item.isCompleted ? 'line-through text-[#7C8B80]' : ''
                          }`}
                        >
                          {item.title}
                        </span>

                        {item.isKeyFocus && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#203626] bg-[#EAF0EB] px-2 py-0.5 rounded-full">
                            <Sparkles className="w-3 h-3 text-[#2E4736]" /> {t.keyFocusTag}
                          </span>
                        )}

                        {goal && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#EDE8DE] text-[#556358] font-medium">
                            {goal.title}
                          </span>
                        )}
                      </div>

                      {item.notes && (
                        <p className="text-xs text-[#556358] mt-1 pl-0.5 italic">
                          {item.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Aktionen rechts */}
                  <div className="flex items-center gap-1 mt-2 sm:mt-0 sm:ml-3 self-end sm:self-center">
                    <a
                      href={getGoogleCalendarIntentUrl(item)}
                      target="_blank"
                      rel="noreferrer"
                      title={isEn ? 'Open & save in Google Calendar (incl. reminder)' : 'In Google Kalender öffnen & speichern (inkl. Erinnerung)'}
                      className="p-1.5 text-[#556358] hover:text-[#2E4736] hover:bg-[#EDE8DE] rounded-lg transition-colors cursor-pointer inline-flex items-center"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleExportIcs(item)}
                      title={isEn ? 'One-time .ics export for your calendar (Apple/Outlook)' : 'Einmaliger .ics Export für deinen Kalender (Apple/Outlook)'}
                      className="p-1.5 text-[#556358] hover:text-[#1C261F] hover:bg-[#EDE8DE] rounded-lg transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveItemDate(item.id, shiftDateString(item.date, 1))}
                      title={t.moveToTomorrow}
                      className="p-1.5 text-[#556358] hover:text-[#1C261F] hover:bg-[#EDE8DE] rounded-lg transition-colors cursor-pointer"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditItem(item)}
                      title={t.edit}
                      className="p-1.5 text-[#556358] hover:text-[#1C261F] hover:bg-[#EDE8DE] rounded-lg transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(item.id)}
                      title={t.delete}
                      className="p-1.5 text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Section: Flexible Tasks without fixed time */}
      <div className="rooted-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#1C261F]">
              {t.flexibleTitle}
            </h3>
            <p className="text-xs text-[#556358]">
              {t.flexibleSubtitle}
            </p>
          </div>
          <span className="text-xs text-[#556358]">
            {unscheduledItems.length} {unscheduledItems.length === 1 ? t.taskCountSingle : t.taskCountPlural}
          </span>
        </div>

        {unscheduledItems.length === 0 ? (
          <div className="text-center py-6 px-4 border border-dashed border-[#DDD6C8] rounded-xl bg-[#FAF7F2]">
            <p className="text-xs text-[#7C8B80]">
              {t.flexibleEmpty}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {unscheduledItems.map((item) => {
              const goal = getGoalForId(item.goalId);
              return (
                <div
                  key={item.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl transition-all ${
                    item.isCompleted
                      ? 'bg-[#FAF7F2] border border-[#DDD6C8] opacity-60'
                      : item.isKeyFocus
                      ? 'bg-white border-2 border-[#2E4736] shadow-md'
                      : 'bg-white border border-[#DDD6C8] hover:border-[#BDB3A1] shadow-sm'
                  }`}
                >
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <button
                      onClick={() => onToggleComplete(item.id)}
                      className="mt-0.5 text-[#556358] hover:text-[#2E4736] transition-colors cursor-pointer"
                      aria-label={item.isCompleted ? 'Als unerledigt markieren' : 'Als erledigt markieren'}
                    >
                      {item.isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-[#2E4736]" />
                      ) : (
                        <Circle className="w-5 h-5 opacity-40 hover:opacity-100" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-sm font-semibold text-[#1C261F] ${
                            item.isCompleted ? 'line-through text-[#7C8B80]' : ''
                          }`}
                        >
                          {item.title}
                        </span>

                        {item.isKeyFocus && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#203626] bg-[#EAF0EB] px-2 py-0.5 rounded-full">
                            <Sparkles className="w-3 h-3 text-[#2E4736]" /> {t.keyFocusTag}
                          </span>
                        )}

                        {goal && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#EDE8DE] text-[#556358] font-medium">
                            {goal.title}
                          </span>
                        )}
                      </div>

                      {item.notes && (
                        <p className="text-xs text-[#556358] mt-1 pl-0.5 italic">
                          {item.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions right */}
                  <div className="flex items-center gap-1 mt-2 sm:mt-0 sm:ml-3 self-end sm:self-center">
                    <a
                      href={getGoogleCalendarIntentUrl(item)}
                      target="_blank"
                      rel="noreferrer"
                      title={isEn ? 'Open & save in Google Calendar (incl. reminder)' : 'In Google Kalender öffnen & speichern (inkl. Erinnerung)'}
                      className="p-1.5 text-[#556358] hover:text-[#2E4736] hover:bg-[#EDE8DE] rounded-lg transition-colors cursor-pointer inline-flex items-center"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => handleExportIcs(item)}
                      title={isEn ? 'One-time .ics export for your calendar (Apple/Outlook)' : 'Einmaliger .ics Export für deinen Kalender (Apple/Outlook)'}
                      className="p-1.5 text-[#556358] hover:text-[#1C261F] hover:bg-[#EDE8DE] rounded-lg transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveItemDate(item.id, shiftDateString(item.date, 1))}
                      title={t.moveToTomorrow}
                      className="p-1.5 text-[#556358] hover:text-[#1C261F] hover:bg-[#EDE8DE] rounded-lg transition-colors cursor-pointer"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditItem(item)}
                      title={t.edit}
                      className="p-1.5 text-[#556358] hover:text-[#1C261F] hover:bg-[#EDE8DE] rounded-lg transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(item.id)}
                      title={t.delete}
                      className="p-1.5 text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete confirmation dialog */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
          <div className="rooted-card w-full max-w-sm p-6 shadow-2xl">
            <h4 className="text-base font-serif font-bold text-[#1C261F] mb-2">
              {isEn ? 'Delete entry?' : isLv ? 'Dzēst ierakstu?' : 'Eintrag löschen?'}
            </h4>
            <p className="text-xs text-[#556358] mb-4">
              {t.deleteEntryConfirm}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="px-3 py-1.5 text-xs font-semibold text-[#556358] hover:text-[#1C261F] rounded-xl hover:bg-[#EDE8DE] cursor-pointer"
              >
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteItem(deleteConfirmId);
                  setDeleteConfirmId(null);
                }}
                className="px-3 py-1.5 text-xs font-semibold bg-red-700 hover:bg-red-800 text-white rounded-xl cursor-pointer"
              >
                {t.delete}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
