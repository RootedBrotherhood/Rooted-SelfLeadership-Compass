import React from 'react';
import { Goal, TimelineItem, VisionItem, Language, Habit, Commitment } from '../types';
import { GoalsView } from './GoalsView';
import { VisionBoardView } from './VisionBoardView';

interface GoalsVisionViewProps {
  goals: Goal[];
  items: TimelineItem[];
  visionItems: VisionItem[];
  habits?: Habit[];
  commitments?: Commitment[];
  identityValues?: string[];
  language?: Language;
  initialSubTab?: 'goals' | 'vision';
  display?: 'all' | 'goals' | 'vision';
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
  display = 'all',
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
  return (
    <div className="space-y-8 animate-fade-in max-w-4xl mx-auto pb-12">
      {/* 1. Ziele & nächste Schritte */}
      {display !== 'vision' && <GoalsView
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
      />}

      {/* 2. Visuelles Vision Board & Tages-Anker (direkt darunter vereint, ohne zweiten Unterreiter) */}
      {display !== 'goals' && <div className="pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
        <VisionBoardView
          visionItems={visionItems}
          goals={goals}
          language={language}
          onSaveVisionItem={onSaveVisionItem}
          onDeleteVisionItem={onDeleteVisionItem}
          onSetDailyAnchor={onSetDailyAnchor}
          onReorderVisionItems={onReorderVisionItems}
        />
      </div>}
    </div>
  );
};
