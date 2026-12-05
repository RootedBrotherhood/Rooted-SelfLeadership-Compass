import React, { useState, useRef } from 'react';
import { VisionItem, Goal, Language } from '../types';
import { RootedSheet } from './RootedSheet';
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
  Camera,
} from 'lucide-react';

interface VisionBoardViewProps {
  visionItems: VisionItem[];
  goals: Goal[];
  language?: Language;
  embedded?: boolean;
  onSaveVisionItem?: (item: Partial<VisionItem>) => void;
  onDeleteVisionItem?: (id: string) => void;
  onSetDailyAnchor?: (id: string) => void;
  onReorderVisionItems?: (items: VisionItem[]) => void;
}

export const VisionBoardView: React.FC<VisionBoardViewProps> = ({
  visionItems,
  goals,
  language = 'en',
  embedded = false,
  onSaveVisionItem,
  onDeleteVisionItem,
  onSetDailyAnchor,
  onReorderVisionItems,
}) => {
  const isEn = language === 'en';
  const isLv = language === 'lv';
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
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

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

  // Bild komprimieren und als Base64 laden (Canvas Resize & Compression zur Schonung des LocalStorage)
  const processImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert(
        isEn
          ? 'Please select a valid image file (PNG, JPG, WebP).'
          : isLv
          ? 'Lūdzu, izvēlieties derīgu attēla failu (PNG, JPG, WebP).'
          : 'Bitte wähle eine gültige Bilddatei aus (PNG, JPG, WebP).'
      );
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onerror = () => {
      setIsUploading(false);
      alert(
        isEn
          ? 'Failed to read image file.'
          : isLv
          ? 'Neizdevās nolasīt attēla failu.'
          : 'Fehler beim Lesen der Bilddatei.'
      );
    };
    reader.onload = (readerEvent) => {
      const img = new Image();
      img.onerror = () => {
        setIsUploading(false);
        alert(
          isEn
            ? 'Failed to load image.'
            : isLv
            ? 'Neizdevās ielādēt attēlu.'
            : 'Fehler beim Laden des Bildes.'
        );
      };
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const MAX_DIM = 960;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_DIM) {
              height = Math.round((height * MAX_DIM) / width);
              width = MAX_DIM;
            }
          } else {
            if (height > MAX_DIM) {
              width = Math.round((width * MAX_DIM) / height);
              height = MAX_DIM;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            throw new Error('Canvas context unavailable');
          }
          ctx.drawImage(img, 0, 0, width, height);

          // Komprimiert auf leichtgewichtiges JPEG (~60-120KB) gegen LocalStorage Quota-Limits
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.78);
          setImageUrl(compressedBase64);
        } catch (err) {
          console.error('Image compression error:', err);
          alert(
            isEn
              ? 'Could not process image.'
              : isLv
              ? 'Neizdevās apstrādāt attēlu.'
              : 'Das Bild konnte nicht komprimiert werden.'
          );
        } finally {
          setIsUploading(false);
        }
      };
      img.src = readerEvent.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageUrl.trim()) {
      alert(
        isEn
          ? 'Please provide at least a title and an image.'
          : isLv
          ? 'Lūdzu, norādiet vismaz nosaukumu un attēlu.'
          : 'Bitte gib mindestens einen Titel und ein Bild an.'
      );
      return;
    }

    onSaveVisionItem?.({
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
    if (!onReorderVisionItems) return;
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
    <div className={embedded ? 'space-y-5' : 'space-y-8 animate-fade-in'}>
      {/* Intro Header (hidden in embedded mode to avoid duplicate headers) */}
      {!embedded && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DDD6C8] pb-5">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-700" />
              <h2 className="text-xl font-serif font-bold text-[#1C261F]">
                Vision & Identity Board
              </h2>
            </div>
            <p className="text-xs text-[#556358] mt-1 max-w-xl">
              {isEn ? (
                <>
                  Anchor visual images for your future, your identity, and your values. Choose one central image as your{' '}
                  <strong>daily anchor</strong> to guide you in Minimalistic Mode.
                </>
              ) : isLv ? (
                <>
                  Nostipriniet vizuālus attēlus savai nākotnei, identitātei un vērtībām. Izvēlieties vienu galveno attēlu kā savu{' '}
                  <strong>dienas enkuru</strong> minimālistiskajā režīmā.
                </>
              ) : (
                <>
                  Verankere visuelle Bilder für deine Zukunft, deine Identität und deine Werte. Wähle ein zentrales Bild als deinen{' '}
                  <strong>täglichen Anker</strong>, der dich im Minimalistic Mode leitet.
                </>
              )}
            </p>
          </div>

          {onSaveVisionItem && (
            <button
              type="button"
              onClick={openCreateModal}
              className="rooted-btn-primary px-4 py-2.5 text-xs font-semibold rounded-2xl inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>{isEn ? 'Add Image / Identity' : isLv ? 'Pievienot attēlu / identitāti' : 'Bild / Identität hinzufügen'}</span>
            </button>
          )}
        </div>
      )}

      {/* Active Daily Anchor Teaser */}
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
                <span>
                  {isEn
                    ? 'Current Daily Anchor (Minimalistic Mode)'
                    : isLv
                    ? 'Pašreizējais dienas enkurs (Minimālistiskais režīms)'
                    : 'Aktueller Tages-Anker (Minimalistic Mode)'}
                </span>
              </div>
              <h3 className="text-sm font-bold text-[#1C261F]">{activeAnchor.title}</h3>
              {activeAnchor.description && (
                <p className="text-xs text-[#556358] line-clamp-1">{activeAnchor.description}</p>
              )}
            </div>
          </div>

          <span className="text-[11px] text-[#556358] bg-white/70 px-3 py-1 rounded-lg border border-[#DDD6C8]/60 shrink-0">
            {isEn ? 'Displayed in Minimal Mode' : isLv ? 'Redzams minimālajā režīmā' : 'Wird im Minimal-Modus angezeigt'}
          </span>
        </div>
      )}

      {/* Grid of Vision Items */}
      {visionItems.length === 0 ? (
        <div className="text-center py-10 rooted-card space-y-3">
          <ImageIcon className="w-10 h-10 text-[#8E644D]/50 mx-auto" />
          <h3 className="text-sm font-bold text-[#1C261F]">
            {isEn ? 'No vision images anchored yet' : isLv ? 'Vēl nav pievienotu vīzijas attēlu' : 'Noch keine Vision-Bilder verankert'}
          </h3>
          <p className="text-xs text-[#556358] max-w-md mx-auto">
            {isEn
              ? 'Upload your own images or paste image URLs in Goals & Vision to bring your identity and most important goals visually to life.'
              : isLv
              ? 'Augšupielādējiet savus attēlus sadaļā Mērķi un Vīzija, lai vizuāli iedzīvinātu savu identitāti un mērķus.'
              : 'Lade eigene Bilder hoch oder füge Bild-Links im Ziele & Vision Tab hinzu, um deine Identität und deine wichtigsten Ziele visuell lebendig zu machen.'}
          </p>
          {onSaveVisionItem && (
            <button
              type="button"
              onClick={openCreateModal}
              className="rooted-btn-primary px-4 py-2 text-xs font-semibold rounded-xl inline-flex items-center gap-2 cursor-pointer mt-2"
            >
              <Plus className="w-4 h-4" />
              <span>{isEn ? 'Add first image' : isLv ? 'Pievienot pirmo attēlu' : 'Erstes Bild anlegen'}</span>
            </button>
          )}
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

                    {/* Category Badge */}
                    <div className="absolute top-2 left-2">
                      <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-black/60 backdrop-blur-sm text-white">
                        {item.category === 'identity' && (isEn ? 'Identity' : isLv ? 'Identitāte' : 'Identität')}
                        {item.category === 'vision' && 'Vision'}
                        {item.category === 'goal' && (isEn ? 'Goal' : isLv ? 'Mērķis' : 'Ziel')}
                        {item.category === 'value' && (isEn ? 'Value' : isLv ? 'Vērtība' : 'Wert')}
                      </span>
                    </div>

                    {/* Anchor Badge */}
                    {item.isDailyAnchor && (
                      <div className="absolute top-2 right-2">
                        <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-emerald-700 text-white shadow-sm inline-flex items-center gap-1">
                          <Anchor className="w-3 h-3" />
                          <span>{isEn ? 'Daily Anchor' : isLv ? 'Dienas enkurs' : 'Tages-Anker'}</span>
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
                        <span>{isEn ? 'Goal:' : isLv ? 'Mērķis:' : 'Ziel:'} {relatedGoal.title}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer with Reorder & Actions */}
                {(onReorderVisionItems || onSetDailyAnchor || onSaveVisionItem || onDeleteVisionItem) && (
                  <div className="p-4 pt-2 border-t border-[#DDD6C8]/40 flex items-center justify-between text-xs text-[#556358]">
                    {/* Order Buttons */}
                    {onReorderVisionItems ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => handleMoveOrder(index, 'up')}
                          className="p-1 hover:bg-[#EDE8DE] rounded disabled:opacity-30 cursor-pointer"
                          title={isEn ? 'Move up' : isLv ? 'Pārvietot augšup' : 'Nach oben verschieben'}
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={index === visionItems.length - 1}
                          onClick={() => handleMoveOrder(index, 'down')}
                          className="p-1 hover:bg-[#EDE8DE] rounded disabled:opacity-30 cursor-pointer"
                          title={isEn ? 'Move down' : isLv ? 'Pārvietot lejup' : 'Nach unten verschieben'}
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div />
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      {!item.isDailyAnchor && onSetDailyAnchor && (
                        <button
                          type="button"
                          onClick={() => onSetDailyAnchor(item.id)}
                          className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-900 inline-flex items-center gap-1 hover:underline cursor-pointer"
                          title={isEn ? "Select as today's vision anchor" : isLv ? 'Izvēlēties par šodienas enkuru' : 'Als heutigen Vision-Anker auswählen'}
                        >
                          <Anchor className="w-3 h-3" />
                          <span>{isEn ? 'Set Anchor' : isLv ? 'Kā enkuru' : 'Als Anker'}</span>
                        </button>
                      )}

                      {onSaveVisionItem && (
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="text-[11px] font-medium hover:text-[#1C261F] cursor-pointer"
                        >
                          {isEn ? 'Edit' : isLv ? 'Rediģēt' : 'Bearbeiten'}
                        </button>
                      )}

                      {onDeleteVisionItem && (
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              confirm(
                                isEn
                                  ? `Really delete "${item.title}" from the Vision Board?`
                                  : isLv
                                  ? `Vai tiešām dzēst „${item.title}“ no Vīzijas dēļa?`
                                  : `„${item.title}“ wirklich vom Vision Board löschen?`
                              )
                            ) {
                              onDeleteVisionItem(item.id);
                            }
                          }}
                          className="text-stone-400 hover:text-red-600 p-1 rounded transition-colors cursor-pointer"
                          title={isEn ? 'Delete' : isLv ? 'Dzēst' : 'Löschen'}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Bild hinzufügen / bearbeiten */}
      {isModalOpen && (
        <RootedSheet
          ariaLabel={editingItem
            ? isEn ? 'Edit vision entry' : isLv ? 'Rediģēt vīzijas ierakstu' : 'Vision-Eintrag bearbeiten'
            : isEn ? 'Add vision entry' : isLv ? 'Pievienot vīzijas ierakstu' : 'Vision-Eintrag anlegen'}
          onClose={() => setIsModalOpen(false)}
        >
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
                {editingItem
                  ? isEn ? 'Edit Vision Entry' : isLv ? 'Rediģēt vīzijas ierakstu' : 'Vision-Eintrag bearbeiten'
                  : isEn ? 'Anchor New Image / Identity' : isLv ? 'Nostiprināt jaunu attēlu / identitāti' : 'Neues Bild / Identität verankern'}
              </h3>
              <p className="text-xs text-[#556358]">
                {isEn
                  ? 'Images are part of the app state. After you sign in with Google or an email link, they sync with the rest of your state to Supabase in the EU (Frankfurt).'
                  : isLv
                  ? 'Attēli ir daļa no lietotnes stāvokļa. Pēc pieteikšanās ar Google vai e-pasta saiti tie kopā ar pārējo stāvokli nonāk Supabase ES (Frankfurte).'
                  : 'Bilder gehören zum App-Stand. Nach der Anmeldung mit Google oder einem E-Mail-Link werden sie mit dem übrigen Stand zu Supabase in der EU (Frankfurt) synchronisiert.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-[#1C261F] mb-1">
                  {isEn ? 'Title / Guiding Thought *' : isLv ? 'Nosaukums / vadošā doma *' : 'Titel / Leitgedanke *'}
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={isEn ? 'e.g., Inner Peace & Clarity' : isLv ? 'piem., Iekšējs miers un skaidrība' : 'z. B. Innere Ruhe & Klarer Fokus'}
                  className="rooted-input w-full text-xs px-3.5 py-2.5 rounded-xl font-medium"
                />
              </div>

              {/* Image Selection: Upload, Camera, or URL */}
              <div>
                <label className="block text-xs font-semibold text-[#1C261F] mb-1">
                  {isEn ? 'Image * (Device, Camera, or Web URL)' : isLv ? 'Attēls * (Ierīce, kamera vai saite)' : 'Bild * (Datei, Kamera oder Web-Link)'}
                </label>
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                      className="py-2.5 px-3 border border-[#DDD6C8] hover:border-emerald-600 bg-white hover:bg-emerald-50/60 text-xs font-semibold rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer transition-colors text-[#1C261F] disabled:opacity-50"
                    >
                      <Upload className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span className="truncate">
                        {isUploading
                          ? (isEn ? 'Optimizing...' : isLv ? 'Optimizē...' : 'Wird optimiert...')
                          : (isEn ? 'Upload File' : isLv ? 'Izvēlēties failu' : 'Datei wählen')}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      disabled={isUploading}
                      className="py-2.5 px-3 border border-[#DDD6C8] hover:border-emerald-600 bg-white hover:bg-emerald-50/60 text-xs font-semibold rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer transition-colors text-[#1C261F] disabled:opacity-50"
                    >
                      <Camera className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span className="truncate">
                        {isEn ? 'Take Photo' : isLv ? 'Uzņemt foto' : 'Foto aufnehmen'}
                      </span>
                    </button>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <input
                    ref={cameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFileUpload}
                    className="hidden"
                  />

                  <div className="relative">
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder={isEn ? 'Or paste image URL (e.g., https://...)' : isLv ? 'Vai ievietojiet attēla URL' : 'Oder Bild-URL einfügen (z. B. https://...)'}
                      className="rooted-input w-full text-xs px-3.5 py-2.5 rounded-xl pl-9"
                    />
                    <Link2 className="w-4 h-4 text-[#556358] absolute left-3 top-3" />
                  </div>

                  {/* Drag and drop dropzone or preview */}
                  {!imageUrl ? (
                    <div
                      onDrop={handleDrop}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors ${
                        isDragging
                          ? 'border-emerald-600 bg-emerald-50/70'
                          : 'border-[#DDD6C8] hover:border-emerald-500/60 bg-[#F9F7F3]'
                      }`}
                    >
                      <ImageIcon className="w-6 h-6 text-[#8E644D]/50 mx-auto mb-1.5" />
                      <p className="text-xs text-[#556358]">
                        {isEn
                          ? 'Drag & drop image here, or select via button'
                          : isLv
                          ? 'Ievelciet attēlu šeit vai izvēlieties ar pogu'
                          : 'Bild hier hineinziehen oder über die Buttons wählen'}
                      </p>
                      <p className="text-[10px] text-[#8E644D] mt-0.5">
                        {isEn
                          ? 'Automatically compressed to preserve storage'
                          : isLv
                          ? 'Automātiski optimizēts vietas taupīšanai'
                          : 'Wird automatisch platzsparend komprimiert'}
                      </p>
                    </div>
                  ) : (
                    <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-[#DDD6C8] bg-stone-100 shadow-inner group">
                      <img
                        src={imageUrl}
                        alt={isEn ? 'Preview' : isLv ? 'Priekšskatījums' : 'Vorschau'}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="px-3 py-1.5 bg-white/90 hover:bg-white text-[#1C261F] text-xs font-semibold rounded-lg shadow cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Replace' : isLv ? 'Aizstāt' : 'Ersetzen'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setImageUrl('')}
                          className="px-3 py-1.5 bg-red-600/90 hover:bg-red-700 text-white text-xs font-semibold rounded-lg shadow cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Remove' : isLv ? 'Noņemt' : 'Entfernen'}</span>
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setImageUrl('')}
                        className="absolute top-2 right-2 p-1.5 bg-black/60 hover:bg-black/80 text-white rounded-full cursor-pointer md:hidden"
                        title={isEn ? 'Remove image' : isLv ? 'Noņemt attēlu' : 'Bild entfernen'}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Category */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#1C261F] mb-1">
                    {isEn ? 'Area / Category' : isLv ? 'Joma / kategorija' : 'Bereich / Kategorie'}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="rooted-input w-full text-xs px-3 py-2 rounded-xl"
                  >
                    <option value="identity">{isEn ? 'Identity (Identity Shift)' : isLv ? 'Identitāte' : 'Identität (Identity Shift)'}</option>
                    <option value="vision">{isEn ? 'Vision (Future Image)' : isLv ? 'Vīzija' : 'Vision (Zukunftsbild)'}</option>
                    <option value="goal">{isEn ? 'Goal' : isLv ? 'Mērķis' : 'Ziel'}</option>
                    <option value="value">{isEn ? 'Core Value' : isLv ? 'Pamatvērtība' : 'Kernwert'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C261F] mb-1">
                    {isEn ? 'Linked Goal (optional)' : isLv ? 'Saistītais mērķis (neobl.)' : 'Verknüpftes Ziel (optional)'}
                  </label>
                  <select
                    value={relatedGoalId}
                    onChange={(e) => setRelatedGoalId(e.target.value)}
                    className="rooted-input w-full text-xs px-3 py-2 rounded-xl"
                  >
                    <option value="">{isEn ? 'Not linked to a goal' : isLv ? 'Nav saistīts ar mērķi' : 'Keinem Ziel zugeordnet'}</option>
                    {goals.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-[#1C261F] mb-1">
                  {isEn ? 'Meaning & Feeling (optional)' : isLv ? 'Nozīme un sajūta (neobl.)' : 'Bedeutung & Gefühl (optional)'}
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={isEn ? 'What does this image awaken in you? Who are you when you live this image?' : isLv ? 'Ko šis attēls jūsos modina?' : 'Was ruft dieses Bild in dir wach? Wer bist du, wenn du dieses Bild lebst?'}
                  className="rooted-input w-full text-xs px-3.5 py-2 rounded-xl font-medium"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#DDD6C8]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#556358] hover:bg-[#EDE8DE] rounded-xl cursor-pointer"
                >
                  {isEn ? 'Cancel' : isLv ? 'Atcelt' : 'Abbrechen'}
                </button>
                <button
                  type="submit"
                  className="rooted-btn-primary px-5 py-2 text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Check className="w-4 h-4" />
                  <span>{isEn ? 'Save' : isLv ? 'Saglabāt' : 'Speichern'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
        </RootedSheet>
      )}
    </div>
  );
};
