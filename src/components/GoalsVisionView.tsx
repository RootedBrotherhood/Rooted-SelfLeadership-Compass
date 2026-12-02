import React, { useState } from 'react';
import { Goal, TimelineItem, VisionItem, Language, Habit, Commitment } from '../types';
import { GoalsView } from './GoalsView';
import { VisionBoardView } from './VisionBoardView';
import { Target, Image as ImageIcon, Compass } from 'lucide-react';

interface GoalsVisionViewProps {
  goals: Goal[];
  items: TimelineItem[];
  visionItems: VisionItem[];
  habits?: Habit[];
  commitments?: Commitment[];
  identityValues?: string[];
  language?: Language;
  initialSubTab?: 'goals' | 'vision';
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
  onOpenTour?: () => void;
}

export const GoalsVisionView: React.FC<GoalsVisionViewProps> = ({
  goals,
  items,
  visionItems,
  habits,
  commitments,
  identityValues,
  language = 'de',
  initialSubTab = 'goals',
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
  onOpenTour,
}) => {
  const [subTab, setSubTab] = useState<'goals' | 'vision'>(initialSubTab);

  const isEn = language === 'en';
  const isLv = language === 'lv';

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto pb-12">
      {/* Sub-Tab Navigation: Ziele & Commitments vs Vision Board */}
      <div className="flex items-center gap-2">
        <div className="flex-1 flex items-center justify-between gap-3 p-1.5 bg-[#EDE8DE] rounded-2xl border border-[#DDD6C8]/60">
          <button
            type="button"
            onClick={() => setSubTab('goals')}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
              subTab === 'goals'
                ? 'bg-white text-[#1C261F] shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Target className="w-4 h-4 text-[#2E4736]" />
            <span>
              {isEn ? 'Goals & Commitments' : isLv ? 'Mērķi & Apņemšanās' : 'Ziele & Commitments'}
            </span>
            {goals.length > 0 && (
              <span className="text-[10px] bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded-full font-semibold">
                {goals.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSubTab('vision')}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
              subTab === 'vision'
                ? 'bg-white text-[#1C261F] shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <ImageIcon className="w-4 h-4 text-[#2E4736]" />
            <span>
              {isEn ? 'Vision Board' : isLv ? 'Vīzijas dēlis' : 'Vision Board'}
            </span>
            {visionItems.length > 0 && (
              <span className="text-[10px] bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded-full font-semibold">
                {visionItems.length}
              </span>
            )}
          </button>
        </div>

        {onOpenTour && (
          <button
            type="button"
            onClick={onOpenTour}
            className="p-3 sm:px-3.5 sm:py-2.5 rounded-2xl border border-[#DDD6C8] bg-white hover:bg-[#FAF7F2] text-[#2E4736] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs shrink-0"
            title={isEn ? 'How Goals & Vision work' : isLv ? 'Kā darbojas Mērķi & Vīzija' : 'Wie funktionieren Ziele & Vision?'}
          >
            <Compass className="w-4 h-4 text-[#2E4736]" />
            <span className="hidden sm:inline">{isEn ? 'Guide' : isLv ? 'Ceļvedis' : 'Tour'}</span>
          </button>
        )}
      </div>

      {/* Ansicht 1: Ziele & Commitments (vereint) */}
      {subTab === 'goals' && (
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
      )}

      {/* Ansicht 2: Vision Board */}
      {subTab === 'vision' && (
        <VisionBoardView
          visionItems={visionItems}
          goals={goals}
          language={language}
          onSaveVisionItem={onSaveVisionItem}
          onDeleteVisionItem={onDeleteVisionItem}
          onSetDailyAnchor={onSetDailyAnchor}
          onReorderVisionItems={onReorderVisionItems}
        />
      )}
    </div>
  );
};
