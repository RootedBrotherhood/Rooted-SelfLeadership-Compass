import React, { useState } from 'react';
import { IdentityProfile, Language } from '../types';
import { TreeMetaphor } from './TreeMetaphor';
import { getT } from '../utils/i18n';
import {
  User,
  Shield,
  Sparkles,
  Flame,
  ArrowRight,
  Eye,
  Check,
  Compass,
} from 'lucide-react';

interface TreeIdentityViewProps {
  activeDaysCount: number;
  activeDays: string[];
  identity: IdentityProfile;
  language?: Language;
  onSaveIdentity: (identity: IdentityProfile) => void;
}

export const TreeIdentityView: React.FC<TreeIdentityViewProps> = ({
  activeDaysCount,
  activeDays,
  identity,
  language = 'de',
  onSaveIdentity,
}) => {
  const t = getT(language);
  const [profile, setProfile] = useState<IdentityProfile>(identity);
  const [justSaved, setJustSaved] = useState(false);
  const [newValInput, setNewValInput] = useState('');

  const handleFieldChange = (field: keyof IdentityProfile, value: any) => {
    setProfile((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAddValue = () => {
    const trimmed = newValInput.trim();
    if (trimmed && !profile.values.includes(trimmed)) {
      const nextValues = [...profile.values, trimmed];
      handleFieldChange('values', nextValues);
      setNewValInput('');
    }
  };

  const handleRemoveValue = (valToRemove: string) => {
    handleFieldChange(
      'values',
      profile.values.filter((v) => v !== valToRemove)
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveIdentity(profile);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2500);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Baum Metapher Visualisierung */}
      <TreeMetaphor activeDaysCount={activeDaysCount} />

      {/* Über deine Wurzeln Info-Box */}
      <div className="rooted-card p-5 space-y-2">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-sage-600 dark:text-stone-300" />
          <h3 className="text-sm font-serif font-bold text-sage-900">
            Über deine Wurzeln & Kontinuität
          </h3>
        </div>
        <p className="text-xs text-sage-700 leading-relaxed">
          Der Baum wächst mit jedem Tag, an dem du bewusst innehältst und dich ausrichtest. Es gibt keinen Druck und keinen Punkteverlust beim Pausieren: Die Wurzeln warten ruhig im Boden auf dich.
        </p>
        <div className="pt-2 text-[11px] text-sage-500 font-mono">
          Präsenztage ({activeDays.length}): {activeDays.slice(-7).join(', ') || 'Heute begonnen'}
        </div>
      </div>

      {/* Identität & Wer bin ich (Identity Shift) */}
      <div className="rooted-card p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-sand-200 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-sage-100 dark:bg-stone-800 flex items-center justify-center text-sage-700 dark:text-stone-300">
                <User className="w-4 h-4" />
              </div>
              <h2 className="text-lg font-serif font-bold text-sage-900">
                {t.identitySection}
              </h2>
            </div>
            <p className="text-xs text-sage-600 mt-1">
              Verankere dein Selbstbild, deine Werte und die Person, zu der du dich entfaltest (Identity Shift). Die KI nutzt diese Ausrichtung als Fundament für deine täglichen Impulse.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSave}
            className="rooted-btn-primary px-4 py-2 text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            {justSaved ? (
              <>
                <Check className="w-4 h-4" />
                <span>{t.saved}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{t.saveIdentityBtn}</span>
              </>
            )}
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* Name & Kernwerte */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-sage-700 mb-1">
                {t.nameLabel}
              </label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => handleFieldChange('name', e.target.value)}
                placeholder="Dein Vorname oder wie du dich nennst"
                className="rooted-input w-full text-xs px-3.5 py-2.5 rounded-xl font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-sage-700 mb-1">
                {t.valuesLabel}
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={newValInput}
                  onChange={(e) => setNewValInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddValue();
                    }
                  }}
                  placeholder="Wert hinzufügen (z.B. Klarheit, Ruhe, Mut)"
                  className="rooted-input flex-1 text-xs px-3 py-1.5 rounded-xl"
                />
                <button
                  type="button"
                  onClick={handleAddValue}
                  className="px-3 py-1.5 text-xs font-semibold bg-sand-200 hover:bg-sand-300 text-sage-800 rounded-xl cursor-pointer transition-colors"
                >
                  +
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 min-h-[28px]">
                {profile.values.map((v) => (
                  <span
                    key={v}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold bg-sand-200/90 text-sage-800 px-2.5 py-0.5 rounded-full"
                  >
                    {v}
                    <button
                      type="button"
                      onClick={() => handleRemoveValue(v)}
                      className="text-sage-500 hover:text-red-600 font-bold ml-1"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Identity Shift: Aktueller Zustand vs Ziel-Identität */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            {/* Aktueller Zustand */}
            <div className="rooted-card p-4 space-y-2 border-sand-300">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-sage-500" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-sage-800">
                  {t.currentIdentityLabel}
                </h4>
              </div>
              <p className="text-[11px] text-sage-600">
                Wo stehst du aktuell ehrlich? Welche Muster oder Reaktionen tauchen oft auf?
              </p>
              <textarea
                rows={3}
                value={profile.currentIdentity}
                onChange={(e) => handleFieldChange('currentIdentity', e.target.value)}
                placeholder="Z. B. Ich lasse mich noch zu oft von Terminfluten treiben und vergesse meine Erholung..."
                className="rooted-input w-full text-xs px-3 py-2 rounded-xl"
              />
            </div>

            {/* Ziel-Identität / Identity Shift */}
            <div className="rooted-card p-4 space-y-2 border-sage-400 bg-sand-100/50">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-earth-600" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-sage-900">
                  {t.targetIdentityLabel}
                </h4>
              </div>
              <p className="text-[11px] text-sage-600">
                Wer bist du in deiner höchsten Klarheit, Souveränität und Gelassenheit?
              </p>
              <textarea
                rows={3}
                value={profile.targetIdentity}
                onChange={(e) => handleFieldChange('targetIdentity', e.target.value)}
                placeholder={t.targetIdentityPlaceholder}
                className="rooted-input w-full text-xs px-3 py-2 rounded-xl font-medium"
              />
            </div>
          </div>

          {/* Glaubenssätze: Stärkend vs Loslassen */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Empowering Beliefs */}
            <div className="rooted-card p-4 space-y-2">
              <div className="flex items-center gap-2 text-sage-800">
                <Sparkles className="w-4 h-4 text-sage-600" />
                <h4 className="text-xs font-bold uppercase tracking-wider">
                  {t.empoweringBeliefsLabel}
                </h4>
              </div>
              <textarea
                rows={3}
                value={profile.empoweringBeliefs}
                onChange={(e) => handleFieldChange('empoweringBeliefs', e.target.value)}
                placeholder="Z. B. Ich handle aus Ruhe. Ein einziger klarer Schritt am Tag genügt, um Großes zu bewegen."
                className="rooted-input w-full text-xs px-3 py-2 rounded-xl"
              />
            </div>

            {/* Limiting Beliefs being shed */}
            <div className="rooted-card p-4 space-y-2">
              <div className="flex items-center gap-2 text-sage-800">
                <Shield className="w-4 h-4 text-earth-500" />
                <h4 className="text-xs font-bold uppercase tracking-wider">
                  {t.limitingBeliefsLabel}
                </h4>
              </div>
              <textarea
                rows={3}
                value={profile.limitingBeliefs}
                onChange={(e) => handleFieldChange('limitingBeliefs', e.target.value)}
                placeholder="Z. B. Ich muss alles auf einmal schaffen, um wertvoll zu sein (wird losgelassen)."
                className="rooted-input w-full text-xs px-3 py-2 rounded-xl"
              />
            </div>
          </div>

          {/* Langfristige Vision */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-sage-700 mb-1 flex items-center gap-1.5">
              <ArrowRight className="w-3.5 h-3.5 text-sage-600" />
              {t.visionLabel}
            </label>
            <textarea
              rows={3}
              value={profile.longTermVision}
              onChange={(e) => handleFieldChange('longTermVision', e.target.value)}
              placeholder="Welches Leben baust du auf? Wie fühlt sich dein Alltag in 3-5 Jahren an?"
              className="rooted-input w-full text-xs px-3.5 py-2 rounded-xl"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="rooted-btn-primary px-6 py-2.5 text-xs font-semibold rounded-xl inline-flex items-center gap-2 cursor-pointer shadow-sm"
            >
              {justSaved ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>{t.saved}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>{t.saveIdentityBtn}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
