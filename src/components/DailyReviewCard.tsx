import React, { useState, useEffect } from 'react';
import { DailyReview, Language } from '../types';
import { getT } from '../utils/i18n';
import { Moon, Check, Copy, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { VoiceInputButton } from './VoiceInputButton';

interface DailyReviewCardProps {
  date: string;
  review?: DailyReview;
  previousGratitude?: string;
  language?: Language;
  onSaveReview: (review: DailyReview) => void;
  onCopyForNotion?: () => void;
}

export const DailyReviewCard: React.FC<DailyReviewCardProps> = ({
  date,
  review,
  previousGratitude,
  language = 'en',
  onSaveReview,
  onCopyForNotion,
}) => {
  const t = getT(language);
  const isEn = language === 'en';
  const isLv = language === 'lv';
  const [whatHelped, setWhatHelped] = useState(review?.whatHelped || '');
  const [whatObserved, setWhatObserved] = useState(review?.whatObserved || '');
  const [whatCouldBeEasier, setWhatCouldBeEasier] = useState(review?.whatCouldBeEasier || '');
  const [learned, setLearned] = useState(review?.learned || '');
  const [eveningGratitude, setEveningGratitude] = useState(review?.eveningGratitude || '');
  const [isDeepeningOpen, setIsDeepeningOpen] = useState(Boolean(review?.whatHelped || review?.whatCouldBeEasier));
  const [nextChoice, setNextChoice] = useState<'beibehalten' | 'aendern' | 'pausieren' | undefined>(
    review?.nextChoice
  );
  const [justSaved, setJustSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setWhatHelped(review?.whatHelped || '');
    setWhatObserved(review?.whatObserved || '');
    setWhatCouldBeEasier(review?.whatCouldBeEasier || '');
    setLearned(review?.learned || '');
    setEveningGratitude(review?.eveningGratitude || '');
    setNextChoice(review?.nextChoice);
    if (review?.whatHelped || review?.whatCouldBeEasier) {
      setIsDeepeningOpen(true);
    }
  }, [date, review]);

  const handleUpdate = (
    helped: string,
    observed: string,
    easier: string,
    newLearned: string = learned,
    newGratitude: string = eveningGratitude,
    choice: 'beibehalten' | 'aendern' | 'pausieren' | undefined = nextChoice
  ) => {
    const updated: DailyReview = {
      date,
      whatHelped: helped,
      whatObserved: observed,
      whatCouldBeEasier: easier,
      learned: newLearned,
      eveningGratitude: newGratitude,
      nextChoice: choice,
      updatedAt: new Date().toISOString(),
    };
    onSaveReview(updated);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  };

  const handleChoiceClick = (choice: 'beibehalten' | 'aendern' | 'pausieren') => {
    const newChoice = nextChoice === choice ? undefined : choice;
    setNextChoice(newChoice);
    handleUpdate(whatHelped, whatObserved, whatCouldBeEasier, learned, eveningGratitude, newChoice);
  };

  const handleNotionCopyClick = () => {
    if (onCopyForNotion) {
      onCopyForNotion();
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#EDE8DE] flex items-center justify-center text-[#8E644D]">
            <Moon className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#1C261F] font-serif">{t.reviewTitle}</h3>
            <p className="text-xs text-[#556358]">{t.reviewSubtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {justSaved && (
            <span className="text-xs text-[#2E4736] flex items-center gap-1 animate-fade-in font-medium">
              <Check className="w-3.5 h-3.5" /> {t.saved}
            </span>
          )}

          {onCopyForNotion && (
            <button
              type="button"
              onClick={handleNotionCopyClick}
              className="px-2.5 py-1 text-xs font-medium rounded-lg text-[#2E4736] bg-[#EDE8DE] hover:bg-[#DDD6C8] inline-flex items-center gap-1 cursor-pointer transition-colors"
              title={isEn ? 'Formats the entire day as Markdown for Notion' : isLv ? 'Formatē visu dienu kā Markdown priekš Notion' : 'Formatiert den gesamten Tag als Markdown für Notion'}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700 font-semibold">{isEn ? 'Copied!' : isLv ? 'Nokopēts!' : 'Kopiert!'}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isEn ? 'For Notion' : isLv ? 'Priekš Notion' : 'Für Notion'}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4 pt-2">
        {/* 1. Wie fühle ich mich gerade? */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label
              htmlFor="observed-input"
              className="block text-xs font-semibold uppercase tracking-wider text-[#556358]"
            >
              1. {t.feelingTitle}
            </label>
            <VoiceInputButton
              language={language}
              onTranscript={(text) => {
                const combined = whatObserved ? `${whatObserved} ${text}` : text;
                setWhatObserved(combined);
                handleUpdate(whatHelped, combined, whatCouldBeEasier, learned, eveningGratitude);
              }}
            />
          </div>
          <textarea
            id="observed-input"
            rows={2}
            value={whatObserved}
            onChange={(e) => setWhatObserved(e.target.value)}
            onBlur={() => handleUpdate(whatHelped, whatObserved, whatCouldBeEasier, learned, eveningGratitude)}
            placeholder={t.feelingPlaceholder}
            className="rooted-input w-full text-sm px-3.5 py-2 transition-colors"
          />
        </div>

        {/* 2. Wofür bin ich dankbar? */}
        <div>
          {previousGratitude && (
            <p className="mb-2 text-xs text-[var(--text-muted)]">
              {isEn ? 'Earlier morning entry:' : isLv ? 'Iepriekšējais rīta ieraksts:' : 'Früherer Morgeneintrag:'} {previousGratitude}
            </p>
          )}
          <div className="flex items-center justify-between mb-1">
            <label
              htmlFor="evening-gratitude-input"
              className="block text-xs font-semibold uppercase tracking-wider text-[#556358]"
            >
              2. {t.eveningGratitudeTitle}
            </label>
            <VoiceInputButton
              language={language}
              onTranscript={(text) => {
                const combined = eveningGratitude ? `${eveningGratitude} ${text}` : text;
                setEveningGratitude(combined);
                handleUpdate(whatHelped, whatObserved, whatCouldBeEasier, learned, combined);
              }}
            />
          </div>
          <textarea
            id="evening-gratitude-input"
            rows={2}
            value={eveningGratitude}
            onChange={(e) => setEveningGratitude(e.target.value)}
            onBlur={() => handleUpdate(whatHelped, whatObserved, whatCouldBeEasier, learned, eveningGratitude)}
            placeholder={t.eveningGratitudePlaceholder}
            className="rooted-input w-full text-sm px-3.5 py-2 transition-colors"
          />
        </div>

        {/* 3. Was habe ich heute gelernt? */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label
              htmlFor="learned-input"
              className="block text-xs font-semibold uppercase tracking-wider text-[#556358]"
            >
              3. {t.learnedTitle}
            </label>
            <VoiceInputButton
              language={language}
              onTranscript={(text) => {
                const combined = learned ? `${learned} ${text}` : text;
                setLearned(combined);
                handleUpdate(whatHelped, whatObserved, whatCouldBeEasier, combined, eveningGratitude);
              }}
            />
          </div>
          <textarea
            id="learned-input"
            rows={2}
            value={learned}
            onChange={(e) => setLearned(e.target.value)}
            onBlur={() => handleUpdate(whatHelped, whatObserved, whatCouldBeEasier, learned, eveningGratitude)}
            placeholder={t.learnedPlaceholder}
            className="rooted-input w-full text-sm px-3.5 py-2 transition-colors"
          />
        </div>

        {/* Optional: Was hat geholfen & Was darf morgen einfacher sein */}
        <div className="pt-2 border-t border-[#DDD6C8]/60">
          <button
            type="button"
            onClick={() => setIsDeepeningOpen((prev) => !prev)}
            className="w-full flex items-center justify-between py-2 text-xs font-semibold text-[#556358] hover:text-[#1C261F] transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#8E644D]" />
              <span>{t.reviewDeepeningToggle}</span>
              {(whatHelped.trim() || whatCouldBeEasier.trim()) && !isDeepeningOpen && (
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
              {/* Was hat heute geholfen? */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="helped-input"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#556358]"
                  >
                    {t.helpedTitle}
                  </label>
                  <VoiceInputButton
                    language={language}
                    onTranscript={(text) => {
                      const combined = whatHelped ? `${whatHelped} ${text}` : text;
                      setWhatHelped(combined);
                      handleUpdate(combined, whatObserved, whatCouldBeEasier, learned, eveningGratitude);
                    }}
                  />
                </div>
                <textarea
                  id="helped-input"
                  rows={2}
                  value={whatHelped}
                  onChange={(e) => setWhatHelped(e.target.value)}
                  onBlur={() => handleUpdate(whatHelped, whatObserved, whatCouldBeEasier, learned, eveningGratitude)}
                  placeholder={isEn ? 'A quiet break, a good conversation, focus on one thing...' : isLv ? 'Pauze, laba saruna, fokuss uz vienu lietu...' : 'Eine Pause, ein gutes Gespräch, Fokus auf eine Sache...'}
                  className="rooted-input w-full text-sm px-3.5 py-2 transition-colors"
                />
              </div>

              {/* Was darf morgen einfacher sein? */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="easier-input"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#556358]"
                  >
                    {t.easierTitle}
                  </label>
                  <VoiceInputButton
                    language={language}
                    onTranscript={(text) => {
                      const combined = whatCouldBeEasier ? `${whatCouldBeEasier} ${text}` : text;
                      setWhatCouldBeEasier(combined);
                      handleUpdate(whatHelped, whatObserved, combined, learned, eveningGratitude);
                    }}
                  />
                </div>
                <textarea
                  id="easier-input"
                  rows={2}
                  value={whatCouldBeEasier}
                  onChange={(e) => setWhatCouldBeEasier(e.target.value)}
                  onBlur={() => handleUpdate(whatHelped, whatObserved, whatCouldBeEasier, learned, eveningGratitude)}
                  placeholder={t.easierPlaceholder}
                  className="rooted-input w-full text-sm px-3.5 py-2 transition-colors"
                />
              </div>
            </div>
          )}
        </div>

        {/* 4. Mirror & Compass: Impulse for Tomorrow */}
        <div className="pt-2 border-t border-[#DDD6C8]/60">
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-1">
            {t.reviewImpulseTitle}
          </label>
          <p className="text-xs text-[#718076] mb-2.5">
            {t.reviewImpulseSub}
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleChoiceClick('beibehalten')}
              className={`p-2.5 rounded-xl text-xs font-medium border text-center transition-all cursor-pointer ${
                nextChoice === 'beibehalten'
                  ? 'bg-[#2E4736] text-white border-[#2E4736] shadow-sm'
                  : 'bg-[#FAF7F2] text-[#2E4736] border-[#DDD6C8] hover:bg-[#EDE8DE]'
              }`}
            >
              <span className="block font-bold">{t.keepCourseTitle}</span>
              <span className="block text-[10px] opacity-80 mt-0.5">{t.keepCourseSub}</span>
            </button>
            <button
              type="button"
              onClick={() => handleChoiceClick('aendern')}
              className={`p-2.5 rounded-xl text-xs font-medium border text-center transition-all cursor-pointer ${
                nextChoice === 'aendern'
                  ? 'bg-[#8E644D] text-white border-[#8E644D] shadow-sm'
                  : 'bg-[#FAF7F2] text-[#8E644D] border-[#DDD6C8] hover:bg-[#EDE8DE]'
              }`}
            >
              <span className="block font-bold">{t.adjustStepTitle}</span>
              <span className="block text-[10px] opacity-80 mt-0.5">{t.adjustStepSub}</span>
            </button>
            <button
              type="button"
              onClick={() => handleChoiceClick('pausieren')}
              className={`p-2.5 rounded-xl text-xs font-medium border text-center transition-all cursor-pointer ${
                nextChoice === 'pausieren'
                  ? 'bg-[#556358] text-white border-[#556358] shadow-sm'
                  : 'bg-[#FAF7F2] text-[#556358] border-[#DDD6C8] hover:bg-[#EDE8DE]'
              }`}
            >
              <span className="block font-bold">{t.pauseRestTitle}</span>
              <span className="block text-[10px] opacity-80 mt-0.5">{t.pauseRestSub}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
