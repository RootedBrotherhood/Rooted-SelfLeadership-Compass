import React, { useState, useEffect } from 'react';
import { DailyCheckIn, EnergyLevel, Language, IdentityProfile, AiSettings } from '../types';
import { getT } from '../utils/i18n';
import { fetchPersonalizedAiAdvice } from '../utils/ai';
import { Sparkles, ArrowRight, Check, Battery, BatteryMedium, BatteryCharging, Bot, Loader2 } from 'lucide-react';
import { VoiceInputButton } from './VoiceInputButton';

interface DailyCheckInCardProps {
  date: string;
  checkIn?: DailyCheckIn;
  language: Language;
  identity: IdentityProfile;
  aiSettings: AiSettings;
  onSaveCheckIn: (checkIn: DailyCheckIn) => void;
  onTransferKeyStep: (stepTitle: string) => void;
}

export const DailyCheckInCard: React.FC<DailyCheckInCardProps> = ({
  date,
  checkIn,
  language,
  identity,
  aiSettings,
  onSaveCheckIn,
  onTransferKeyStep,
}) => {
  const t = getT(language);
  const [energy, setEnergy] = useState<EnergyLevel | undefined>(checkIn?.energyLevel);
  const [presentAndNeeded, setPresentAndNeeded] = useState(checkIn?.presentAndNeeded || '');
  const [keyStep, setKeyStep] = useState(checkIn?.keyStep || '');
  const [transferred, setTransferred] = useState(Boolean(checkIn?.keyStepTransferred));
  const [aiAdvice, setAiAdvice] = useState<string | undefined>(checkIn?.aiAdvice);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    setEnergy(checkIn?.energyLevel);
    setPresentAndNeeded(checkIn?.presentAndNeeded || '');
    setKeyStep(checkIn?.keyStep || '');
    setTransferred(Boolean(checkIn?.keyStepTransferred));
    setAiAdvice(checkIn?.aiAdvice);
  }, [date, checkIn]);

  const handleUpdate = (
    newEnergy: EnergyLevel | undefined,
    newPresent: string,
    newStep: string,
    isTransferred = transferred,
    newAdvice = aiAdvice
  ) => {
    const updated: DailyCheckIn = {
      date,
      energyLevel: newEnergy,
      presentAndNeeded: newPresent,
      keyStep: newStep,
      keyStepTransferred: isTransferred,
      aiAdvice: newAdvice,
      updatedAt: new Date().toISOString(),
    };
    onSaveCheckIn(updated);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  };

  const handleEnergyClick = (level: EnergyLevel) => {
    const next = energy === level ? undefined : level;
    setEnergy(next);
    handleUpdate(next, presentAndNeeded, keyStep);
  };

  const handleTransfer = () => {
    if (!keyStep.trim()) return;
    onTransferKeyStep(keyStep.trim());
    setTransferred(true);
    handleUpdate(energy, presentAndNeeded, keyStep, true);
  };

  const handleRequestAiAdvice = async () => {
    setIsAiLoading(true);
    try {
      const advice = await fetchPersonalizedAiAdvice({
        aiSettings,
        identity,
        energyLevel: energy,
        presentAndNeeded,
        keyStep,
        language,
      });
      setAiAdvice(advice);
      handleUpdate(energy, presentAndNeeded, keyStep, transferred, advice);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-serif font-bold text-[#1C261F]">
            {t.checkInSubtitle}
          </h3>
        </div>
        {justSaved && (
          <span className="text-xs text-[#2E4736] flex items-center gap-1 animate-fade-in font-medium">
            <Check className="w-3.5 h-3.5" /> {t.saved}
          </span>
        )}
      </div>

      <div className="space-y-4">
        {/* 1. Energielevel */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-2">
            {t.energyTitle}
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => handleEnergyClick('low')}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all cursor-pointer ${
                energy === 'low'
                  ? 'bg-[#2E4736] text-white border-[#2E4736] shadow-sm'
                  : 'bg-white hover:bg-[#FAF7F2] border-[#DDD6C8] text-[#1C261F]'
              }`}
            >
              <Battery className="w-4 h-4 mb-1" />
              <span className="text-xs font-bold">{t.energyLow}</span>
              <span className="text-[10px] opacity-80">{t.energyLowSub}</span>
            </button>

            <button
              type="button"
              onClick={() => handleEnergyClick('medium')}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all cursor-pointer ${
                energy === 'medium'
                  ? 'bg-[#2E4736] text-white border-[#2E4736] shadow-sm'
                  : 'bg-white hover:bg-[#FAF7F2] border-[#DDD6C8] text-[#1C261F]'
              }`}
            >
              <BatteryMedium className="w-4 h-4 mb-1" />
              <span className="text-xs font-bold">{t.energyMed}</span>
              <span className="text-[10px] opacity-80">{t.energyMedSub}</span>
            </button>

            <button
              type="button"
              onClick={() => handleEnergyClick('high')}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all cursor-pointer ${
                energy === 'high'
                  ? 'bg-[#2E4736] text-white border-[#2E4736] shadow-sm'
                  : 'bg-white hover:bg-[#FAF7F2] border-[#DDD6C8] text-[#1C261F]'
              }`}
            >
              <BatteryCharging className="w-4 h-4 mb-1" />
              <span className="text-xs font-bold">{t.energyHigh}</span>
              <span className="text-[10px] opacity-80">{t.energyHighSub}</span>
            </button>
          </div>
        </div>

        {/* 2. Was ist präsent & was brauche ich heute? */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358]">
              {t.presentTitle}
            </label>
            <VoiceInputButton
              language={language}
              onTranscript={(text) => {
                const combined = presentAndNeeded ? `${presentAndNeeded} ${text}` : text;
                setPresentAndNeeded(combined);
                handleUpdate(energy, combined, keyStep);
              }}
            />
          </div>
          <textarea
            rows={2}
            value={presentAndNeeded}
            onChange={(e) => setPresentAndNeeded(e.target.value)}
            onBlur={() => handleUpdate(energy, presentAndNeeded, keyStep)}
            placeholder={t.presentPlaceholder}
            className="rooted-input w-full text-sm px-3.5 py-2.5 transition-colors"
          />
        </div>

        {/* 3. Wichtigster machbarer Schritt */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358]">
              {t.keyStepTitle}
            </label>
            <VoiceInputButton
              language={language}
              title="Kernschritt per Sprache einsprechen"
              onTranscript={(text) => {
                setKeyStep(text);
                handleUpdate(energy, presentAndNeeded, text);
              }}
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={keyStep}
              onChange={(e) => setKeyStep(e.target.value)}
              onBlur={() => handleUpdate(energy, presentAndNeeded, keyStep)}
              placeholder={t.keyStepPlaceholder}
              className="rooted-input flex-1 text-sm px-3.5 py-2 transition-colors font-medium"
            />
            <button
              type="button"
              disabled={!keyStep.trim()}
              onClick={handleTransfer}
              className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                transferred
                  ? 'bg-[#EAF0EB] text-[#203626] border border-[#2E4736]'
                  : 'rooted-btn-primary shadow-sm disabled:opacity-40 disabled:cursor-not-allowed'
              }`}
            >
              {transferred ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  {t.transferredActive}
                </>
              ) : (
                <>
                  {t.transferToTimeline}
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* 4. AI Assistent Button & Ratschlag-Box */}
        <div className="pt-2 border-t border-[#DDD6C8]/60">
          {!aiAdvice && (
            <button
              type="button"
              disabled={isAiLoading}
              onClick={handleRequestAiAdvice}
              className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#EDE8DE] hover:bg-[#E2DBD0] text-[#1C261F] border border-[#D8D0C0] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {isAiLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{t.aiAdviceLoading}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-[#2E4736]" />
                  <span>{t.aiAdviceBtn}</span>
                </>
              )}
            </button>
          )}

          {aiAdvice && (
            <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#DDD6C8] text-xs space-y-1.5 animate-fade-in">
              <div className="flex items-center justify-between">
                <span className="font-semibold uppercase tracking-wider text-[#556358] flex items-center gap-1.5">
                  <Bot className="w-3.5 h-3.5 text-[#2E4736]" />
                  {t.aiAdviceTitle}
                </span>
                <button
                  type="button"
                  onClick={handleRequestAiAdvice}
                  disabled={isAiLoading}
                  className="text-[11px] text-[#556358] hover:text-[#1C261F] underline cursor-pointer"
                >
                  Neu generieren
                </button>
              </div>
              <p className="leading-relaxed font-serif text-[13px] text-[#1C261F] italic">
                „{aiAdvice}“
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
