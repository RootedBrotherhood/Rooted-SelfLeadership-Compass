import React, { useState, useEffect } from 'react';
import { AiSettings, DailyCheckIn, EnergyLevel, Language } from '../types';
import { getT } from '../utils/i18n';
import { buildAiImpulseExplanation, fetchPersonalizedAiAdvice } from '../utils/ai';
import {
  ArrowRight,
  Check,
  Battery,
  BatteryMedium,
  BatteryCharging,
  Sparkles,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  X,
  Loader2,
} from 'lucide-react';
import { VoiceInputButton } from './VoiceInputButton';

export function hasAiProviderConsent(
  provider: 'openrouter' | 'openai',
  aiSettings?: AiSettings,
  aiConsent?: { provider: string; consentedAt: string; whisperConsented?: boolean }
): boolean {
  if (aiConsent?.provider === provider || aiSettings?.consentGivenProvider === provider) {
    return true;
  }
  try {
    return localStorage.getItem(`rooted_ai_consent_${provider}`) === 'true';
  } catch {
    return false;
  }
}

export function setAiProviderConsent(provider: 'openrouter' | 'openai', consented: boolean): void {
  try {
    if (consented) {
      localStorage.setItem(`rooted_ai_consent_${provider}`, 'true');
    } else {
      localStorage.removeItem(`rooted_ai_consent_${provider}`);
    }
  } catch {
    // Ignore storage access errors
  }
}

interface DailyCheckInCardProps {
  date: string;
  checkIn?: DailyCheckIn;
  language: Language;
  aiSettings?: AiSettings;
  aiConsent?: { provider: string; consentedAt: string; whisperConsented?: boolean };
  onSaveCheckIn: (checkIn: DailyCheckIn) => void;
  onTransferKeyStep: (stepTitle: string) => void;
  onGiveAiConsent?: (provider: 'openrouter' | 'openai') => void;
  onLogAiFeedback?: (entry: { id: string; date: string; reason: string }) => void;
}

