import React, { useState } from 'react';
import { Habit, Goal, Language, IdentityProfile, SkillNode } from '../types';
import { Check, Plus, ArrowRight, Briefcase, ShieldCheck, Sparkles } from 'lucide-react';
import { hapticTap, hapticSuccess, hapticLevelUp, hapticSelection } from '../utils/haptics';

interface HabitChecklistCardProps {
  date: string;
  habits: Habit[];
  goals: Goal[];
  identity?: IdentityProfile;
  skills?: SkillNode[];
  language?: Language;
  onToggleHabit: (habitId: string, date: string) => void;
  onOpenHabitsTab: () => void;
}

export const HabitChecklistCard: React.FC<HabitChecklistCardProps> = ({
  date,
  habits,
  goals,
  identity: _identity,
  skills,
  language = 'en',
  onToggleHabit,
  onOpenHabitsTab,
}) => {
  const isEn = language === 'en';
  const isLv = language === 'lv';
  const [filterType, setFilterType] = useState<'all' | 'personal' | 'business' | 'abstinence'>('all');
  const [recentReward, setRecentReward] = useState<{ habitId: string; text: string } | null>(null);

  const dayOfWeek = new Date(date).getDay(); // 0 = So, 6 = Sa
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  const relevantHabits = habits.filter((h) => {
    if (h.frequency === 'weekdays' && isWeekend) return false;
    if (h.frequency === 'weekends' && !isWeekend) return false;
    if (filterType !== 'all') {
      const type = h.routineType || 'personal';
      if (type !== filterType) return false;
    }
    return true;
  });

  const allRelevantForDate = habits.filter((h) => {
    if (h.frequency === 'weekdays' && isWeekend) return false;
    if (h.frequency === 'weekends' && !isWeekend) return false;
    return true;
  });

  const completedCount = allRelevantForDate.filter((h) => h.completedDates.includes(date)).length;
  const totalCount = allRelevantForDate.length;

  const categoryLabels: Record<string, string> = isEn
    ? { grounding: 'Grounding', body: 'Body', mind: 'Mind', focus: 'Focus' }
    : isLv
    ? { grounding: 'Sazemēšanās', body: 'Ķermenis', mind: 'Prāts', focus: 'Fokuss' }
    : { grounding: 'Erdung', body: 'Körper', mind: 'Geist', focus: 'Fokus' };

  const handleFilterClick = (type: 'all' | 'personal' | 'business' | 'abstinence') => {
    hapticSelection();
    setFilterType(type);
  };

  const handleToggle = (habit: Habit, currentlyCompleted: boolean) => {
    if (!currentlyCompleted) {
      if (completedCount + 1 >= totalCount && totalCount > 1) {
        hapticLevelUp();
      } else {
        hapticSuccess();
      }
      let rewardText = isEn ? '+10 Vitality ' : isLv ? '+10 Vitalitāte ' : '+10 Vitalität ';
      if (habit.linkedValueIds && habit.linkedValueIds.length > 0) {
        rewardText = `${isEn ? '+10 Vitality ' : isLv ? '+10 Vitalitāte ' : '+10 Vitalität '} · ${habit.linkedValueIds[0]}`;
      } else if (habit.linkedSkillId) {
        const matchedSkill = skills?.find((s) => s.id === habit.linkedSkillId);
        rewardText = `+10 XP · ${matchedSkill?.title || (isEn ? 'Skill' : 'Fähigkeit')}`;
      }
      setRecentReward({ habitId: habit.id, text: rewardText });
      setTimeout(() => {
        setRecentReward((prev) => (prev?.habitId === habit.id ? null : prev));
      }, 2400);
    } else {
      hapticTap();
    }
    onToggleHabit(habit.id, date);
  };

  return (
    <div className="rooted-card-premium p-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#EDE8DE] text-[#2E4736] flex items-center justify-center font-bold text-xs shadow-2xs border border-[#DDD6C8]/60">
            
          </div>
          <div>
            <h3 className="font-editorial text-base sm:text-lg font-bold text-[#1C261F] tracking-tight">
              {isEn ? 'Root Rituals & Routines' : isLv ? 'Sakņu rituāli un rutīnas' : 'Wurzel-Rituale & Routinen'}
            </h3>
            <p className="text-xs text-[#556358]">
              {isEn ? 'Inner anchors, outreach routines & days in clarity.' : isLv ? 'Iekšējie enkuri, rutīnas un dienas skaidrībā.' : 'Innere Anker, Outreach-Routinen & Tage in Klarheit.'}
            </p>
          </div>
        </div>

        {totalCount > 0 && (
          <div className="flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#EDE8DE] text-[#2E4736] font-tabular border border-[#DDD6C8]/60 shadow-2xs">
            <span>
              {completedCount} / {totalCount}
            </span>
            {completedCount === totalCount && (
              <span title={isEn ? "All today's rituals completed!" : isLv ? 'Visi šodienas rituāli izpildīti!' : 'Alle heutigen Rituale erfüllt!'}></span>
            )}
          </div>
        )}
      </div>

      {/* Mini-Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 text-xs">
        <button
          type="button"
          onClick={() => handleFilterClick('all')}
          className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
            filterType === 'all'
              ? 'bg-[#2E4736] text-white shadow-xs'
              : 'bg-[#EDE8DE]/70 text-[#556358] hover:bg-[#DDD6C8]'
          }`}
        >
          {isEn ? 'All' : isLv ? 'Visi' : 'Alle'}
        </button>
        <button
          type="button"
          onClick={() => handleFilterClick('personal')}
          className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer inline-flex items-center gap-1 ${
            filterType === 'personal'
              ? 'bg-[#2E4736] text-white shadow-xs'
              : 'bg-[#EDE8DE]/70 text-[#556358] hover:bg-[#DDD6C8]'
          }`}
        >
          <span>{isEn ? 'Self-Care' : isLv ? 'Pašaprūpe' : 'Selbstfürsorge'}</span>
        </button>
        <button
          type="button"
          onClick={() => handleFilterClick('business')}
          className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer inline-flex items-center gap-1 ${
            filterType === 'business'
              ? 'bg-[#8E644D] text-white shadow-xs'
              : 'bg-[#EDE8DE]/70 text-[#556358] hover:bg-[#DDD6C8]'
          }`}
        >
          <Briefcase className="w-3 h-3" />
          <span>{isEn ? 'Work & Focus' : isLv ? 'Darbs un fokuss' : 'Arbeit & Fokus'}</span>
        </button>
        <button
          type="button"
          onClick={() => handleFilterClick('abstinence')}
          className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer inline-flex items-center gap-1 ${
            filterType === 'abstinence'
              ? 'bg-[#4A6B82] text-white shadow-xs'
              : 'bg-[#EDE8DE]/70 text-[#556358] hover:bg-[#DDD6C8]'
          }`}
        >
          <ShieldCheck className="w-3 h-3" />
          <span>{isEn ? 'Clarity' : isLv ? 'Skaidrība' : 'Klarheit'}</span>
        </button>
      </div>

      {/* Habit-List */}
      {relevantHabits.length === 0 ? (
        <div className="text-center py-4 bg-[#FAF7F2] rounded-xl border border-dashed border-[#DDD6C8] text-xs text-[#556358] space-y-2">
          <p>{isEn ? 'No entries for this filter.' : isLv ? 'Šim filtram nav ierakstu.' : 'Keine Einträge für diesen Filter vorhanden.'}</p>
          <button
            type="button"
            onClick={onOpenHabitsTab}
            className="text-[#2E4736] font-semibold hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {isEn ? 'Create new ritual or routine' : isLv ? 'Izveidot jaunu rituālu vai rutīnu' : 'Neues Ritual oder Routine anlegen'}
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {relevantHabits.map((habit) => {
            const isCompleted = habit.completedDates.includes(date);
            const linkedGoal = goals.find((g) => g.id === habit.goalId);
            const isAbstinence = habit.routineType === 'abstinence';
            const isBusiness = habit.routineType === 'business';

            return (
              <div
                key={habit.id}
                onClick={() => handleToggle(habit, isCompleted)}
                className={`flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer relative overflow-hidden interactive-spring active:scale-[0.985] ${
                  isCompleted
                    ? 'bg-[#F2F6F3] border-[#A8C4B0] text-[#1C261F]'
                    : 'bg-white border-[#DDD6C8] hover:border-[#2E4736]/40 hover:shadow-xs'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all flex-shrink-0 ${
                      isCompleted
                        ? 'bg-[#2E4736] border-[#2E4736] text-white shadow-xs'
                        : 'border-[#DDD6C8] bg-white group-hover:border-[#2E4736]'
                    }`}
                  >
                    {isCompleted && <Check className="w-3.5 h-3.5 stroke-[3] animate-fade-in" />}
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`text-xs font-medium tracking-tight ${
                          isCompleted ? 'line-through text-[#7C8B80]' : 'text-[#1C261F]'
                        }`}
                      >
                        {habit.title}
                      </span>
                      {isAbstinence && (
                        <span className="text-[10px] font-semibold text-[#2E4736] bg-[#EDE8DE] px-1.5 py-0.2 rounded border border-[#DDD6C8]/40">
                          {isEn ? 'Clarity' : isLv ? 'Skaidrība' : 'Klarheit'}
                        </span>
                      )}
                      {isBusiness && (
                        <span className="text-[10px] font-semibold text-[#8E644D] bg-[#EDE8DE] px-1.5 py-0.2 rounded border border-[#DDD6C8]/40">
                          Business
                        </span>
                      )}

                      {/* Floating Reward Feedback */}
                      {recentReward?.habitId === habit.id && (
                        <span className="animate-fade-in inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#2E4736] text-white shadow-xs">
                          <Sparkles className="w-3 h-3 text-amber-300" />
                          <span>{recentReward.text}</span>
                        </span>
                      )}
                    </div>

                    {/* Linked Value and Skill Tags */}
                    {((habit.linkedValueIds && habit.linkedValueIds.length > 0) || habit.linkedSkillId) && (
                      <div className="flex items-center gap-1 flex-wrap mt-1">
                        {habit.linkedValueIds?.map((val) => (
                          <span
                            key={val}
                            className="text-[9px] font-medium text-emerald-800 bg-emerald-50/90 border border-emerald-200 px-1.5 py-0.2 rounded inline-flex items-center gap-0.5"
                            title={isEn ? `Rooted in value: ${val}` : `Verwurzelt im Wert: ${val}`}
                          >
                            <span></span>
                            <span>{val}</span>
                          </span>
                        ))}
                        {habit.linkedSkillId && (() => {
                          const matchedSkill = skills?.find((s) => s.id === habit.linkedSkillId);
                          return (
                            <span
                              className="text-[9px] font-medium text-amber-800 bg-amber-50/90 border border-amber-200 px-1.5 py-0.2 rounded inline-flex items-center gap-0.5"
                              title={isEn ? `Nourishes skill: ${matchedSkill?.title || habit.linkedSkillId}` : `Stärkt Skill: ${matchedSkill?.title || habit.linkedSkillId}`}
                            >
                              <span></span>
                              <span>{matchedSkill?.title || habit.linkedSkillId}</span>
                            </span>
                          );
                        })()}
                      </div>
                    )}

                    {habit.description && (
                      <span className="text-[11px] text-[#556358] block leading-tight mt-0.5">
                        {habit.description}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {habit.category && !isAbstinence && (
                    <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-md bg-[#EDE8DE] text-[#2E4736]">
                      {categoryLabels[habit.category] || habit.category}
                    </span>
                  )}
                  {linkedGoal && (
                    <span className="hidden sm:inline-block text-[10px] px-2 py-0.5 rounded-md bg-stone-100 text-stone-600 max-w-[100px] truncate">
                      {linkedGoal.title}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer / Link to all rituals */}
      <div className="pt-1 flex items-center justify-between text-xs">
        <span className="text-[11px] text-[#7C8B80]">
          {isEn ? 'Consistency beats perfection. No loss on pauses.' : isLv ? 'Pastāvība pārspēj pilnību. Nav zaudējuma pauzēs.' : 'Beständigkeit schlägt Perfektion. Kein Verlust bei Pausen.'}
        </span>
        <button
          type="button"
          onClick={onOpenHabitsTab}
          className="text-[#2E4736] font-semibold hover:underline inline-flex items-center gap-1 cursor-pointer"
        >
          {isEn ? 'Manage all rituals' : isLv ? 'Pārvaldīt visus rituālus' : 'Alle Rituale verwalten'}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
