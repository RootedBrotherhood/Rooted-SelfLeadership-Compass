import React, { useState } from 'react';
import { Habit, Goal, Language, IdentityProfile, SkillNode } from '../types';
import {
  Check,
  Plus,
  ArrowRight,
  Briefcase,
  ShieldCheck,
  Sparkles,
  Clock,
  MapPin,
  Link2,
  ListChecks,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  hapticTap,
  hapticSuccess,
  hapticLevelUp,
  hapticSelection,
} from '../utils/haptics';
import {
  isHabitDoneOnDate,
  isHabitMiniDoneOnDate,
  getCompletedStepsOnDate,
  orderHabitsByStack,
} from '../utils/habitSteps';
import { SHOW_GAME_STATS } from '../utils/habitGameXp';
import { getHabitConsistency } from '../utils/habitConsistency';

interface HabitChecklistCardProps {
  date: string;
  habits: Habit[];
  goals: Goal[];
  identity?: IdentityProfile;
  skills?: SkillNode[];
  language?: Language;
  onToggleHabit: (habitId: string, date: string) => void;
  onToggleHabitStep?: (habitId: string, date: string, stepId: string) => void;
  onToggleHabitMini?: (habitId: string, date: string) => void;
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
  onToggleHabitStep,
  onToggleHabitMini,
  onOpenHabitsTab,
}) => {
  const isEn = language === 'en';
  const isLv = language === 'lv';
  const [filterType, setFilterType] = useState<'all' | 'personal' | 'business' | 'abstinence'>('all');
  const [recentReward, setRecentReward] = useState<{ habitId: string; text: string } | null>(null);
  const [expandedStepsByHabit, setExpandedStepsByHabit] = useState<Record<string, boolean>>({});

  const dayOfWeek = new Date(date).getDay(); // 0 = So, 6 = Sa
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  const filteredRelevantHabits = habits.filter((h) => {
    if (h.frequency === 'weekdays' && isWeekend) return false;
    if (h.frequency === 'weekends' && !isWeekend) return false;
    if (filterType !== 'all') {
      const type = h.routineType || 'personal';
      if (type !== filterType) return false;
    }
    return true;
  });

  const relevantHabits = orderHabitsByStack(filteredRelevantHabits);
  const habitsById = new Map<string, Habit>(habits.map((h) => [h.id, h]));

  const allRelevantForDate = habits.filter((h) => {
    if (h.frequency === 'weekdays' && isWeekend) return false;
    if (h.frequency === 'weekends' && !isWeekend) return false;
    return true;
  });

  const completedCount = allRelevantForDate.filter((h) => isHabitDoneOnDate(h, date)).length;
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

  const triggerRewardFeedback = (habit: Habit) => {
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
      rewardText = SHOW_GAME_STATS
        ? `+10 XP · ${matchedSkill?.title || (isEn ? 'Skill' : 'Fähigkeit')}`
        : (isEn ? 'Completed' : isLv ? 'Pabeigts' : 'Erledigt');
    }
    setRecentReward({ habitId: habit.id, text: rewardText });
    setTimeout(() => {
      setRecentReward((prev) => (prev?.habitId === habit.id ? null : prev));
    }, 2400);
  };

  const handleToggle = (habit: Habit, currentlyCompleted: boolean) => {
    if (!currentlyCompleted) {
      triggerRewardFeedback(habit);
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
            const isCompleted = isHabitDoneOnDate(habit, date);
            const isMiniDone = isHabitMiniDoneOnDate(habit, date);
            const linkedGoal = goals.find((g) => g.id === habit.goalId);
            const isAbstinence = habit.routineType === 'abstinence';
            const isBusiness = habit.routineType === 'business';

            const consistency = getHabitConsistency(habit, date);
            const anchorHabit = habit.anchorHabitId
              ? habitsById.get(habit.anchorHabitId)
              : undefined;
            const anchorLabel = anchorHabit
              ? habit.anchorMoment?.trim()
                ? `${anchorHabit.title} (${habit.anchorMoment.trim()})`
                : anchorHabit.title
              : habit.anchorMoment?.trim() || '';

            const sortedSteps = (habit.steps || [])
              .slice()
              .sort((a, b) => a.order - b.order);
            const completedStepIds = getCompletedStepsOnDate(habit, date);
            const isStepsExpanded = Boolean(expandedStepsByHabit[habit.id]);

            return (
              <div
                key={habit.id}
                className={`p-3.5 rounded-xl border transition-all relative overflow-hidden space-y-2 ${
                  isCompleted
                    ? 'bg-[#F2F6F3] border-[#A8C4B0] text-[#1C261F]'
                    : 'bg-white border-[#DDD6C8] hover:border-[#2E4736]/40 hover:shadow-xs'
                }`}
              >
                <div
                  onClick={() => handleToggle(habit, isCompleted)}
                  className="flex items-start justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div
                      className={`w-5 h-5 mt-0.5 rounded-lg border flex items-center justify-center transition-all flex-shrink-0 ${
                        isCompleted
                          ? 'bg-[#2E4736] border-[#2E4736] text-white shadow-xs'
                          : 'border-[#DDD6C8] bg-white group-hover:border-[#2E4736]'
                      }`}
                    >
                      {isCompleted && <Check className="w-3.5 h-3.5 stroke-[3] animate-fade-in" />}
                    </div>

                    <div className="min-w-0 flex-1">
                      {/* #10 Stack Cue & #11 Time/Place */}
                      {(anchorLabel || habit.plannedTime || habit.plannedPlace) && (
                        <div className="flex items-center gap-1.5 flex-wrap mb-1">
                          {anchorLabel && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#2E4736] bg-[#FAF7F2] border border-[#DDD6C8]/80 px-1.5 py-0.2 rounded">
                              <Link2 className="w-2.5 h-2.5 shrink-0" />
                              <span className="truncate max-w-[180px]">
                                {isEn
                                  ? `After ${anchorLabel}`
                                  : isLv
                                  ? `Pēc ${anchorLabel}`
                                  : `Nach ${anchorLabel}`}
                              </span>
                            </span>
                          )}
                          {(habit.plannedTime || habit.plannedPlace) && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#556358] bg-[#FAF7F2] border border-[#DDD6C8]/80 px-1.5 py-0.2 rounded">
                              {habit.plannedTime ? (
                                <Clock className="w-2.5 h-2.5 shrink-0" />
                              ) : (
                                <MapPin className="w-2.5 h-2.5 shrink-0" />
                              )}
                              <span>
                                {[habit.plannedTime, habit.plannedPlace].filter(Boolean).join(' · ')}
                              </span>
                            </span>
                          )}
                        </div>
                      )}

                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={`text-xs font-medium tracking-tight ${
                            isCompleted ? 'line-through text-[#7C8B80]' : 'text-[#1C261F]'
                          }`}
                        >
                          {habit.title}
                        </span>
                        {isMiniDone && (
                          <span className="text-[10px] font-semibold text-[#8E644D] bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200/80">
                            Mini
                          </span>
                        )}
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

                      {/* #13 Never Miss Twice: One-line gentle return invitation */}
                      {!isAbstinence && consistency.missedLastDueDay && !isCompleted && (
                        <span className="text-[10px] font-medium text-[#2E4736] block mt-1">
                          {isEn
                            ? 'Paused 1 day recently – gently continue today'
                            : isLv
                            ? 'Nesen 1 dienu pauzēts – šodien maigi turpiniet'
                            : 'Zuletzt 1 Tag pausiert – heute sanft fortsetzen'}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    {sortedSteps.length > 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          hapticTap();
                          setExpandedStepsByHabit((prev) => ({
                            ...prev,
                            [habit.id]: !prev[habit.id],
                          }));
                        }}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#FAF7F2] text-[#2E4736] border border-[#DDD6C8] hover:bg-[#EDE8DE] cursor-pointer font-tabular"
                      >
                        <ListChecks className="w-3 h-3" />
                        <span>
                          {isMiniDone && completedStepIds.length < sortedSteps.length
                            ? 'Mini'
                            : `${completedStepIds.length}/${sortedSteps.length}`}
                        </span>
                        {isStepsExpanded ? (
                          <ChevronUp className="w-3 h-3" />
                        ) : (
                          <ChevronDown className="w-3 h-3" />
                        )}
                      </button>
                    )}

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

                {/* #9 Expanded Steps Checklist */}
                {sortedSteps.length > 0 && isStepsExpanded && (
                  <div className="pt-2 border-t border-[#DDD6C8]/50 space-y-1 pl-6">
                    {sortedSteps.map((step) => {
                      const stepDone = completedStepIds.includes(step.id);
                      return (
                        <button
                          key={step.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onToggleHabitStep) {
                              const willCompleteAll =
                                !stepDone &&
                                completedStepIds.length + 1 === sortedSteps.length &&
                                !isCompleted;
                              if (willCompleteAll) {
                                triggerRewardFeedback(habit);
                              } else {
                                hapticTap();
                              }
                              onToggleHabitStep(habit.id, date, step.id);
                            }
                          }}
                          className="w-full flex items-center gap-2 py-1 px-1.5 rounded-lg hover:bg-[#FAF7F2] text-left text-xs transition-colors cursor-pointer"
                        >
                          <div
                            className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                              stepDone
                                ? 'bg-[#2E4736] border-[#2E4736] text-white'
                                : 'border-[#DDD6C8] bg-white'
                            }`}
                          >
                            {stepDone && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                          <span
                            className={
                              stepDone ? 'line-through text-[#7C8B80]' : 'text-[#1C261F]'
                            }
                          >
                            {step.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* #12 2-Minute Mini-Version Button */}
                {!isAbstinence && habit.smallVersion && onToggleHabitMini && (
                  <div className="pt-1.5 border-t border-[#DDD6C8]/40 flex items-center justify-between text-[11px] pl-8">
                    <span className="text-[#556358]">
                      {isEn ? '2-min mini:' : isLv ? '2 min mini:' : '2-Min-Mini:'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isMiniDone && !isCompleted) {
                          triggerRewardFeedback(habit);
                        } else {
                          hapticTap();
                        }
                        onToggleHabitMini(habit.id, date);
                      }}
                      className={`px-2 py-0.5 rounded-lg font-medium transition-colors cursor-pointer inline-flex items-center gap-1 ${
                        isMiniDone
                          ? 'bg-amber-50 text-[#8E644D] border border-amber-200 font-semibold'
                          : 'bg-[#FAF7F2] text-[#556358] border border-[#DDD6C8] hover:bg-[#EDE8DE]'
                      }`}
                    >
                      {isMiniDone && <Check className="w-3 h-3 text-[#8E644D]" />}
                      <span>{habit.smallVersion}</span>
                    </button>
                  </div>
                )}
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