export const DailyCheckInCard: React.FC<DailyCheckInCardProps> = ({
  date,
  checkIn,
  language,
  aiSettings,
  aiConsent,
  onSaveCheckIn,
  onTransferKeyStep,
  onGiveAiConsent,
  onLogAiFeedback,
}) => {
  const t = getT(language);
  const isEn = language === 'en';
  const isLv = language === 'lv';

  const [energy, setEnergy] = useState<EnergyLevel | undefined>(checkIn?.energyLevel);
  const [presentAndNeeded, setPresentAndNeeded] = useState(checkIn?.presentAndNeeded || '');
  const [keyStep, setKeyStep] = useState(checkIn?.keyStep || '');
  const [feeling, setFeeling] = useState(checkIn?.feeling || '');
  const [gratitude, setGratitude] = useState(checkIn?.gratitude || '');
  const [aiAdvice, setAiAdvice] = useState(checkIn?.aiAdvice || '');
  const [isDeepeningOpen, setIsDeepeningOpen] = useState(Boolean(checkIn?.feeling || checkIn?.gratitude));
  const [transferred, setTransferred] = useState(Boolean(checkIn?.keyStepTransferred));
  const [justSaved, setJustSaved] = useState(false);

  // AI Impulse State (#35, #41, #44, #47)
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [showConsentPrompt, setShowConsentPrompt] = useState(false);
  const [dismissedFeedbackMsg, setDismissedFeedbackMsg] = useState(false);
  const [usedLocalFallback, setUsedLocalFallback] = useState(false);

  const hasConfiguredApiKey = Boolean(aiSettings?.apiKey && aiSettings.apiKey.trim().length > 5);
  const isCustomOpenRouter =
    aiSettings?.provider === 'openrouter' || Boolean(aiSettings?.apiKey?.startsWith('sk-or-'));
  const providerKey: 'openrouter' | 'openai' = isCustomOpenRouter ? 'openrouter' : 'openai';
  const providerDisplayName = isCustomOpenRouter ? 'OpenRouter' : 'OpenAI';

  useEffect(() => {
    setEnergy(checkIn?.energyLevel);
    setPresentAndNeeded(checkIn?.presentAndNeeded || '');
    setKeyStep(checkIn?.keyStep || '');
    setFeeling(checkIn?.feeling || '');
    setGratitude(checkIn?.gratitude || '');
    setAiAdvice(checkIn?.aiAdvice || '');
    setTransferred(Boolean(checkIn?.keyStepTransferred));
    setDismissedFeedbackMsg(false);
    if (checkIn?.feeling || checkIn?.gratitude) {
      setIsDeepeningOpen(true);
    }
  }, [date, checkIn]);

  const handleUpdate = (
    newEnergy: EnergyLevel | undefined,
    newPresent: string,
    newStep: string,
    newGratitude: string = gratitude,
    newFeeling: string = feeling,
    isTransferred = transferred,
    newAiAdvice: string | undefined = aiAdvice || undefined
  ) => {
    const updated: DailyCheckIn = {
      date,
      energyLevel: newEnergy,
      presentAndNeeded: newPresent,
      keyStep: newStep,
      keyStepTransferred: isTransferred,
      gratitude: newGratitude,
      feeling: newFeeling,
      aiAdvice: newAiAdvice,
      updatedAt: new Date().toISOString(),
    };
    onSaveCheckIn(updated);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  };

  const handleEnergyClick = (level: EnergyLevel) => {
    const next = energy === level ? undefined : level;
    setEnergy(next);
    handleUpdate(next, presentAndNeeded, keyStep, gratitude, feeling);
  };

  const handleTransfer = () => {
    if (!keyStep.trim()) return;
    onTransferKeyStep(keyStep.trim());
    setTransferred(true);
    handleUpdate(energy, presentAndNeeded, keyStep, gratitude, feeling, true);
  };

  const runGenerateImpulse = async (allowCloudProvider: boolean) => {
    setIsGeneratingAi(true);
    setDismissedFeedbackMsg(false);
    try {
      const effectiveAiSettings: AiSettings = allowCloudProvider && aiSettings
        ? aiSettings
        : { provider: aiSettings?.provider || 'openrouter', apiKey: '' };

      setUsedLocalFallback(!allowCloudProvider || !hasConfiguredApiKey);

      const generated = await fetchPersonalizedAiAdvice({
        aiSettings: effectiveAiSettings,
        energyLevel: energy,
        presentAndNeeded: presentAndNeeded || feeling,
        keyStep,
        language,
      });

      setAiAdvice(generated);
      handleUpdate(energy, presentAndNeeded, keyStep, gratitude, feeling, transferred, generated);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleRequestImpulseClick = () => {
    if (hasConfiguredApiKey && !hasAiProviderConsent(providerKey, aiSettings, aiConsent)) {
      setShowConsentPrompt(true);
      return;
    }
    runGenerateImpulse(hasConfiguredApiKey);
  };

  const handleConsentAccept = () => {
    setAiProviderConsent(providerKey, true);
    onGiveAiConsent?.(providerKey);
    setShowConsentPrompt(false);
    runGenerateImpulse(true);
  };

  const handleConsentDecline = () => {
    setShowConsentPrompt(false);
    runGenerateImpulse(false);
  };

  const handleDismissImpulse = () => {
    setAiAdvice('');
    setDismissedFeedbackMsg(true);
    handleUpdate(energy, presentAndNeeded, keyStep, gratitude, feeling, transferred, undefined);
    onLogAiFeedback?.({
      id: `feedback-${date}-${Date.now()}`,
      date,
      reason: 'dismissed',
    });
  };

  const isCloudAiActive =
    hasConfiguredApiKey &&
    !usedLocalFallback &&
    hasAiProviderConsent(providerKey, aiSettings, aiConsent);

  const explanation = buildAiImpulseExplanation(
    {
      date,
      energyLevel: energy,
      presentAndNeeded,
      keyStep,
      feeling,
      gratitude,
      aiAdvice,
      updatedAt: checkIn?.updatedAt || '',
    },
    isCloudAiActive,
    providerDisplayName,
    language
  );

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
              whisperApiKey={aiSettings?.whisperApiKey}
              whisperProvider={aiSettings?.whisperProvider || 'groq'}
              onTranscript={(text) => {
                const combined = presentAndNeeded ? `${presentAndNeeded} ${text}` : text;
                setPresentAndNeeded(combined);
                handleUpdate(energy, combined, keyStep, gratitude, feeling);
              }}
            />
          </div>
          <textarea
            rows={2}
            value={presentAndNeeded}
            onChange={(e) => setPresentAndNeeded(e.target.value)}
            onBlur={() => handleUpdate(energy, presentAndNeeded, keyStep, gratitude, feeling)}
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
              whisperApiKey={aiSettings?.whisperApiKey}
              whisperProvider={aiSettings?.whisperProvider || 'groq'}
              onTranscript={(text) => {
                setKeyStep(text);
                handleUpdate(energy, presentAndNeeded, text, gratitude, feeling);
              }}
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={keyStep}
              onChange={(e) => setKeyStep(e.target.value)}
              onBlur={() => handleUpdate(energy, presentAndNeeded, keyStep, gratitude, feeling)}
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

        {/* 4. Tages-Impuls (KI oder Lokal auf diesem Gerät — Issues #35, #41, #44, #47) */}
        <div className="pt-2 border-t border-[#DDD6C8]/60 space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleRequestImpulseClick}
              disabled={isGeneratingAi}
              className="px-3.5 py-2 rounded-xl bg-[#EAF0EB] hover:bg-[#D5E3D8] text-[#2E4736] border border-[#BFD4C3] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              {isGeneratingAi ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-[#2E4736]" />
              )}
              <span>{isGeneratingAi ? t.aiAdviceLoading : t.aiAdviceBtn}</span>
            </button>

            <span className="text-[10px] text-[#7C8B80]">
              {hasConfiguredApiKey
                ? isEn
                  ? `Optional via ${providerDisplayName} (with consent)`
                  : isLv
                  ? `Izvēles caur ${providerDisplayName} (ar piekrišanu)`
                  : `Optional über ${providerDisplayName} (mit Einwilligung)`
                : isEn
                ? 'Local Compass Impulse (stays on this device)'
                : isLv
                ? 'Lokāls kompasa impulss (paliek šajā ierīcē)'
                : 'Lokaler Kompass-Impuls (bleibt auf diesem Gerät)'}
            </span>
          </div>

          {/* #35 Explicit Consent Gate before sending Check-in fields to OpenRouter / OpenAI */}
          {showConsentPrompt && (
            <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#2E4736]/40 space-y-2.5 text-xs animate-fade-in">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#2E4736] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-[#1C261F]">
                    {isEn
                      ? `Consent for External AI Impulse (${providerDisplayName})`
                      : isLv
                      ? `Piekrišana ārējam AI impulsam (${providerDisplayName})`
                      : `Einwilligung für externen KI-Impuls (${providerDisplayName})`}
                  </p>
                  <p className="text-[11px] text-[#556358] leading-relaxed">
                    {isEn
                      ? `To generate a cloud AI impulse, only these 3 fields from today are sent to ${providerDisplayName}: Energy (Energie), Today's State (Heutiger Zustand), and Key Step (Kernschritt). Your name, values, and beliefs are never included.`
                      : isLv
                      ? `Lai izveidotu mākoņa AI impulsu, uz ${providerDisplayName} tiek nosūtīti tikai šie 3 šodienas lauki: Enerģija (Energie), Šodienas stāvoklis (Heutiger Zustand) un Galvenais solis (Kernschritt). Vārds un pārliecības netiek sūtītas.`
                      : `Für den KI-Impuls werden ausschließlich diese 3 heutigen Angaben an ${providerDisplayName} übertragen: Energie, Heutiger Zustand und Kernschritt (Datenminimierung ohne Namen, Werte oder Glaubenssätze).`}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleConsentAccept}
                  className="px-3 py-1.5 rounded-xl bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-semibold cursor-pointer"
                >
                  {isEn
                    ? `Consent & send to ${providerDisplayName}`
                    : isLv
                    ? `Piekrist un sūtīt uz ${providerDisplayName}`
                    : `Zustimmen & an ${providerDisplayName} senden`}
                </button>
                <button
                  type="button"
                  onClick={handleConsentDecline}
                  className="px-3 py-1.5 rounded-xl bg-white border border-[#DDD6C8] hover:bg-[#EDE8DE] text-[#1C261F] text-xs font-medium cursor-pointer"
                >
                  {isEn
                    ? 'Use local impulse instead'
                    : isLv
                    ? 'Izmantot lokālo impulsu'
                    : 'Stattdessen lokalen Impuls nutzen'}
                </button>
              </div>
            </div>
          )}

          {/* #47 Calm confirmation after dismissing impulse */}
          {dismissedFeedbackMsg && !aiAdvice && (
            <div className="p-2.5 rounded-xl bg-stone-100 border border-[#DDD6C8] text-[11px] text-[#556358] flex items-center justify-between">
              <span>
                {isEn
                  ? 'Impulse dismissed — thank you for your note.'
                  : isLv
                  ? 'Impulss noraidīts — paldies par norādi.'
                  : 'Impuls verworfen — danke für den Hinweis'}
              </span>
              <button
                type="button"
                onClick={() => setDismissedFeedbackMsg(false)}
                className="text-stone-400 hover:text-stone-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* #41 Origin Badge, #44 "Warum dieser Impuls?" & #47 "Passt nicht" Button */}
          {aiAdvice && (
            <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#BFD4C3] space-y-2 animate-fade-in">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EAF0EB] text-[#2E4736] border border-[#BFD4C3]">
                    {explanation.badgeLabel}
                  </span>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white text-[#556358] border border-[#DDD6C8]">
                    {isEn ? 'Draft suggestion' : isLv ? ' Melnraksts' : 'Entwurf / Vorschlag'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleDismissImpulse}
                  className="text-[11px] font-medium text-stone-500 hover:text-rose-700 bg-white hover:bg-rose-50 px-2.5 py-1 rounded-lg border border-[#DDD6C8] transition-colors cursor-pointer inline-flex items-center gap-1"
                  title={
                    isEn
                      ? 'Dismiss this impulse (logged locally without sending text)'
                      : isLv
                      ? 'Noraidīt šo impulsu'
                      : 'Diesen Impuls verwerfen (wird nur lokal vermerkt)'
                  }
                >
                  <X className="w-3 h-3" />
                  <span>{isEn ? 'Does not fit' : isLv ? 'Neder' : 'Passt nicht'}</span>
                </button>
              </div>

              <p className="text-xs sm:text-sm font-serif italic text-[#1C261F] leading-relaxed">
                „{aiAdvice}“
              </p>

              <p className="text-[11px] text-[#556358] leading-snug pt-1 border-t border-[#DDD6C8]/60">
                {explanation.whyText}
              </p>
            </div>
          )}
        </div>

        {/* 5. Vertiefung / Reflexion (Optional) */}
        <div className="pt-2 border-t border-[#DDD6C8]/60">
          <button
            type="button"
            onClick={() => setIsDeepeningOpen((prev) => !prev)}
            className="w-full flex items-center justify-between py-2 text-xs font-semibold text-[#556358] hover:text-[#1C261F] transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#8E644D]" />
              <span>{t.checkInDeepeningToggle}</span>
              {(feeling.trim() || gratitude.trim()) && !isDeepeningOpen && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#2E4736]" />
              )}
            </div>
            {isDeepeningOpen ? (
              <ChevronUp className="w-3.5 h-3.5 text-[#7C8B80] group-hover:text-[#1C261F]" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-[#7C8B80] group-hover:text-[#1C261F]" />
            )}
          </button>

          {isDeepeningOpen && (
            <div className="mt-2.5 space-y-3.5 animate-fade-in">
              {/* Wie fühle ich mich gerade? */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358]">
                    {t.feelingTitle}
                  </label>
                  <VoiceInputButton
                    language={language}
                    whisperApiKey={aiSettings?.whisperApiKey}
                    whisperProvider={aiSettings?.whisperProvider || 'groq'}
                    onTranscript={(text) => {
                      const combined = feeling ? `${feeling} ${text}` : text;
                      setFeeling(combined);
                      handleUpdate(energy, presentAndNeeded, keyStep, gratitude, combined);
                    }}
                  />
                </div>
                <input
                  type="text"
                  value={feeling}
                  onChange={(e) => setFeeling(e.target.value)}
                  onBlur={() => handleUpdate(energy, presentAndNeeded, keyStep, gratitude, feeling)}
                  placeholder={t.feelingPlaceholder}
                  className="rooted-input w-full text-sm px-3.5 py-2 transition-colors"
                />
              </div>

              {/* Wofür bin ich heute dankbar? */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358]">
                    {t.gratitudeTitle}
                  </label>
                  <VoiceInputButton
                    language={language}
                    whisperApiKey={aiSettings?.whisperApiKey}
                    whisperProvider={aiSettings?.whisperProvider || 'groq'}
                    onTranscript={(text) => {
                      const combined = gratitude ? `${gratitude} ${text}` : text;
                      setGratitude(combined);
                      handleUpdate(energy, presentAndNeeded, keyStep, combined, feeling);
                    }}
                  />
                </div>
                <textarea
                  rows={2}
                  value={gratitude}
                  onChange={(e) => setGratitude(e.target.value)}
                  onBlur={() => handleUpdate(energy, presentAndNeeded, keyStep, gratitude, feeling)}
                  placeholder={t.gratitudePlaceholder}
                  className="rooted-input w-full text-sm px-3.5 py-2 transition-colors"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
