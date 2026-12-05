import React, { useState, useEffect, useRef } from 'react';
import { Habit, IdentityProfile, Language, RootedState, ShadowObservation, ShadowPattern, SkillNode, TreeZone } from '../types';
import { RootedSheet } from './RootedSheet';
import { TreeMetaphor } from './TreeMetaphor';
import { ShadowPatternTracker } from './ShadowPatternTracker';
import { calculateSkillTree, calculateValueVitality, getSkillLevelLabel } from '../utils/skillTree';
import { getLocalDateString } from '../utils/date';
import { getT } from '../utils/i18n';
import { CompassLevel } from '../utils/compassNavigation';
import { getSkillsForValue, getUnassignedSkills, toggleSkillValue } from '../utils/valueSkills';
import {
  Shield,
  Sparkles,
  Flame,
  ArrowRight,
  Eye,
  Check,
  Compass,
  Plus,
  Repeat,
  Sun,
  Moon,
  BookOpen,
  HeartHandshake,
  Video,
  Heart,
  Sprout,
  X,
  Edit2,
  RotateCcw,
  Camera,
  User,
  Zap,
} from 'lucide-react';

const HIGHER_SELF_AVATAR_KEY = 'rooted_higher_self_avatar';

interface EnrichedSkillNode extends SkillNode {
  matchedHabits: Habit[];
  totalHabitCompletions: number;
  goalBoostCount: number;
}

const SKILL_KEYWORD_MAP: Record<string, string[]> = {
  'skill-values': ['wert', 'value', 'integrit', 'wahrheit', 'truth', 'kompass', 'compass'],
  'skill-grounding': ['atem', 'breath', 'medit', 'ruh', 'still', 'erdung', 'ground', 'natur', 'nature', 'spazier', 'walk', 'achtsam', 'mindful'],
  'skill-return': ['rückkehr', 'return', 'neustart', 'reset', 'vergeb', 'klarheit', 'clean', 'abstinen'],
  'skill-morning': ['morgen', 'morning', 'aufsteh', 'wake', 'sonne', 'sun', 'früh', 'early'],
  'skill-evening': ['abend', 'evening', 'schlaf', 'sleep', 'dankbar', 'gratitude', 'reflexion', 'review', 'journal', 'nacht', 'night'],
  'skill-focus-action': ['fokus', 'focus', 'deep', 'arbeit', 'work', 'priorit', 'grenz', 'boundar', 'lern', 'learn'],
  'skill-book': ['buch', 'book', 'schreib', 'writ', 'les', 'read', 'stud', 'philosoph', 'gedank', 'thought'],
  'skill-brotherhood': ['freund', 'friend', 'famili', 'family', 'gespräch', 'talk', 'gemeinschaft', 'community', 'menschen', 'people', 'verbind', 'connect', 'kreis', 'circle', 'bruder', 'brother'],
  'skill-youtube': ['video', 'youtube', 'stimm', 'voice', 'ausdruck', 'express', 'teil', 'share', 'post', 'podcast', 'kreativ', 'creativ', 'sprech', 'speak'],
  'skill-selfcare': ['sport', 'gym', 'lauf', 'run', 'yoga', 'dehn', 'stretch', 'wasser', 'water', 'gesund', 'health', 'körper', 'body', 'ernähr', 'nutrition', 'selbstfürsorge', 'selfcare', 'pause', 'rest'],
};

function matchesSkillDomain(habit: Habit, skill: SkillNode): boolean {
  if (habit.linkedSkillId === skill.id || habit.linkedSkillIds?.includes(skill.id)) return true;

  const text = `${habit.title} ${habit.description || ''}`.toLowerCase();
  const keywords = SKILL_KEYWORD_MAP[skill.id];
  if (keywords && keywords.some((kw) => text.includes(kw))) return true;

  switch (skill.id) {
    case 'skill-values':
      return Boolean(habit.linkedValueIds && habit.linkedValueIds.length > 0) || habit.routineType === 'clarity';
    case 'skill-grounding':
      return habit.category === 'grounding' || habit.routineType === 'grounding';
    case 'skill-return':
      return habit.routineType === 'abstinence' || Boolean(habit.abstinenceStartDate);
    case 'skill-morning':
      return habit.category === 'grounding';
    case 'skill-consistency':
      return (habit.completedDates?.length || 0) > 0;
    case 'skill-focus-action':
      return habit.category === 'focus' || habit.routineType === 'business' || habit.routineType === 'work';
    case 'skill-book':
      return habit.category === 'mind';
    case 'skill-brotherhood':
      return habit.routineType === 'connection';
    case 'skill-selfcare':
      return habit.category === 'body' || habit.routineType === 'wellbeing' || habit.routineType === 'personal';
    default: {
      // Custom skills: match by significant words in skill title or category
      const skillWords = `${skill.title} ${skill.category}`
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 3);
      return skillWords.some((w) => text.includes(w));
    }
  }
}

function enrichSkillWithAutomatedProgress(skill: SkillNode, state: RootedState): EnrichedSkillNode {
  const habits = state.habits || [];
  const goals = state.goals || [];
  const items = state.items || [];

  const matchedHabits = habits.filter((h) => matchesSkillDomain(h, skill));
  const totalHabitCompletions = matchedHabits.reduce((sum, h) => sum + (h.completedDates?.length || 0), 0);

  // Only add XP for auto-mapped habits not already counted via explicit linkedSkillId / linkedSkillIds
  const autoMappedCompletions = matchedHabits
    .filter((h) => h.linkedSkillId !== skill.id && !h.linkedSkillIds?.includes(skill.id))
    .reduce((sum, h) => sum + (h.completedDates?.length || 0), 0);

  // Completed timeline tasks linked to goals boost action/crown skills or matching custom skills
  const completedGoalItems = items.filter((item) => item.isCompleted && item.goalId);
  let goalBoostCount = 0;
  if (skill.id === 'skill-focus-action' || skill.id === 'skill-consistency') {
    goalBoostCount = completedGoalItems.length;
  } else {
    const skillWords = `${skill.title} ${skill.category}`
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 3);
    const matchingGoalIds = new Set(
      goals
        .filter((g) => skillWords.some((w) => `${g.title} ${g.whyItMatters}`.toLowerCase().includes(w)))
        .map((g) => g.id)
    );
    goalBoostCount = completedGoalItems.filter((item) => item.goalId && matchingGoalIds.has(item.goalId)).length;
  }

  const baseXp = (skill.level - 1) * 100 + skill.progress;
  const autoXp = autoMappedCompletions * 12 + goalBoostCount * 15;
  const totalXp = baseXp + autoXp;
  const level = Math.min(5, Math.max(1, Math.floor(totalXp / 100) + 1));
  const progress = level >= 5 ? 100 : totalXp % 100;

  return {
    ...skill,
    level,
    progress,
    matchedHabits,
    totalHabitCompletions,
    goalBoostCount,
  };
}

interface TreeIdentityViewProps {
  state: RootedState;
  activeDaysCount: number;
  activeDays: string[];
  identity: IdentityProfile;
  language?: Language;
  initialSubTab?: 'identity' | 'goals' | 'tree';
  goalsVisionNode?: React.ReactNode;
  habitsNode?: React.ReactNode;
  activeCompassLevel: CompassLevel | null;
  onOpenCompassLevel: (level: CompassLevel) => void;
  onCloseCompassLevel: () => void;
  onSaveIdentity: (identity: IdentityProfile) => void;
  onSaveCustomSkill?: (skill: SkillNode) => void;
  onDeleteCustomSkill?: (skillId: string) => void;
  onOpenBook?: (chapterId?: string) => void;
  onSaveShadowPattern?: (pattern: ShadowPattern) => void;
  onDeleteShadowPattern?: (patternId: string) => void;
  onSaveShadowObservation?: (observation: ShadowObservation) => void;
  onDeleteShadowObservation?: (observationId: string) => void;
  onTransferPatternStepToToday?: (stepText: string, observationId: string) => boolean;
}

