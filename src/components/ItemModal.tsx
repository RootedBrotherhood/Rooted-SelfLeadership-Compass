import React, { useState, useEffect, useRef } from 'react';
import { TimelineItem, Goal } from '../types';
import { X, Clock, Calendar as CalendarIcon, Tag, Sparkles } from 'lucide-react';

interface ItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: Partial<TimelineItem>) => void;
  initialItem?: TimelineItem | null;
  defaultDate: string;
  goals: Goal[];
}

export const ItemModal: React.FC<ItemModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialItem,
  defaultDate,
  goals,
}) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'task' | 'appointment'>('task');
  const [date, setDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [goalId, setGoalId] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [isKeyFocus, setIsKeyFocus] = useState(false);

  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (initialItem) {
        setTitle(initialItem.title);
        setType(initialItem.type);
        setDate(initialItem.date);
        setStartTime(initialItem.startTime || '');
        setEndTime(initialItem.endTime || '');
        setGoalId(initialItem.goalId || '');
        setNotes(initialItem.notes || '');
        setIsKeyFocus(Boolean(initialItem.isKeyFocus));
      } else {
        setTitle('');
        setType('task');
        setDate(defaultDate);
        setStartTime('');
        setEndTime('');
        setGoalId('');
        setNotes('');
        setIsKeyFocus(false);
      }
      setTimeout(() => {
        titleInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen, initialItem, defaultDate]);

  // Schließen mit ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      id: initialItem?.id,
      title: title.trim(),
      type,
      date,
      startTime: startTime || undefined,
      endTime: endTime || undefined,
      goalId: goalId || undefined,
      notes: notes.trim() || undefined,
      isKeyFocus,
      isCompleted: initialItem ? initialItem.isCompleted : false,
      createdAt: initialItem ? initialItem.createdAt : new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-sage-900/40 backdrop-blur-sm animate-fade-in">
      <div
        className="rooted-card w-full max-w-lg shadow-2xl overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-headline"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-sand-200">
          <h3 id="modal-headline" className="text-lg font-serif font-bold text-sage-900">
            {initialItem ? 'Eintrag bearbeiten' : 'Neuen Eintrag planen'}
          </h3>
          <button
            onClick={onClose}
            aria-label="Schließen"
            className="text-sage-500 hover:text-sage-800 p-1 rounded-lg hover:bg-sand-200/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Formular */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Typ-Umschalter: Aufgabe vs. Fester Termin */}
          <div className="flex p-1 bg-sand-200/70 rounded-xl">
            <button
              type="button"
              onClick={() => setType('task')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                type === 'task'
                  ? 'bg-sand-50 text-sage-900 shadow-sm'
                  : 'text-sage-600 hover:text-sage-900'
              }`}
            >
              Aufgabe (flexibel oder mit Zeit)
            </button>
            <button
              type="button"
              onClick={() => setType('appointment')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                type === 'appointment'
                  ? 'bg-sand-50 text-sage-900 shadow-sm'
                  : 'text-sage-600 hover:text-sage-900'
              }`}
            >
              Fester Termin (mit Zeitfenster)
            </button>
          </div>

          {/* Titel */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-sage-700 mb-1">
              Bezeichnung
            </label>
            <input
              ref={titleInputRef}
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={type === 'appointment' ? 'Z. B. Gespräch mit Anna' : 'Z. B. Konzeptentwurf finalisieren'}
              className="rooted-input w-full text-sm px-3.5 py-2.5 rounded-xl"
            />
          </div>

          {/* Datum & Zeiten */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-sage-700 mb-1 flex items-center gap-1">
                <CalendarIcon className="w-3.5 h-3.5" /> Datum
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="rooted-input w-full text-xs px-3 py-2 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-sage-700 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Beginn
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                placeholder="--:--"
                className="rooted-input w-full text-xs px-3 py-2 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-sage-700 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Ende (opt.)
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                placeholder="--:--"
                className="rooted-input w-full text-xs px-3 py-2 rounded-xl"
              />
            </div>
          </div>

          {/* Ziel verknüpfen */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-sage-700 mb-1 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5" /> Mit Ziel verknüpfen (optional)
            </label>
            <select
              value={goalId}
              onChange={(e) => setGoalId(e.target.value)}
              className="rooted-input w-full text-xs px-3 py-2 rounded-xl"
            >
              <option value="">Kein Ziel verknüpft</option>
              {goals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
          </div>

          {/* Notizen */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-sage-700 mb-1">
              Notizen oder Gedanken dazu
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Was ist dabei zu beachten? Kleiner Hinweis an mich selbst..."
              className="rooted-input w-full text-xs px-3 py-2 rounded-xl"
            />
          </div>

          {/* Als Kernfokus markieren */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="keyFocusCheckbox"
              checked={isKeyFocus}
              onChange={(e) => setIsKeyFocus(e.target.checked)}
              className="rounded border-sand-300 text-sage-600 focus:ring-sage-400 cursor-pointer"
            />
            <label htmlFor="keyFocusCheckbox" className="text-xs text-sage-800 flex items-center gap-1 cursor-pointer font-medium">
              <Sparkles className="w-3.5 h-3.5 text-sage-600" />
              Als heutigen Kernschritt hervorheben
            </label>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-2 pt-4 border-t border-sand-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-sage-700 hover:text-sage-900 rounded-xl hover:bg-sand-200/50 transition-colors cursor-pointer"
            >
              Abbrechen
            </button>
            <button
              type="submit"
              className="rooted-btn-primary px-5 py-2 text-xs font-semibold rounded-xl shadow-sm cursor-pointer"
            >
              {initialItem ? 'Änderungen speichern' : 'Eintrag anlegen'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
