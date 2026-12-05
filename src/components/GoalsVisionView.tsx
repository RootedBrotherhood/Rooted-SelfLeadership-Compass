import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Goal, TimelineItem, VisionItem, Language, Habit, Commitment } from '../types';
import { GoalsView } from './GoalsView';
import { VisionBoardView } from './VisionBoardView';
import { Image as ImageIcon, X } from 'lucide-react';

interface GoalsVisionViewProps {
  goals: Goal[];
  items: TimelineItem[];
  visionItems: VisionItem[];
  habits?: Habit[];
  commitments?: Commitment[];
  identityValues?: string[];
  language?: Language;
  section?: 'all' | 'goals' | 'vision';
  onSaveGoal: (goal: Partial<Goal>) => void;
  onDeleteGoal: (goalId: string) => void;
  onCreateStepForGoal: (goalId: string, stepTitle: string, date: string) => void;
  onToggleCompleteItem: (itemId: string) => void;
  onAddHabit?: (habit: Partial<Habit>) => void;
  onSaveCommitment?: (commitment: Partial<Commitment>) => void;
  onDeleteCommitment?: (id: string) => void;
  onToggleCommitmentAction?: (
    commitmentId: string,
    date: string,
    action: 'recorded' | 'published' | 'completedSmallVersion'
  ) => void;
  onSaveVisionItem: (item: Partial<VisionItem>) => void;
  onDeleteVisionItem: (id: string) => void;
  onSetDailyAnchor: (id: string) => void;
  onReorderVisionItems: (items: VisionItem[]) => void;
}

export const GoalsVisionView: React.FC<GoalsVisionViewProps> = ({
  goals,
  items,
  visionItems,
  habits,
  commitments,
  identityValues,
  language = 'de',
  section = 'all',
  onSaveGoal,
  onDeleteGoal,
  onCreateStepForGoal,
  onToggleCompleteItem,
  onAddHabit,
  onSaveCommitment,
  onDeleteCommitment,
  onToggleCommitmentAction,
  onSaveVisionItem,
  onDeleteVisionItem,
  onSetDailyAnchor,
  onReorderVisionItems,
}) => {
  const [isVisionSheetOpen, setIsVisionSheetOpen] = useState(false);

  const visionBoard = (
    <VisionBoardView
      visionItems={visionItems}
      goals={goals}
      language={language}
      embedded={section !== 'vision'}
      onSaveVisionItem={onSaveVisionItem}
      onDeleteVisionItem={onDeleteVisionItem}
      onSetDailyAnchor={onSetDailyAnchor}
      onReorderVisionItems={onReorderVisionItems}
    />
  );

  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-12 animate-fade-in">
      {section !== 'vision' && (
        <>
          <GoalsView
            goals={goals}
            items={items}
            habits={habits}
            commitments={commitments}
            identityValues={identityValues}
            language={language}
            onSaveGoal={onSaveGoal}
            onDeleteGoal={onDeleteGoal}
            onCreateStepForGoal={onCreateStepForGoal}
            onToggleCompleteItem={onToggleCompleteItem}
            onAddHabit={onAddHabit}
            onSaveCommitment={onSaveCommitment}
            onDeleteCommitment={onDeleteCommitment}
            onToggleCommitmentAction={onToggleCommitmentAction}
          />
          <button
            type="button"
            onClick={() => setIsVisionSheetOpen(true)}
            className="rooted-btn-secondary inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm"
          >
            <ImageIcon className="h-4 w-4" />
            {language === 'de' ? 'Vision Board öffnen' : language === 'lv' ? 'Atvērt vīziju dēli' : 'Open Vision Board'}
          </button>
        </>
      )}

      {section === 'vision' && visionBoard}

      {isVisionSheetOpen && section !== 'vision' && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={language === 'de' ? 'Vision Board' : language === 'lv' ? 'Vīziju dēlis' : 'Vision Board'}
          className="fixed inset-0 z-50 overflow-y-auto bg-[var(--bg-app)] p-0 sm:p-6"
        >
          <div className="min-h-full bg-[var(--bg-app)] px-4 pb-8 sm:mx-auto sm:my-2 sm:h-[min(90vh,960px)] sm:max-w-[1080px] sm:overflow-y-auto sm:rounded-3xl sm:border sm:border-[var(--border-subtle)] sm:bg-[var(--bg-surface)] sm:p-6">
            <header className="sticky top-0 z-10 -mx-4 mb-5 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:pt-0">
              <h2 className="text-lg font-serif font-semibold text-[var(--text-main)]">
                {language === 'de' ? 'Vision Board' : language === 'lv' ? 'Vīziju dēlis' : 'Vision Board'}
              </h2>
              <button
                type="button"
                onClick={() => setIsVisionSheetOpen(false)}
                aria-label={language === 'de' ? 'Schließen' : language === 'lv' ? 'Aizvērt' : 'Close'}
                className="rooted-btn-secondary inline-flex min-h-10 min-w-10 items-center justify-center rounded-full"
              >
                <X className="h-4 w-4" />
              </button>
            </header>
            {visionBoard}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