export const TreeIdentityView: React.FC<TreeIdentityViewProps> = ({
  state,
  activeDaysCount,
  activeDays: _activeDays,
  identity,
  language = 'en',
  initialSubTab = 'identity',
  goalsVisionNode,
  habitsNode,
  activeCompassLevel,
  onOpenCompassLevel,
  onCloseCompassLevel,
  onSaveIdentity,
  onSaveCustomSkill,
  onDeleteCustomSkill,
  onOpenBook,
  onSaveShadowPattern,
  onDeleteShadowPattern,
  onSaveShadowObservation,
  onDeleteShadowObservation,
  onTransferPatternStepToToday,
}) => {
  const t = getT(language);
  const isDe = language === 'de';
  const isLv = language === 'lv';

  const [activeTab, setActiveTab] = useState<
    'identity' | 'habits' | 'goals' | 'patterns' | 'tree'
  >(initialSubTab);
  const [selectedSkill, setSelectedSkill] = useState<EnrichedSkillNode | null>(null);
  const closeLevelButtonRef = useRef<HTMLButtonElement | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const levelDialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!activeCompassLevel) return;
    if (activeCompassLevel === 'roots') {
      setActiveTab('identity');
    } else if (activeCompassLevel === 'trunk') {
      setActiveTab('habits');
    } else if (activeCompassLevel === 'branches' || activeCompassLevel === 'crown') {
      setActiveTab('goals');
    } else if (activeCompassLevel === 'soil') {
      setActiveTab('patterns');
    } else {
      setActiveTab('tree');
    }
  }, [activeCompassLevel]);

  useEffect(() => {
    if (!activeCompassLevel) {
      returnFocusRef.current?.focus();
      return;
    }

    closeLevelButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseCompassLevel();
        return;
      }
      if (event.key === 'Tab') {
        const focusableElements = Array.from(
          levelDialogRef.current?.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
          ) || []
        ).filter((element) => element.getClientRects().length > 0);
        if (focusableElements.length === 0) {
          event.preventDefault();
          return;
        }
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];
        if (event.shiftKey && document.activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        } else if (!event.shiftKey && document.activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [activeCompassLevel, onCloseCompassLevel]);

  const openCompassLevel = (level: CompassLevel) => {
    returnFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    onOpenCompassLevel(level);
  };

  const handleTreeZoneSelect = (zone: CompassLevel | 'all') => {
    if (zone !== 'all') openCompassLevel(zone);
  };

  // Identity Form State
  const [profile, setProfile] = useState<IdentityProfile>(identity);
  const [justSaved, setJustSaved] = useState(false);
  const [newValInput, setNewValInput] = useState('');
  const [newNeedInput, setNewNeedInput] = useState('');

  // Higher-Self Avatar State (localStorage persisted, max 400x400 JPEG)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(() => {
    try {
      return localStorage.getItem(HIGHER_SELF_AVATAR_KEY);
    } catch {
      return null;
    }
  });
  const [isAvatarUploading, setIsAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  // Add / Edit Skill Modal State
  const [isAddSkillOpen, setIsAddSkillOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<SkillNode | null>(null);
  const [newSkillTitle, setNewSkillTitle] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState('');
  const [newSkillDesc, setNewSkillDesc] = useState('');
  const [newSkillZone, setNewSkillZone] = useState<TreeZone>('crown');
  const [newSkillPrompt, setNewSkillPrompt] = useState('');
  const [newSkillScope, setNewSkillScope] = useState<'reset' | 'expansion' | 'personal'>('expansion');
  const [newSkillValueIds, setNewSkillValueIds] = useState<string[]>([]);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setAvatarError(
        isDe
          ? 'Bitte wähle eine gültige Bilddatei (JPG, PNG, WebP).'
          : isLv
          ? 'Lūdzu, izvēlieties derīgu attēla failu.'
          : 'Please select a valid image file (JPG, PNG, WebP).'
      );
      return;
    }

    setAvatarError(null);
    setIsAvatarUploading(true);

    const reader = new FileReader();
    reader.onerror = () => {
      setIsAvatarUploading(false);
      setAvatarError(isDe ? 'Bild konnte nicht gelesen werden.' : 'Failed to read image.');
    };
    reader.onload = (ev) => {
      const img = new Image();
      img.onerror = () => {
        setIsAvatarUploading(false);
        setAvatarError(isDe ? 'Bild konnte nicht geladen werden.' : 'Failed to load image.');
      };
      img.onload = () => {
        try {
          const MAX_DIM = 400;
          let { width, height } = img;
          if (width > height) {
            if (width > MAX_DIM) {
              height = Math.round((height * MAX_DIM) / width);
              width = MAX_DIM;
            }
          } else if (height > MAX_DIM) {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Canvas unavailable');
          ctx.drawImage(img, 0, 0, width, height);

          const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
          localStorage.setItem(HIGHER_SELF_AVATAR_KEY, dataUrl);
          setAvatarUrl(dataUrl);
        } catch {
          setAvatarError(
            isDe
              ? 'Bild konnte nicht gespeichert werden (Speicherlimit).'
              : 'Could not save image (storage limit).'
          );
        } finally {
          setIsAvatarUploading(false);
        }
      };
      img.src = ev.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    try {
      localStorage.removeItem(HIGHER_SELF_AVATAR_KEY);
    } catch {
      // ignore storage errors
    }
    setAvatarUrl(null);
    setAvatarError(null);
  };

  // De-personalize default skills into universal, neutral archetypes
  const sanitizeSkill = (s: SkillNode): SkillNode => {
    if (s.custom) return s;

    if (s.id === 'skill-brotherhood') {
      return {
        ...s,
        title: isDe ? 'Wahrhaftige Gemeinschaft & Verbindung' : isLv ? 'Patiesa kopiena un saikne' : 'Conscious Community & Connection',
        category: isDe ? 'Gemeinschaft & Dienst' : isLv ? 'Kopiena un kalpošana' : 'Community & Service',
        description: isDe
          ? 'Gleichgesinnte Menschen auf Augenhöhe begleiten, ehrliche Räume halten und Verbundenheit ohne Masken leben.'
          : isLv
          ? 'Uzturēt patiesas attiecības un atvērtu kopienas telpu bez maskām.'
          : 'Accompany like-minded peers, hold authentic spaces, and cultivate deep connection without masks.',
        reflectionPrompt: isDe
          ? 'Mit welchem Menschen kann ich heute ein ehrliches, wahrhaftiges Wort austauschen?'
          : isLv
          ? 'Ar kuru cilvēku šodien varu dalīties patiesā sarunā?'
          : 'With which person can I share a genuine, honest conversation today?',
      };
    }
    if (s.id === 'skill-book') {
      return {
        ...s,
        title: isDe ? 'Schöpferkraft & Werk' : isLv ? 'Radošums un darbs' : 'Creative Craft & Work',
        category: isDe ? 'Geist & Philosophie' : isLv ? 'Gars un filozofija' : 'Mind & Philosophy',
        description: isDe
          ? 'Deine Erkenntnisse formulieren, Wissen bündeln und deine Gedanken in ein geordnetes, greifbares Werk fließen lassen.'
          : isLv
          ? 'Formulēt atziņas un dot tās pasaulei kā pabeigtu darbu.'
          : 'Formulate your insights, distill knowledge, and channel your energy into a tangible, meaningful creation.',
        reflectionPrompt: isDe
          ? 'Welche ehrliche Erkenntnis oder schöpferische Arbeit darf heute einen Schritt wachsen?'
          : isLv
          ? 'Kāda atziņa vai darbs šodien vēlas spert soli uz priekšu?'
          : 'What honest insight or creative craft wants to take a step forward today?',
      };
    }
    if (s.id === 'skill-youtube') {
      return {
        ...s,
        title: isDe ? 'Authentische Stimme & Ausdruck' : isLv ? 'Autentiska balss' : 'Authentic Voice & Expression',
        category: isDe ? 'Ausdruck & Mut' : isLv ? 'Izpausme un drosme' : 'Expression & Courage',
        description: isDe
          ? 'Wahrhaftig deine Gedanken und Werte teilen – ohne Perfektionismus, im Dienst an anderen.'
          : isLv
          ? 'Dalīties ar savām domām un vērtībām bez perfekcionisma.'
          : 'Share your thoughts and values authentically — without perfectionism, in service to others.',
        reflectionPrompt: isDe
          ? 'Habe ich heute den Mut, mich unvollkommen, aber echt mitzuteilen?'
          : isLv
          ? 'Vai man šodien ir drosme paust sevi patiesi?'
          : 'Do I have the courage today to speak honestly and openly?',
      };
    }
    return s;
  };

  // Dynamischer Skill-Tree mit neutralisierten Basisskills, automatischer Routine-XP & Customizing
  const rawSkills = calculateSkillTree(state);
  const allSkills: EnrichedSkillNode[] = rawSkills
    .map(sanitizeSkill)
    .map((skill) => enrichSkillWithAutomatedProgress(skill, state));
  // Dynamische Vitalitäts- und Verwurzelungsberechnung für Kernwerte
  const valueVitalities = calculateValueVitality(state);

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

  const handleSaveIdentitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveIdentity(profile);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2500);
  };

  const handleOpenAddSkill = () => {
    setEditingSkill(null);
    setNewSkillTitle('');
    setNewSkillCategory('');
    setNewSkillDesc('');
    setNewSkillZone('crown');
    setNewSkillPrompt('');
    setNewSkillScope('personal');
    setNewSkillValueIds([]);
    setIsAddSkillOpen(true);
  };

  const handleOpenEditSkill = (skill: SkillNode) => {
    setEditingSkill(skill);
    setNewSkillTitle(skill.title);
    setNewSkillCategory(skill.category);
    setNewSkillDesc(skill.description);
    setNewSkillZone(skill.zone);
    setNewSkillPrompt(skill.reflectionPrompt || '');
    setNewSkillScope(skill.scope || (skill.custom ? 'personal' : 'expansion'));
    setNewSkillValueIds(skill.valueIds?.slice(0, 2) || []);
    setIsAddSkillOpen(true);
  };

  const handleSaveSkillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillTitle.trim() || !onSaveCustomSkill) return;

    if (editingSkill) {
      const updated: SkillNode = {
        ...editingSkill,
        title: newSkillTitle.trim(),
        category: newSkillCategory.trim() || (newSkillZone === 'roots' ? 'Wurzel-Kompetenz' : newSkillZone === 'trunk' ? 'Rhythmus-Skill' : 'Schöpfer-Kraft'),
        description: newSkillDesc.trim(),
        zone: newSkillZone,
        reflectionPrompt: newSkillPrompt.trim() || 'Welchen kleinen Schritt mache ich heute in diesem Bereich?',
        scope: newSkillScope,
        valueIds: newSkillValueIds,
        custom: true,
      };
      onSaveCustomSkill(updated);
      if (selectedSkill?.id === editingSkill.id) {
        setSelectedSkill(enrichSkillWithAutomatedProgress(updated, state));
      }
    } else {
      const newSkill: SkillNode = {
        id: `custom-skill-${Date.now()}`,
        zone: newSkillZone,
        title: newSkillTitle.trim(),
        category: newSkillCategory.trim() || (newSkillZone === 'roots' ? 'Wurzel-Kompetenz' : newSkillZone === 'trunk' ? 'Rhythmus-Skill' : 'Schöpfer-Kraft'),
        description: newSkillDesc.trim(),
        level: 1,
        progress: 25,
        unlocked: true,
        iconName: 'Sparkles',
        reflectionPrompt: newSkillPrompt.trim() || 'Welchen kleinen Schritt mache ich heute in diesem Bereich?',
        scope: newSkillScope,
        valueIds: newSkillValueIds,
        custom: true,
      };
      onSaveCustomSkill(newSkill);
    }

    setIsAddSkillOpen(false);
    setEditingSkill(null);
    setNewSkillTitle('');
    setNewSkillCategory('');
    setNewSkillDesc('');
    setNewSkillPrompt('');
  };

  const renderSkillIcon = (iconName?: string) => {
    switch (iconName) {
      case 'Shield':
        return <Shield className="w-4 h-4 text-amber-700" />;
      case 'Sprout':
        return <Sprout className="w-4 h-4 text-emerald-700" />;
      case 'Compass':
        return <Compass className="w-4 h-4 text-teal-700" />;
      case 'Sun':
        return <Sun className="w-4 h-4 text-amber-600" />;
      case 'Repeat':
        return <Repeat className="w-4 h-4 text-emerald-800" />;
      case 'Moon':
        return <Moon className="w-4 h-4 text-indigo-700" />;
      case 'BookOpen':
        return <BookOpen className="w-4 h-4 text-blue-700" />;
      case 'HeartHandshake':
        return <HeartHandshake className="w-4 h-4 text-rose-700" />;
      case 'Video':
        return <Video className="w-4 h-4 text-red-700" />;
      case 'Heart':
        return <Heart className="w-4 h-4 text-pink-700" />;
      default:
        return <Sparkles className="w-4 h-4 text-[#2E4736]" />;
    }
  };

  const renderValueSkill = (skill: EnrichedSkillNode) => (
    <div
      key={skill.id}
      className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-2"
    >
      <button
        type="button"
        onClick={() => setSelectedSkill(skill)}
        className="flex min-w-0 flex-1 items-center gap-2 text-left"
      >
        {renderSkillIcon(skill.iconName)}
        <span className="truncate text-xs font-semibold text-[var(--text-main)]">
          {skill.title}
        </span>
        <span className="shrink-0 text-[10px] text-[var(--text-muted)]">
          {isDe ? `Stufe ${skill.level}` : isLv ? `${skill.level}. līmenis` : `Level ${skill.level}`}
        </span>
      </button>
      {onSaveCustomSkill && (
        <button
          type="button"
          onClick={() => handleOpenEditSkill(skill)}
          aria-label={`${isDe ? 'Skill zuordnen' : isLv ? 'Piesaistīt prasmi' : 'Assign skill'}: ${skill.title}`}
          className="shrink-0 rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-app)] hover:text-[var(--text-main)]"
        >
          <Edit2 className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );

  const compassLevelTitle = activeCompassLevel
    ? {
        soil: isDe ? 'Boden · Muster' : isLv ? 'Augsne · modeļi' : 'Soil · Patterns',
        roots: isDe ? 'Wurzeln · Werte & Identität' : isLv ? 'Saknes · vērtības un identitāte' : 'Roots · Values & Identity',
        trunk: isDe ? 'Stamm · Routinen' : isLv ? 'Stumbrs · rutīnas' : 'Trunk · Routines',
        branches: isDe ? 'Äste · Ziele' : isLv ? 'Zari · mērķi' : 'Branches · Goals',
        fruits: isDe ? 'Früchte · Verlauf' : isLv ? 'Augļi · ceļš' : 'Fruits · Journey',
        crown: isDe ? 'Krone · Vision' : isLv ? 'Vainags · vīzija' : 'Crown · Vision',
      }[activeCompassLevel]
    : '';

  const shadowTrackerNode = onSaveShadowPattern &&
    onDeleteShadowPattern &&
    onSaveShadowObservation &&
    onDeleteShadowObservation ? (
    <ShadowPatternTracker
      patterns={state.shadowPatterns || []}
      observations={state.shadowObservations || []}
      language={language}
      isCloudConnected={Boolean(state.supabaseSettings?.connected)}
      existingTodayTaskTitles={(state.items || [])
        .filter((item) => item.date === getLocalDateString() && !item.isCompleted)
        .map((item) => item.title)}
      onSavePattern={onSaveShadowPattern}
      onDeletePattern={onDeleteShadowPattern}
      onSaveObservation={onSaveShadowObservation}
      onDeleteObservation={onDeleteShadowObservation}
      onTransferStepToToday={onTransferPatternStepToToday}
    />
  ) : null;

  return (
    <div
      ref={levelDialogRef}
      role={activeCompassLevel ? 'dialog' : undefined}
      aria-modal={activeCompassLevel ? 'true' : undefined}
      aria-labelledby={activeCompassLevel ? 'compass-level-title' : undefined}
      tabIndex={activeCompassLevel ? -1 : undefined}
      className={
        activeCompassLevel
          ? 'fixed inset-0 z-50 overflow-y-auto bg-[var(--bg-app)] p-0 sm:p-6'
          : 'space-y-6 animate-fade-in max-w-4xl mx-auto pb-12'
      }
    >
      <div
        className={
          activeCompassLevel
            ? 'min-h-full bg-[var(--bg-app)] sm:mx-auto sm:my-2 sm:h-[min(90vh,960px)] sm:max-w-[1080px] sm:overflow-y-auto sm:rounded-3xl sm:border sm:border-[var(--border-subtle)] sm:bg-[var(--bg-surface)] sm:p-6'
            : ''
        }
      >
        {activeCompassLevel && (
          <div className="px-4 pb-8 sm:px-0">
            <header className="sticky top-0 z-10 -mx-4 mb-5 flex items-center gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:pt-0">
              <button
                ref={closeLevelButtonRef}
                type="button"
                onClick={onCloseCompassLevel}
                aria-label={isDe ? 'Zurück zum Kompass' : isLv ? 'Atpakaļ uz kompasu' : 'Back to compass'}
                className="rooted-btn-secondary inline-flex min-h-11 min-w-11 items-center justify-center rounded-full"
              >
                <ArrowRight className="h-4 w-4 rotate-180" />
              </button>
              <h2 id="compass-level-title" className="text-lg font-serif font-semibold text-[var(--text-main)]">
                {compassLevelTitle}
              </h2>
            </header>

            {activeCompassLevel === 'soil' && shadowTrackerNode}
            {activeCompassLevel === 'trunk' && habitsNode}
            {activeCompassLevel === 'fruits' && (
              <div className="rooted-card mx-auto max-w-xl p-6 text-center">
                <p className="text-sm text-[var(--text-muted)]">
                  {isDe
                    ? 'Hier bekommt dein Weg Raum. Ein Verlauf folgt später.'
                    : isLv
                    ? 'Šeit būs vieta tavam ceļam. Pārskats sekos vēlāk.'
                    : 'This is a quiet space for your journey. A history view can come later.'}
                </p>
              </div>
            )}
          </div>
        )}

      {/* View Switcher: Kompass (Identität & Kernwerte) vs Skilltree */}
      {!activeCompassLevel && <nav aria-label={isDe ? 'Kompassbereiche' : isLv ? 'Kompasa sadaļas' : 'Compass sections'} className="flex gap-2 overflow-x-auto whitespace-nowrap p-1.5 bg-[#EDE8DE] rounded-2xl border border-[#DDD6C8]/60">
          <button
            type="button"
            onClick={() => setActiveTab('identity')}
            className={`shrink-0 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'identity'
                ? 'bg-white text-[#1C261F] shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Compass className="w-4 h-4 text-[#2E4736]" />
            <span>{isDe ? 'Identität' : isLv ? 'Identitāte' : 'Identity'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('habits')}
            className={`shrink-0 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'habits'
                ? 'bg-white text-[#1C261F] shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Repeat className="w-4 h-4 text-[#2E4736]" />
            <span>{isDe ? 'Routinen' : isLv ? 'Rutīnas' : 'Routines'}</span>
          </button>

          {goalsVisionNode && (
            <button
              type="button"
              onClick={() => setActiveTab('goals')}
              className={`shrink-0 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'goals'
                  ? 'bg-white text-[#1C261F] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Sparkles className="w-4 h-4 text-[#2E4736]" />
              <span>{isDe ? 'Ziele & Visionen' : isLv ? 'Mērķi un vīzijas' : 'Goals & Visions'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('patterns')}
            className={`shrink-0 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'patterns'
                ? 'bg-white text-[#1C261F] shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Eye className="w-4 h-4 text-[#2E4736]" />
            <span>{isDe ? 'Muster' : isLv ? 'Modeļi' : 'Patterns'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tree')}
            className={`shrink-0 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'tree'
                ? 'bg-white text-[#1C261F] shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Sprout className="w-4 h-4 text-[#2E4736]" />
            <span>{isDe ? 'Wurzel-Baum' : isLv ? 'Sakņu koks' : 'Rooted Tree'}</span>
          </button>
      </nav>}

      {activeTab === 'identity' && !activeCompassLevel && (
        <section className="rooted-card space-y-4 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-serif font-semibold text-[var(--text-main)]">
                {isDe ? 'Werte & Skills' : isLv ? 'Vērtības un prasmes' : 'Values & Skills'}
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                {profile.values.length} {isDe ? 'Werte' : isLv ? 'vērtības' : 'values'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => openCompassLevel('roots')}
              className="rooted-btn-secondary inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm"
            >
              <Edit2 className="h-4 w-4" />
              {isDe ? 'Identität' : isLv ? 'Identitāte' : 'Identity'}
            </button>
          </div>

          {profile.values.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {profile.values.map((value) => {
                const skillsForValue = getSkillsForValue(allSkills, value);
                return (
                  <div
                    key={value}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
                  >
                    <h3 className="text-sm font-semibold text-[var(--text-main)]">{value}</h3>
                    <div className="mt-2 space-y-1">
                      {skillsForValue.length > 0 ? (
                        skillsForValue.map(renderValueSkill)
                      ) : (
                        <p className="text-xs text-[var(--text-muted)]">
                          {isDe ? 'Noch keine Skills' : isLv ? 'Vēl nav prasmju' : 'No skills yet'}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-[var(--text-muted)]">
              {isDe ? 'Füge deinen ersten Wert hinzu.' : isLv ? 'Pievieno pirmo vērtību.' : 'Add your first value.'}
            </p>
          )}
        </section>
      )}

      {activeTab === 'habits' && !activeCompassLevel && habitsNode}

      {activeTab === 'goals' &&
        goalsVisionNode &&
        (!activeCompassLevel || activeCompassLevel === 'branches' || activeCompassLevel === 'crown') && (
          <div className="animate-fade-in">{goalsVisionNode}</div>
        )}

      {activeTab === 'patterns' && !activeCompassLevel && (
        <section className="rooted-card space-y-3 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-serif font-semibold text-[var(--text-main)]">
              {isDe ? 'Muster' : isLv ? 'Modeļi' : 'Patterns'}
            </h2>
            <button
              type="button"
              onClick={() => openCompassLevel('soil')}
              className="rooted-btn-secondary inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm"
            >
              <Eye className="h-4 w-4" />
              {isDe ? 'Beobachten' : isLv ? 'Novērot' : 'Observe'}
            </button>
          </div>
          {(state.shadowPatterns || []).length > 0 ? (
            <ul className="divide-y divide-[var(--border-subtle)]">
              {(state.shadowPatterns || []).map((pattern) => (
                <li key={pattern.id} className="py-2 text-sm text-[var(--text-main)]">
                  {pattern.title}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[var(--text-muted)]">
              {isDe ? 'Noch keine Muster notiert.' : isLv ? 'Vēl nav pievienotu modeļu.' : 'No patterns noted yet.'}
            </p>
          )}
        </section>
      )}

      {/* ================= TAB 1: SKILL TREE ================= */}
      {activeTab === 'tree' && !activeCompassLevel && (
        <div className="space-y-6">
          <TreeMetaphor
            activeDaysCount={activeDaysCount}
            selectedZone="all"
            onSelectZone={handleTreeZoneSelect}
            language={language}
          />
        </div>
      )}

      {/* ================= TAB 2: IDENTITÄT & WERTE (KOMPASS) ================= */}
      {activeTab === 'identity' && activeCompassLevel === 'roots' && (
        <div className="rooted-card p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DDD6C8] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#EAF0EB] flex items-center justify-center text-[#2E4736]">
                  <Compass className="w-4 h-4" />
                </div>
                <h2 className="text-lg font-serif font-bold text-[#1C261F]">
                  {isDe
                    ? 'Persönliche Werte & Glaubenssätze'
                    : isLv
                    ? 'Personīgās vērtības un pārliecības'
                    : 'Personal Values & Beliefs'}
                </h2>
              </div>
              <p className="text-xs text-stone-600 mt-1">
                {isDe
                  ? 'Verankere dein Selbstbild, deine Kernwerte und die Person, zu der du dich entfaltest (Identity Shift).'
                  : isLv
                  ? 'Nostiprini savu pašidentitāti, pamatvērtības un personību, par kuru tu veidojies (Identity Shift).'
                  : 'Anchor your self-image, core values, and the person you are growing into (Identity Shift).'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleSaveIdentitySubmit}
              className="px-4 py-2 bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer shadow-xs transition-all"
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

          <form onSubmit={handleSaveIdentitySubmit} className="space-y-6">
            {/* Higher-Self Avatar & Name */}
            <div className="p-4 sm:p-5 bg-[#FAF7F2] rounded-2xl border border-[#DDD6C8] flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="flex items-center gap-4">
                <div className="relative shrink-0">
                  <div className="w-20 h-20 rounded-full overflow-hidden bg-white border-2 border-[#BFD4C3] shadow-xs flex items-center justify-center">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt={profile.name || 'Higher Self'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-8 h-8 text-[#2E4736]/50" />
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={isAvatarUploading}
                    className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#2E4736] hover:bg-[#203626] text-white flex items-center justify-center shadow-sm cursor-pointer transition-colors"
                    title={isDe ? 'Höheres-Selbst-Bild wählen' : isLv ? 'Izvēlēties attēlu' : 'Choose Higher-Self photo'}
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#1C261F] block">
                    {isDe ? 'Höheres Selbst Avatar' : isLv ? 'Augstākā Es avatars' : 'Higher-Self Avatar'}
                  </span>
                  <p className="text-[11px] text-stone-500 max-w-xs">
                    {isDe
                      ? 'Ein ruhiges Bild deiner besten, geerdeten Version. Es bleibt nur auf diesem Gerät und wandert nicht mit auf den Server.'
                      : isLv
                      ? 'Mierīgs attēls tavai labākajai versijai. Tas paliek tikai šajā ierīcē un netiek sūtīts uz serveri.'
                      : 'A calm picture of your grounded, highest self. It stays on this device and is not sent to the server.'}
                  </p>
                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      disabled={isAvatarUploading}
                      className="text-[11px] font-semibold text-[#2E4736] hover:underline cursor-pointer"
                    >
                      {isAvatarUploading
                        ? (isDe ? 'Wird optimiert…' : isLv ? 'Apstrādā…' : 'Optimizing…')
                        : avatarUrl
                        ? (isDe ? 'Bild ändern' : isLv ? 'Mainīt attēlu' : 'Change photo')
                        : (isDe ? 'Bild hochladen' : isLv ? 'Augšupielādēt attēlu' : 'Upload photo')}
                    </button>
                    {avatarUrl && (
                      <>
                        <span className="text-stone-300">·</span>
                        <button
                          type="button"
                          onClick={handleRemoveAvatar}
                          className="text-[11px] font-medium text-stone-500 hover:text-red-600 cursor-pointer"
                        >
                          {isDe ? 'Entfernen' : isLv ? 'Noņemt' : 'Remove'}
                        </button>
                      </>
                    )}
                  </div>
                  {avatarError && (
                    <p className="text-[11px] text-red-600 font-medium">{avatarError}</p>
                  )}
                </div>
              </div>

              <div className="flex-1 sm:border-l sm:border-[#DDD6C8] sm:pl-5">
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  {t.nameLabel}
                </label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  placeholder={isDe ? 'Dein Vorname' : isLv ? 'Tavs vārds' : 'Your first name'}
                  className="w-full text-xs px-3.5 py-2.5 bg-white border border-[#DDD6C8] rounded-xl text-[#1C261F] font-medium focus:outline-hidden focus:border-[#2E4736]"
                />
              </div>
            </div>

            {/* Identity Shift: Aktueller Zustand vs Ziel-Identität */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div className="p-4 bg-white rounded-2xl border border-[#DDD6C8] space-y-2">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-stone-500" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#1C261F]">
                    {t.currentIdentityLabel}
                  </h4>
                </div>
                <p className="text-[11px] text-stone-600">
                  {isDe
                    ? 'Wo stehst du aktuell ehrlich? Welche Muster oder Ablenkungen tauchen auf?'
                    : isLv
                    ? 'Kur tu šobrīd godīgi atrodies? Kādi ieradumi vai uzmanības novēršana parādās?'
                    : 'Where do you honestly stand today? What patterns or distractions emerge?'}
                </p>
                <textarea
                  rows={3}
                  value={profile.currentIdentity}
                  onChange={(e) => handleFieldChange('currentIdentity', e.target.value)}
                  placeholder={isDe ? 'Z. B. Ich wechsle oft zwischen Projekten und vergesse meine eigene Ruhe...' : isLv ? 'Piemēram, es bieži mainu projektus un aizmirstu mieru...' : 'E.g., I often jump between projects and neglect my own stillness...'}
                  className="w-full text-xs px-3 py-2 bg-[#FAF7F2] border border-[#DDD6C8] rounded-xl text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                />
              </div>

              <div className="p-4 bg-[#EAF0EB]/60 rounded-2xl border border-[#BFD4C3] space-y-2">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-700" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#1C261F]">
                    {t.targetIdentityLabel}
                  </h4>
                </div>
                <p className="text-[11px] text-stone-600">
                  {isDe
                    ? 'Wer bist du in deiner höchsten Klarheit, Souveränität und Gelassenheit?'
                    : isLv
                    ? 'Kas tu esi savā augstākajā skaidrībā, suverenitātē un mierā?'
                    : 'Who are you in your highest clarity, sovereignty, and groundedness?'}
                </p>
                <textarea
                  rows={3}
                  value={profile.targetIdentity}
                  onChange={(e) => handleFieldChange('targetIdentity', e.target.value)}
                  placeholder={t.targetIdentityPlaceholder}
                  className="w-full text-xs px-3 py-2 bg-white border border-[#DDD6C8] rounded-xl text-[#1C261F] font-medium focus:outline-hidden focus:border-[#2E4736]"
                />
              </div>
            </div>

            {/* Glaubenssätze: Stärkend vs Loslassen */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-white rounded-2xl border border-[#DDD6C8] space-y-2">
                <div className="flex items-center gap-2 text-[#1C261F]">
                  <Sparkles className="w-4 h-4 text-emerald-700" />
                  <h4 className="text-xs font-bold uppercase tracking-wider">
                    {t.empoweringBeliefsLabel}
                  </h4>
                </div>
                <textarea
                  rows={3}
                  value={profile.empoweringBeliefs}
                  onChange={(e) => handleFieldChange('empoweringBeliefs', e.target.value)}
                  placeholder={isDe ? 'Z. B. Ein einziger klarer Schritt am Tag reicht aus, um mein Leben, meine Prioritäten und meine Vision voranzubringen.' : isLv ? 'Piemēram, viens skaidrs solis dienā ir pietiekams, lai virzītu uz priekšu manus mērķus.' : 'E.g., A single grounded action a day is enough to move my life, craft, and mission forward.'}
                  className="w-full text-xs px-3 py-2 bg-[#FAF7F2] border border-[#DDD6C8] rounded-xl text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                />
              </div>

              <div className="p-4 bg-white rounded-2xl border border-[#DDD6C8] space-y-2">
                <div className="flex items-center gap-2 text-[#1C261F]">
                  <Shield className="w-4 h-4 text-amber-700" />
                  <h4 className="text-xs font-bold uppercase tracking-wider">
                    {t.limitingBeliefsLabel}
                  </h4>
                </div>
                <textarea
                  rows={3}
                  value={profile.limitingBeliefs}
                  onChange={(e) => handleFieldChange('limitingBeliefs', e.target.value)}
                  placeholder={isDe ? 'Z. B. Ich muss alles gleichzeitig tun, um genug zu sein (wird friedlich losgelassen).' : isLv ? 'Piemēram, man jādara viss uzreiz...' : 'E.g., I must do everything at once to be worthy (peacefully letting go).'}
                  className="w-full text-xs px-3 py-2 bg-[#FAF7F2] border border-[#DDD6C8] rounded-xl text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                />
              </div>
            </div>

            {onSaveShadowPattern && onDeleteShadowPattern && onSaveShadowObservation && onDeleteShadowObservation && (
              <ShadowPatternTracker
                patterns={state.shadowPatterns || []}
                observations={state.shadowObservations || []}
                language={language}
                isCloudConnected={Boolean(state.supabaseSettings?.connected)}
                existingTodayTaskTitles={(state.items || [])
                  .filter((it) => it.date === getLocalDateString() && !it.isCompleted)
                  .map((it) => it.title)}
                onSavePattern={onSaveShadowPattern}
                onDeletePattern={onDeleteShadowPattern}
                onSaveObservation={onSaveShadowObservation}
                onDeleteObservation={onDeleteShadowObservation}
                onTransferStepToToday={onTransferPatternStepToToday}
              />
            )}

            {/* Unified Core Values & Living Values Compass (Single source of truth, no duplicate pills) */}
            <div className="p-5 bg-white rounded-2xl border border-[#DDD6C8] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[#1C261F]">
                  <span className="p-1.5 rounded-lg bg-[#EAF0EB] text-[#2E4736]">
                    <Sprout className="w-4 h-4" />
                  </span>
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider">
                      {isDe
                        ? 'Kernwerte & Lebendiger Kompass'
                        : isLv
                        ? 'Pamatvērtības un dzīvais kompass'
                        : 'Core Values & Living Compass'}
                    </h4>
                    <p className="text-[11px] text-stone-500">
                      {isDe
                        ? 'Werte geben dir das Warum; Skills zeigen, wie du sie lebst.'
                        : isLv
                        ? 'Vērtības ir tavs kāpēc; prasmes rāda, kā tās īstenot.'
                        : 'Values are your why; skills show how you live them.'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 w-full sm:w-auto sm:min-w-[260px]">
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
                    placeholder={isDe ? 'Wert hinzufügen (z.B. Präsenz)' : isLv ? 'Pievienot vērtību' : 'Add value (e.g. Presence)'}
                    className="min-w-0 flex-1 text-xs px-3 py-2 bg-[#FAF7F2] border border-[#DDD6C8] rounded-xl text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                  />
                  <button
                    type="button"
                    onClick={handleAddValue}
                    className="px-3.5 py-2 text-xs font-bold bg-[#EDE8DE] hover:bg-[#DDD6C8] text-[#1C261F] rounded-xl cursor-pointer transition-colors"
                    title={isDe ? 'Kernwert hinzufügen' : 'Add core value'}
                  >
                    +
                  </button>
                  {onSaveCustomSkill && (
                    <button
                      type="button"
                      onClick={handleOpenAddSkill}
                      className="px-3 py-2 text-xs font-semibold bg-white hover:bg-[#FAF7F2] border border-[#DDD6C8] text-[#2E4736] rounded-xl cursor-pointer transition-colors"
                    >
                      {isDe ? 'Skill +' : isLv ? 'Prasme +' : 'Skill +'}
                    </button>
                  )}
                </div>
              </div>

              {profile.values.length === 0 ? (
                <p className="text-xs text-stone-400 italic py-2">
                  {isDe
                    ? 'Noch keine Kernwerte hinterlegt. Füge oben deinen ersten Wert hinzu.'
                    : isLv
                    ? 'Vēl nav pievienotu pamatvērtību.'
                    : 'No core values added yet. Add your first value above.'}
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {profile.values.map((valName) => {
                    const item = valueVitalities.find(
                      (v) => v.value.toLowerCase() === valName.toLowerCase()
                    ) || {
                      value: valName,
                      completions7d: 0,
                      completions30d: 0,
                      totalCompletions: 0,
                      linkedHabits: [],
                      vitalityScore: 0,
                      status: 'resting' as const,
                    };

                    const statusMeta =
                      item.status === 'blooming'
                        ? {
                            label: isDe ? 'Blühend ' : isLv ? 'Zied ' : 'Blooming ',
                            sublabel: isDe ? 'Vital & tief im Alltag verankert' : isLv ? 'Dzīvs un dziļi iesakņojies' : 'Vital & deeply lived in daily flow',
                            badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
                            bar: 'bg-emerald-600',
                          }
                        : item.status === 'growing'
                        ? {
                            label: isDe ? 'Wachsend ' : isLv ? 'Aug ' : 'Growing ',
                            sublabel: isDe ? 'Im aktiven Entfalten & sanften Aufbau' : isLv ? 'Aktīvi veidojas un attīstās' : 'Active momentum & gentle roots',
                            badge: 'bg-amber-100 text-amber-800 border-amber-200',
                            bar: 'bg-amber-600',
                          }
                        : {
                            label: isDe ? 'Ruhend ' : isLv ? 'Miera stāvoklī ' : 'Resting ',
                            sublabel: isDe ? 'In friedlicher Pause – wartet ohne Druck' : isLv ? 'Mierīgā atpūtā bez spiediena' : 'In peaceful pause — ready without rush',
                            badge: 'bg-stone-100 text-stone-600 border-stone-200',
                            bar: 'bg-stone-400',
                          };

                    return (
                      <div
                        key={valName}
                        className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#DDD6C8]/80 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#1C261F] flex items-center gap-1.5">
                            <span></span>
                            <span>{valName}</span>
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${statusMeta.badge}`}
                            >
                              {statusMeta.label}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleRemoveValue(valName)}
                              className="text-stone-400 hover:text-red-600 p-0.5 rounded transition-colors cursor-pointer"
                              title={isDe ? 'Wert entfernen' : isLv ? 'Noņemt vērtību' : 'Remove value'}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Qualitative Description */}
                        <p className="text-[11px] text-stone-600 font-medium">
                          {statusMeta.sublabel}
                        </p>

                        {/* Living Resonance Bar */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px] text-stone-500 font-medium">
                            <span>{isDe ? 'Lebendige Resonanz' : isLv ? 'Dzīvā rezonanse' : 'Living Resonance'}</span>
                            <span className="font-bold text-[#1C261F]">{item.vitalityScore}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-[#EDE8DE] rounded-full overflow-hidden">
                            <div
                              className={`h-full ${statusMeta.bar} rounded-full transition-all duration-500`}
                              style={{ width: `${item.vitalityScore}%` }}
                            />
                          </div>
                        </div>

                        {/* Linked Habits */}
                        <div className="pt-1">
                          <span className="text-[10px] text-stone-500 block mb-1">
                            {isDe ? 'Nährende Routinen:' : isLv ? 'Barojošas rutīnas:' : 'Nourishing Routines:'}
                          </span>
                          {item.linkedHabits.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {item.linkedHabits.map((h) => (
                                <span
                                  key={h.id}
                                  className="text-[10px] font-medium bg-white px-2 py-0.5 rounded-md border border-[#DDD6C8] text-[#1C261F] inline-flex items-center gap-1"
                                >
                                  <span></span>
                                  <span>{h.title}</span>
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-[10px] italic text-stone-400">
                              {isDe
                                ? 'Noch keine Routine verknüpft (im Gewohnheiten-Tab zuweisen)'
                                : isLv
                                ? 'Vēl nav piesaistīta rutīna (pievienot ieradumu sadaļā)'
                                : 'No routine linked yet (assign in Habits tab)'}
                            </span>
                          )}
                        </div>

                        {/* Soft rhythm indicator (calm living state instead of KPI counters) */}
                        {item.lastNourishedDate && (
                          <div className="text-[10px] text-stone-400 pt-0.5 flex items-center justify-between">
                            <span>{isDe ? 'Zuletzt genährt:' : isLv ? 'Pēdējoreiz barots:' : 'Last nourished:'}</span>
                            <span className="font-medium text-stone-600">
                              {item.lastNourishedDate === new Date().toISOString().split('T')[0]
                                ? (isDe ? 'Heute' : isLv ? 'Šodien' : 'Today')
                                : item.lastNourishedDate}
                            </span>
                          </div>
                        )}

                        <div className="space-y-1.5 border-t border-[#DDD6C8]/60 pt-2">
                          <span className="text-[10px] font-semibold text-stone-500">
                            {isDe ? 'Skills, die einzahlen' : isLv ? 'Prasmes, kas palīdz' : 'Skills contributing'}
                          </span>
                          {getSkillsForValue(allSkills, valName).length > 0 ? (
                            <div className="space-y-1">
                              {getSkillsForValue(allSkills, valName).map(renderValueSkill)}
                            </div>
                          ) : (
                            <p className="text-[10px] italic text-stone-400">
                              {isDe ? 'Noch kein Skill zugeordnet.' : isLv ? 'Vēl nav piesaistīta prasme.' : 'No skill assigned yet.'}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              {getUnassignedSkills(allSkills, profile.values).length > 0 && (
                <div className="space-y-2 border-t border-[#DDD6C8] pt-4">
                  <h5 className="text-xs font-bold text-[#1C261F]">
                    {isDe ? 'Noch ohne Wert' : isLv ? 'Vēl bez vērtības' : 'Not yet linked to a value'}
                  </h5>
                  <div className="space-y-1">
                    {getUnassignedSkills(allSkills, profile.values).map(renderValueSkill)}
                  </div>
                </div>
              )}
            </div>

            {/* Meine Grundbedürfnisse (Needs — Was brauche ich für Energie & Richtung?) */}
            {(() => {
              const currentNeeds = profile.needs || [];
              const suggestedNeeds = isDe
                ? [
                    'Stille & Rückzug',
                    'Klare Grenzen',
                    'Zeit in der Natur',
                    'Bewegung & Sport',
                    'Echte Verbindung / Socializing',
                    'Tiefer Schlaf & Erholung',
                    'Kreativer Ausdruck',
                    'Freiraum ohne Termine',
                  ]
                : isLv
                ? [
                    'Klusums un miers',
                    'Skaidras robežas',
                    'Laiks dabā',
                    'Kustība un sports',
                    'Patiesa saikne',
                    'Dziļš miegs un atpūta',
                    'Radoša izpausme',
                    'Brīvs laiks',
                  ]
                : [
                    'Stillness & Solitude',
                    'Clear Boundaries',
                    'Time in Nature',
                    'Movement & Sport',
                    'Genuine Connection / Socializing',
                    'Deep Sleep & Rest',
                    'Creative Expression',
                    'Unscheduled Margin',
                  ];

              const toggleNeed = (need: string) => {
                const exists = currentNeeds.includes(need);
                const updatedNeeds = exists
                  ? currentNeeds.filter((n) => n !== need)
                  : [...currentNeeds, need];
                const nextProfile = { ...profile, needs: updatedNeeds };
                setProfile(nextProfile);
                onSaveIdentity(nextProfile);
              };

              const handleAddCustomNeed = () => {
                const clean = newNeedInput.trim();
                if (!clean || currentNeeds.includes(clean)) {
                  setNewNeedInput('');
                  return;
                }
                const nextProfile = { ...profile, needs: [...currentNeeds, clean] };
                setProfile(nextProfile);
                onSaveIdentity(nextProfile);
                setNewNeedInput('');
              };

              return (
                <div className="p-5 bg-white rounded-2xl border border-[#DDD6C8] space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-[#1C261F]">
                      <span className="p-1.5 rounded-lg bg-[#EAF0EB] text-[#2E4736]">
                        <Heart className="w-4 h-4" />
                      </span>
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider">
                          {isDe
                            ? 'Meine Grundbedürfnisse (Needs)'
                            : isLv
                            ? 'Manas pamatvajadzības'
                            : 'My Core Needs'}
                        </h4>
                        <p className="text-[11px] text-stone-500">
                          {isDe
                            ? 'Was brauchst du regelmäßig (z. B. Stille, Grenzen, Natur, Sport, Verbindung), um in deiner Kraft zu bleiben?'
                            : isLv
                            ? 'Kas tev regulāri nepieciešams (klusums, robežas, daba, sports, saikne), lai saglabātu spēku?'
                            : 'What do you regularly need (stillness, boundaries, nature, sport, socializing) to stay grounded and energized?'}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2 w-full sm:w-auto sm:min-w-[260px]">
                      <input
                        type="text"
                        value={newNeedInput}
                        onChange={(e) => setNewNeedInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddCustomNeed();
                          }
                        }}
                        placeholder={
                          isDe
                            ? 'Eigenes Bedürfnis (z.B. Natur)...'
                            : isLv
                            ? 'Pievienot vajadzību...'
                            : 'Add custom need...'
                        }
                        className="flex-1 text-xs px-3 py-2 bg-[#FAF7F2] border border-[#DDD6C8] rounded-xl text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomNeed}
                        className="px-3.5 py-2 bg-[#2E4736] hover:bg-[#223528] text-white text-xs font-bold rounded-xl inline-flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{isDe ? 'Hinzufügen' : isLv ? 'Pievienot' : 'Add'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Quick-Select Chips for Common Needs */}
                  <div className="flex flex-wrap gap-2">
                    {suggestedNeeds.map((item) => {
                      const active = currentNeeds.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleNeed(item)}
                          aria-pressed={active}
                          className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                            active
                              ? 'bg-[#2E4736] text-white border-[#2E4736]'
                              : 'bg-[#FAF7F2] text-[#1C261F] border-[#DDD6C8] hover:bg-[#EDE8DE]'
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5" />}
                          <span>{item}</span>
                        </button>
                      );
                    })}
                    {currentNeeds
                      .filter((n) => !suggestedNeeds.includes(n))
                      .map((customNeed) => (
                        <button
                          key={customNeed}
                          type="button"
                          onClick={() => toggleNeed(customNeed)}
                          aria-pressed={true}
                          className="px-3 py-1.5 rounded-xl text-xs font-medium border bg-[#2E4736] text-white border-[#2E4736] transition-colors cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{customNeed}</span>
                          <X className="w-3 h-3 opacity-80" />
                        </button>
                      ))}
                  </div>
                </div>
              );
            })()}

            {/* Langfristige Vision */}
            <div className="p-4 bg-white rounded-2xl border border-[#DDD6C8] space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
                <ArrowRight className="w-3.5 h-3.5 text-[#2E4736]" />
                <span>{t.visionLabel}</span>
              </label>
              <textarea
                rows={3}
                value={profile.longTermVision}
                onChange={(e) => handleFieldChange('longTermVision', e.target.value)}
                placeholder={isDe ? 'Welches Leben baust du auf? Wie fühlt sich dein Tag in 3-5 Jahren an?' : isLv ? 'Kādu dzīvi tu veido? Kā jūtas tava diena pēc 3-5 gadiem?' : 'What life are you building? How does your day feel in 3-5 years?'}
                className="w-full text-xs px-3.5 py-2 bg-[#FAF7F2] border border-[#DDD6C8] rounded-xl text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-bold rounded-xl inline-flex items-center gap-2 cursor-pointer shadow-xs transition-all"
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
      )}

      {/* ================= MODAL: SKILL DETAILS & REFLEXIONS-IMPULS ================= */}
      {selectedSkill && (
        <RootedSheet ariaLabel={selectedSkill.title} onClose={() => setSelectedSkill(null)}>
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C261F]/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-[#FAF7F2] border border-[#DDD6C8] rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="p-2.5 rounded-2xl bg-white border border-[#DDD6C8] shadow-xs">
                  {renderSkillIcon(selectedSkill.iconName)}
                </span>
                <div>
                  <h3 className="text-base font-bold font-serif text-[#1C261F]">
                    {selectedSkill.title}
                  </h3>
                  <span className="text-xs text-stone-500">
                    {selectedSkill.category}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSkill(null)}
                className="p-1.5 rounded-xl hover:bg-[#EDE8DE] text-stone-500 hover:text-stone-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#2E4736]">
                <span>
                  {isDe
                    ? `Stufe ${selectedSkill.level} von 5`
                    : isLv
                    ? `${selectedSkill.level}. līmenis no 5`
                    : `Level ${selectedSkill.level} of 5`}{' '}
                  · {getSkillLevelLabel(selectedSkill.level, language)}
                </span>
                <span>{selectedSkill.progress}%</span>
              </div>
              <div className="h-2 w-full bg-[#EDE8DE] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#2E4736] rounded-full transition-all duration-500"
                  style={{ width: `${selectedSkill.progress}%` }}
                />
              </div>
              <p className="text-[11px] text-stone-600 leading-relaxed pt-1">
                {selectedSkill.description}
              </p>
            </div>

            {selectedSkill.reflectionPrompt && (
              <div className="p-4 bg-[#EAF0EB] rounded-2xl border border-[#BFD4C3] space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#2E4736] block">
                  {isDe ? 'Tägliche Reflexionsfrage' : isLv ? 'Ikdienas refleksijas jautājums' : 'Daily Reflection Question'}
                </span>
                <p className="text-xs font-serif font-semibold text-[#1C261F] leading-snug">
                  {isDe ? `„${selectedSkill.reflectionPrompt}“` : `"${selectedSkill.reflectionPrompt}"`}
                </p>
              </div>
            )}

            {/* Show Core Value Vitality for skill-values or any skill nourished by value-linked routines */}
            {(() => {
              const skillLinkedValueNames = new Set(
                selectedSkill.matchedHabits.flatMap((h) => h.linkedValueIds || [])
              );
              const relevantVitalities =
                selectedSkill.id === 'skill-values'
                  ? valueVitalities
                  : valueVitalities.filter((vv) => skillLinkedValueNames.has(vv.value));
              if (relevantVitalities.length === 0) return null;
              return (
              <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#2E4736] block">
                  {isDe ? 'Verknüpfte Kernwerte' : isLv ? 'Saistītās pamatvērtības' : 'Connected Core Values'}
                </span>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {relevantVitalities.map((vv) => {
                    const vvStatus =
                      vv.status === 'blooming'
                        ? { label: isDe ? 'Blühend ' : isLv ? 'Zied ' : 'Blooming ', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200' }
                        : vv.status === 'growing'
                        ? { label: isDe ? 'Wachsend ' : isLv ? 'Aug ' : 'Growing ', badge: 'bg-amber-100 text-amber-800 border-amber-200' }
                        : { label: isDe ? 'Ruhend ' : isLv ? 'Miera stāvoklī ' : 'Resting ', badge: 'bg-stone-100 text-stone-600 border-stone-200' };

                    return (
                      <div
                        key={vv.value}
                        className="flex items-center justify-between text-xs p-2 rounded-xl bg-[#FAF7F2] border border-[#DDD6C8]/60"
                      >
                        <div className="flex items-center gap-1.5">
                          <span></span>
                          <span className="font-semibold text-[#1C261F]">{vv.value}</span>
                        </div>
                        <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${vvStatus.badge}`}>
                          {vvStatus.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
              );
            })()}

            {/* Automatically mapped + explicitly linked habits & goal steps nourishing this skill */}
            {(selectedSkill.matchedHabits.length > 0 || selectedSkill.goalBoostCount > 0) && (
              <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#2E4736] flex items-center gap-1">
                    <Zap className="w-3 h-3 text-emerald-700" />
                    <span>
                      {isDe
                        ? 'Automatisch gestärkt durch'
                        : isLv
                        ? 'Automātiski stiprināts ar'
                        : 'Automatically strengthened by'}
                    </span>
                  </span>
                  <span className="text-[10px] font-semibold text-stone-500">
                    {selectedSkill.matchedHabits.length > 0 &&
                      `${selectedSkill.matchedHabits.length} ${
                        isDe
                          ? selectedSkill.matchedHabits.length === 1 ? 'Routine' : 'Routinen'
                          : isLv
                          ? selectedSkill.matchedHabits.length === 1 ? 'rutīna' : 'rutīnas'
                          : selectedSkill.matchedHabits.length === 1 ? 'routine' : 'routines'
                      }`}
                    {selectedSkill.matchedHabits.length > 0 && selectedSkill.goalBoostCount > 0 && ' · '}
                    {selectedSkill.goalBoostCount > 0 &&
                      `${selectedSkill.goalBoostCount} ${
                        isDe ? 'Ziel-Schritte' : isLv ? 'mērķa soļi' : 'goal steps'
                      }`}
                  </span>
                </div>
                {selectedSkill.matchedHabits.length > 0 && (
                  <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
                    {selectedSkill.matchedHabits.map((lh) => (
                      <div
                        key={lh.id}
                        className="flex items-center justify-between text-xs p-2 rounded-xl bg-[#FAF7F2] border border-[#DDD6C8]/60"
                      >
                        <span className="font-medium text-[#1C261F]">{lh.title}</span>
                        <span className="text-[10px] text-[#2E4736] font-bold">
                          {lh.completedDates.length} {isDe ? 'Abschlüsse' : isLv ? 'pabeigti' : 'completions'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2 pt-2">
              <div className="flex items-center gap-2">
                {onSaveCustomSkill && (
                  <button
                    type="button"
                    onClick={() => {
                      const skillToEdit = selectedSkill;
                      setSelectedSkill(null);
                      handleOpenEditSkill(skillToEdit);
                    }}
                    className="flex-1 py-2.5 px-3 bg-white hover:bg-[#FAF7F2] border border-[#DDD6C8] text-[#1C261F] text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-[#2E4736]" />
                    <span>{isDe ? 'Skill anpassen' : isLv ? 'Pielāgot prasmi' : 'Customize Skill'}</span>
                  </button>
                )}
                {selectedSkill.custom && onDeleteCustomSkill && (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteCustomSkill(selectedSkill.id);
                      setSelectedSkill(null);
                    }}
                    className="py-2.5 px-3 bg-white hover:bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                    title={isDe ? 'Auf Standard zurücksetzen' : 'Reset to default'}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isDe ? 'Zurücksetzen' : 'Reset'}</span>
                  </button>
                )}
              </div>

              {onOpenBook && (
                <button
                  type="button"
                  onClick={() => {
                    const skillMap: Record<string, string> = {
                      'skill-grounding': 'kapitel-1',
                      'skill-values': 'kapitel-2',
                      'skill-return': 'kapitel-3',
                      'skill-book': 'kapitel-5',
                    };
                    const chapterId = skillMap[selectedSkill.id] || 'kapitel-1';
                    setSelectedSkill(null);
                    onOpenBook(chapterId);
                  }}
                  className="w-full py-2.5 px-3 bg-[#EAF0EB] hover:bg-[#D7E4D9] text-[#2E4736] text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>
                    {isDe
                      ? 'Passendes Buchkapitel lesen & anhören'
                      : isLv
                      ? 'Lasīt un klausīties nodaļu'
                      : 'Read & Listen to Book Chapter'}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedSkill(null)}
                className="w-full py-2.5 bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
        </RootedSheet>
      )}

      {/* ================= MODAL: SKILL ANLEGEN / BEARBEITEN ================= */}
      {isAddSkillOpen && (
        <RootedSheet
          ariaLabel={editingSkill
            ? isDe ? 'Edit skill' : isLv ? 'Rediģēt prasmi' : 'Skill-Knoten bearbeiten'
            : isDe ? 'Neuen Skill-Knoten anlegen' : isLv ? 'Izveidot jaunu prasmi' : 'Create skill'}
          onClose={() => {
            setIsAddSkillOpen(false);
            setEditingSkill(null);
          }}
        >
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C261F]/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-[#FAF7F2] border border-[#DDD6C8] rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold font-serif text-[#1C261F]">
                {editingSkill
                  ? isDe ? 'Skill-Knoten bearbeiten' : isLv ? 'Rediģēt prasmi' : 'Edit Skill Node'
                  : isDe ? 'Neuen Skill-Knoten anlegen' : isLv ? 'Izveidot jaunu prasmi' : 'Create New Skill Node'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsAddSkillOpen(false);
                  setEditingSkill(null);
                }}
                className="p-1 rounded-lg hover:bg-[#EDE8DE] text-stone-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSkillSubmit} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  {isDe ? 'Lebensbaum-Zone' : isLv ? 'Dzīves koka zona' : 'Tree of Life Zone'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'roots' as const, label: isDe ? 'Wurzeln' : isLv ? 'Saknes' : 'Roots' },
                    { id: 'trunk' as const, label: isDe ? 'Stamm' : isLv ? 'Stumbrs' : 'Trunk' },
                    { id: 'crown' as const, label: isDe ? 'Krone' : isLv ? 'Vainags' : 'Crown' },
                  ].map((z) => (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => setNewSkillZone(z.id)}
                      className={`py-2 px-2 text-xs font-bold rounded-xl border text-center transition-all cursor-pointer ${
                        newSkillZone === z.id
                          ? 'bg-[#2E4736] border-[#2E4736] text-white shadow-xs'
                          : 'bg-white border-[#DDD6C8] text-stone-600 hover:border-[#BFD4C3]'
                      }`}
                    >
                      {z.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  {isDe ? 'Titel der Fähigkeit' : isLv ? 'Prasmes nosaukums' : 'Skill Title'}
                </label>
                <input
                  type="text"
                  required
                  value={newSkillTitle}
                  onChange={(e) => setNewSkillTitle(e.target.value)}
                  placeholder={isDe ? 'z. B. Mutige Konversationen' : isLv ? 'piem., Drosmīgas sarunas' : 'e.g., Courageous Conversations'}
                  className="w-full px-3 py-2 bg-white border border-[#DDD6C8] rounded-xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  {isDe ? 'Kategorie / Kontext' : isLv ? 'Kategorija / Konteksts' : 'Category / Context'}
                </label>
                <input
                  type="text"
                  value={newSkillCategory}
                  onChange={(e) => setNewSkillCategory(e.target.value)}
                  placeholder={isDe ? 'z. B. Gemeinschaft & Kommunikation' : isLv ? 'piem., Kopiena un komunikācija' : 'e.g., Community & Communication'}
                  className="w-full px-3 py-2 bg-white border border-[#DDD6C8] rounded-xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  {isDe ? 'Bedeutung & Beschreibung' : isLv ? 'Nozīme un apraksts' : 'Meaning & Description'}
                </label>
                <textarea
                  rows={2}
                  value={newSkillDesc}
                  onChange={(e) => setNewSkillDesc(e.target.value)}
                  placeholder={isDe ? 'Was bedeutet dieser Skill für deine Geschichte und dein Wachstum?' : isLv ? 'Ko šī prasme nozīmē tavai izaugsmei?' : 'What does this skill mean for your story and growth?'}
                  className="w-full px-3 py-2 bg-white border border-[#DDD6C8] rounded-xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  {isDe ? 'Reflexionsfrage (Optional)' : isLv ? 'Refleksijas jautājums (neobl.)' : 'Reflection Question (Optional)'}
                </label>
                <input
                  type="text"
                  value={newSkillPrompt}
                  onChange={(e) => setNewSkillPrompt(e.target.value)}
                  placeholder={isDe ? 'z. B. Wann habe ich mich heute getraut, ganz ehrlich zu sein?' : isLv ? 'piem., Kad šodien uzdrošinājos būt pilnīgi godīgs?' : 'e.g., When did I dare to be completely honest today?'}
                  className="w-full px-3 py-2 bg-white border border-[#DDD6C8] rounded-xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                />
              </div>

              <fieldset>
                <legend className="text-xs font-bold text-stone-700">
                  {isDe ? 'Werte zuordnen (bis zu 2)' : isLv ? 'Piesaistīt vērtības (līdz 2)' : 'Assign values (up to 2)'}
                </legend>
                {profile.values.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {profile.values.map((value) => {
                      const isSelected = newSkillValueIds.includes(value);
                      const isAtLimit = newSkillValueIds.length >= 2 && !isSelected;
                      return (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={isSelected}
                          disabled={isAtLimit}
                          onClick={() => setNewSkillValueIds((current) => toggleSkillValue(current, value))}
                          className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                            isSelected
                              ? 'border-[#2E4736] bg-[#2E4736] text-white'
                              : 'border-[#DDD6C8] bg-white text-stone-700 hover:bg-[#FAF7F2]'
                          } disabled:cursor-not-allowed disabled:opacity-50`}
                        >
                          {value}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="mt-1 text-[11px] text-stone-500">
                    {isDe ? 'Lege zuerst einen Kernwert an.' : isLv ? 'Vispirms pievieno pamatvērtību.' : 'Add a core value first.'}
                  </p>
                )}
              </fieldset>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddSkillOpen(false);
                    setEditingSkill(null);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900 rounded-xl"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  {editingSkill
                    ? isDe ? 'Änderungen speichern' : isLv ? 'Saglabāt izmaiņas' : 'Save Changes'
                    : isDe ? 'Skill verankern' : isLv ? 'Nostiprināt prasmi' : 'Anchor Skill'}
                </button>
              </div>
            </form>
          </div>
        </div>
        </RootedSheet>
      )}
      </div>
    </div>
  );
};
