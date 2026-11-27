import React, { useState, useRef } from 'react';
import { VisionItem, Goal, Language } from '../types';
import {
  Plus,
  Trash2,
  Sparkles,
  Anchor,
  Image as ImageIcon,
  ArrowUp,
  ArrowDown,
  X,
  Upload,
  Link2,
  Check,
  Compass,
} from 'lucide-react';

interface VisionBoardViewProps {
  visionItems: VisionItem[];
  goals: Goal[];
  language?: Language;
  onSaveVisionItem: (item: Partial<VisionItem>) => void;
  onDeleteVisionItem: (id: string) => void;
  onSetDailyAnchor: (id: string) => void;
  onReorderVisionItems: (items: VisionItem[]) => void;
}

export const VisionBoardView: React.FC<VisionBoardViewProps> = ({
  visionItems,
  goals,
  onSaveVisionItem,
  onDeleteVisionItem,
  onSetDailyAnchor,
  onReorderVisionItems,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<VisionItem | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [category, setCategory] = useState<'vision' | 'identity' | 'goal' | 'value'>('vision');
  const [relatedGoalId, setRelatedGoalId] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const openCreateModal = () => {
    setEditingItem(null);
    setTitle('');
    setDescription('');
    setImageUrl('');
    setCategory('vision');
    setRelatedGoalId('');
    setIsModalOpen(true);
  };

  const openEditModal = (item: VisionItem) => {
    setEditingItem(item);
    setTitle(item.title);
    setDescription(item.description || '');
    setImageUrl(item.imageUrl);
    setCategory(item.category);
    setRelatedGoalId(item.relatedGoalId || '');
    setIsModalOpen(true);
  };

  // Bild komprimieren und als Base64 laden (Canvas Resize)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Bitte wähle eine gültige Bilddatei aus (PNG, JPG, WebP).');
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = (readerEvent) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1200;
        const MAX_HEIGHT = 1200;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);

        // Komprimierte Daten-URL
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.82);
        setImageUrl(compressedBase64);
        setIsUploading(false);
      };
      img.src = readerEvent.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageUrl.trim()) {
      alert('Bitte gib mindestens einen Titel und ein Bild an.');
      return;
    }

    onSaveVisionItem({
      id: editingItem?.id,
      title: title.trim(),
      description: description.trim() || undefined,
      imageUrl: imageUrl.trim(),
      category,
      relatedGoalId: relatedGoalId || undefined,
      order: editingItem ? editingItem.order : visionItems.length,
      isDailyAnchor: editingItem ? editingItem.isDailyAnchor : visionItems.length === 0,
    });

    setIsModalOpen(false);
  };

  const handleMoveOrder = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= visionItems.length) return;

    const newItems = [...visionItems];
    const temp = newItems[index];
    newItems[index] = newItems[targetIndex];
    newItems[targetIndex] = temp;

    // Order-Nummern aktualisieren
    const reordered = newItems.map((item, idx) => ({ ...item, order: idx }));
    onReorderVisionItems(reordered);
  };

  const activeAnchor = visionItems.find((v) => v.isDailyAnchor);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Intro Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DDD6C8] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-700" />
            <h2 className="text-xl font-serif font-bold text-[#1C261F]">
              Vision & Identity Board
            </h2>
          </div>
          <p className="text-xs text-[#556358] mt-1 max-w-xl">
            Verankere visuelle Bilder für deine Zukunft, deine Identität und deine Werte. 
            Wähle ein zentrales Bild als deinen <strong>täglichen Anker</strong>, der dich im Minimalistic Mode leitet.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="rooted-btn-primary px-4 py-2.5 text-xs font-semibold rounded-2xl inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Bild / Identität hinzufügen</span>
        </button>
      </div>

      {/* Aktiver Tages-Anker Teaser */}
      {activeAnchor && (
        <div className="bg-gradient-to-r from-emerald-900/10 via-amber-900/5 to-transparent p-4 sm:p-5 rounded-2xl border border-emerald-800/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden bg-stone-200 border border-emerald-700/30 shrink-0">
              <img
                src={activeAnchor.imageUrl}
                alt={activeAnchor.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-emerald-800 text-[11px] font-semibold uppercase tracking-wider">
                <Anchor className="w-3.5 h-3.5" />
                <span>Aktueller Tages-Anker (Minimalistic Mode)</span>
              </div>
              <h3 className="text-sm font-bold text-[#1C261F]">{activeAnchor.title}</h3>
              {activeAnchor.description && (
                <p className="text-xs text-[#556358] line-clamp-1">{activeAnchor.description}</p>
              )}
            </div>
          </div>

          <span className="text-[11px] text-[#556358] bg-white/70 px-3 py-1 rounded-lg border border-[#DDD6C8]/60 shrink-0">
            Wird im Minimal-Modus angezeigt
          </span>
        </div>
      )}

      {/* Grid der Vision Items */}
      {visionItems.length === 0 ? (
        <div className="text-center py-12 rooted-card space-y-3">
          <ImageIcon className="w-12 h-12 text-[#8E644D]/50 mx-auto" />
          <h3 className="text-sm font-bold text-[#1C261F]">Noch keine Vision-Bilder verankert</h3>
          <p className="text-xs text-[#556358] max-w-md mx-auto">
            Lade eigene Bilder hoch oder füge Bild-Links ein, um deine Identität (z. B. als Creator) und deine wichtigsten Ziele visuell lebendig zu machen.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="rooted-btn-primary px-4 py-2 text-xs font-semibold rounded-xl inline-flex items-center gap-2 cursor-pointer mt-2"
          >
            <Plus className="w-4 h-4" />
            <span>Erstes Bild anlegen</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visionItems.map((item, index) => {
            const relatedGoal = goals.find((g) => g.id === item.relatedGoalId);

            return (
              <div
                key={item.id}
                className={`rooted-card overflow-hidden flex flex-col justify-between group transition-all duration-200 ${
                  item.isDailyAnchor
                    ? 'ring-2 ring-emerald-600 shadow-md'
                    : 'hover:shadow-md'
                }`}
              >
                <div>
                  {/* Bild mit Overlay Actions */}
                  <div className="relative aspect-video w-full overflow-hidden bg-stone-100">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />

                    {/* Kategorie Badge */}
                    <div className="absolute top-2 left-2">
                      <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-black/60 backdrop-blur-sm text-white">
                        {item.category === 'identity' && '🌱 Identität'}
                        {item.category === 'vision' && '✨ Vision'}
                        {item.category === 'goal' && '🎯 Ziel'}
                        {item.category === 'value' && '💎 Wert'}
                      </span>
                    </div>

                    {/* Anker Badge */}
                    {item.isDailyAnchor && (
                      <div className="absolute top-2 right-2">
                        <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-emerald-700 text-white shadow-sm inline-flex items-center gap-1">
                          <Anchor className="w-3 h-3" />
                          <span>Tages-Anker</span>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4 space-y-2">
                    <h3 className="text-sm font-bold text-[#1C261F] leading-snug">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="text-xs text-[#556358] leading-relaxed line-clamp-3">
                        {item.description}
                      </p>
                    )}

                    {relatedGoal && (
                      <div className="pt-1 flex items-center gap-1.5 text-[11px] text-[#2E4736] font-medium">
                        <Compass className="w-3 h-3 text-emerald-700" />
                        <span>Ziel: {relatedGoal.title}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Fußleiste mit Reorder & Aktionen */}
                <div className="p-4 pt-2 border-t border-[#DDD6C8]/40 flex items-center justify-between text-xs text-[#556358]">
                  {/* Reihenfolge Buttons */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => handleMoveOrder(index, 'up')}
                      className="p-1 hover:bg-[#EDE8DE] rounded disabled:opacity-30 cursor-pointer"
                      title="Nach oben verschieben"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={index === visionItems.length - 1}
                      onClick={() => handleMoveOrder(index, 'down')}
                      className="p-1 hover:bg-[#EDE8DE] rounded disabled:opacity-30 cursor-pointer"
                      title="Nach unten verschieben"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Aktionen */}
                  <div className="flex items-center gap-2">
                    {!item.isDailyAnchor && (
                      <button
                        type="button"
                        onClick={() => onSetDailyAnchor(item.id)}
                        className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 inline-flex items-center gap-1 hover:underline cursor-pointer"
                        title="Als heutigen Vision-Anker auswählen"
                      >
                        <Anchor className="w-3 h-3" />
                        <span>Als Anker</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="text-[11px] font-medium hover:text-[#1C261F] cursor-pointer"
                    >
                      Bearbeiten
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`„${item.title}“ wirklich vom Vision Board löschen?`)) {
                          onDeleteVisionItem(item.id);
                        }
                      }}
                      className="text-stone-400 hover:text-red-600 p-1 rounded transition-colors cursor-pointer"
                      title="Löschen"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Bild hinzufügen / bearbeiten */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="rooted-card w-full max-w-lg p-6 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-[#556358] hover:text-[#1C261F] hover:bg-[#EDE8DE] rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-[#DDD6C8] pb-3">
              <h3 className="text-base font-serif font-bold text-[#1C261F]">
                {editingItem ? 'Vision-Eintrag bearbeiten' : 'Neues Bild / Identität verankern'}
              </h3>
              <p className="text-xs text-[#556358]">
                Bilder bleiben privat und sicher in deinem Browser gespeichert.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Titel */}
              <div>
                <label className="block text-xs font-semibold text-[#1C261F] mb-1">
                  Titel / Leitgedanke *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="z. B. Authentischer Creator & Community Leader"
                  className="rooted-input w-full text-xs px-3.5 py-2.5 rounded-xl font-medium"
                />
              </div>

              {/* Bild Auswahl: Upload oder URL */}
              <div>
                <label className="block text-xs font-semibold text-[#1C261F] mb-1">
                  Bild * (Upload von Festplatte oder Web-Link)
                </label>
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-1 py-2 px-3 border border-[#DDD6C8] hover:border-emerald-600 bg-white hover:bg-emerald-50 text-xs font-semibold rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer transition-colors text-[#1C261F]"
                    >
                      <Upload className="w-4 h-4 text-emerald-700" />
                      <span>{isUploading ? 'Wird optimiert...' : 'Datei vom Computer hochladen'}</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </div>

                  <div className="relative">
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="Oder Bild-URL einfügen (z. B. https://images.unsplash.com/...)"
                      className="rooted-input w-full text-xs px-3.5 py-2 rounded-xl pl-8"
                    />
                    <Link2 className="w-3.5 h-3.5 text-[#556358] absolute left-2.5 top-3" />
                  </div>
                </div>

                {/* Bildvorschau */}
                {imageUrl && (
                  <div className="mt-3 aspect-video w-full rounded-xl overflow-hidden border border-[#DDD6C8] bg-stone-100 relative">
                    <img
                      src={imageUrl}
                      alt="Vorschau"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="absolute top-2 right-2 p-1 bg-black/60 text-white rounded-full hover:bg-black/80 cursor-pointer"
                      title="Bild entfernen"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Kategorie */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1C261F] mb-1">
                    Bereich / Kategorie
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="rooted-input w-full text-xs px-3 py-2 rounded-xl"
                  >
                    <option value="identity">🌱 Identität (Identity Shift)</option>
                    <option value="vision">✨ Vision (Zukunftsbild)</option>
                    <option value="goal">🎯 Ziel</option>
                    <option value="value">💎 Kernwert</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C261F] mb-1">
                    Verknüpftes Ziel (optional)
                  </label>
                  <select
                    value={relatedGoalId}
                    onChange={(e) => setRelatedGoalId(e.target.value)}
                    className="rooted-input w-full text-xs px-3 py-2 rounded-xl"
                  >
                    <option value="">Keinem Ziel zugeordnet</option>
                    {goals.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Beschreibung */}
              <div>
                <label className="block text-xs font-semibold text-[#1C261F] mb-1">
                  Bedeutung & Gefühl (optional)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Was ruft dieses Bild in dir wach? Wer bist du, wenn du dieses Bild lebst?"
                  className="rooted-input w-full text-xs px-3.5 py-2 rounded-xl font-medium"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#DDD6C8]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#556358] hover:bg-[#EDE8DE] rounded-xl cursor-pointer"
                >
                  Abbrechen
                </button>
                <button
                  type="submit"
                  className="rooted-btn-primary px-5 py-2 text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Check className="w-4 h-4" />
                  <span>Speichern</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
