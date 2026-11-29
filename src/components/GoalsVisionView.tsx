import React, { useState } from 'react';
import { Goal, TimelineItem, VisionItem, Language } from '../types';
import { GoalsView } from './GoalsView';
import { VisionBoardView } from './VisionBoardView';
import { Target, Image as ImageIcon } from 'lucide-react';

interface GoalsVisionViewProps {
  goals: Goal[];
  items: TimelineItem[];
  visionItems: VisionItem[];
  language?: Language;
  initialSubTab?: 'goals' | 'vision';
  onSaveGoal: (goal: Partial<Goal>) => void;
  onDeleteGoal: (goalId: string) => void;
  onCreateStepForGoal: (goalId: string, stepTitle: string, date: string) => void;
  onToggleCompleteItem: (itemId: string) => void;
  onSaveVisionItem: (item: Partial<VisionItem>) => void;
  onDeleteVisionItem: (id: string) => void;
  onSetDailyAnchor: (id: string) => void;
  onReorderVisionItems: (items: VisionItem[]) => void;
}

export const GoalsVisionView: React.FC<GoalsVisionViewProps> = ({
  goals,
  items,
  visionItems,
  language = 'de',
  initialSubTab = 'goals',
  onSaveGoal,
  onDeleteGoal,
  onCreateStepForGoal,
  onToggleCompleteItem,
  onSaveVisionItem,
  onDeleteVisionItem,
  onSetDailyAnchor,
  onReorderVisionItems,
}) => {
  const [subTab, setSubTab] = useState<'goals' | 'vision'>(initialSubTab);

  const isEn = language === 'en';
  const isLv = language === 'lv';

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto pb-12">
      {/* Sub-Tab Navigation: Ziele vs Vision Board */}
      <div className="flex items-center justify-between gap-3 p-1.5 bg-[#EDE8DE] rounded-2xl border border-[#DDD6C8]/60">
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
            {isEn ? 'Goals & Milestones' : isLv ? 'Mērķi & Posmi' : 'Ziele & Meilensteine'}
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

      {/* Ansicht 1: Ziele & Meilensteine */}
      {subTab === 'goals' && (
        <GoalsView
          goals={goals}
          items={items}
          language={language}
          onSaveGoal={onSaveGoal}
          onDeleteGoal={onDeleteGoal}
          onCreateStepForGoal={onCreateStepForGoal}
          onToggleCompleteItem={onToggleCompleteItem}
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
