import React, { useState, useEffect } from 'react';
import { IdentityProfile, Language, RootedState, SkillNode, TreeZone } from '../types';
import { TreeMetaphor } from './TreeMetaphor';
import { calculateSkillTree, calculateValueVitality, getSkillLevelLabel } from '../utils/skillTree';
import { getT } from '../utils/i18n';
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
  Trash2,
  Layers,
} from 'lucide-react';

interface TreeIdentityViewProps {
  state: RootedState;
  activeDaysCount: number;
  activeDays: string[];
  identity: IdentityProfile;
  language?: Language;
  initialSubTab?: 'identity' | 'tree';
  onSaveIdentity: (identity: IdentityProfile) => void;
  onSaveCustomSkill?: (skill: SkillNode) => void;
  onDeleteCustomSkill?: (skillId: string) => void;
  onOpenBook?: (chapterId?: string) => void;
}

export const TreeIdentityView: React.FC<TreeIdentityViewProps> = ({
  state,
  activeDaysCount,
  activeDays: _activeDays,
  identity,
  language = 'en',
  initialSubTab = 'identity',
  onSaveIdentity,
  onSaveCustomSkill,
  onDeleteCustomSkill,
  onOpenBook,
}) => {
  const t = getT(language);
  const [activeTab, setActiveTab] = useState<'identity' | 'tree'>(initialSubTab);
  const [selectedZone, setSelectedZone] = useState<TreeZone | 'all'>('all');
  const [selectedScope, setSelectedScope] = useState<'all' | 'reset' | 'expansion' | 'personal'>('all');
  const [selectedSkill, setSelectedSkill] = useState<SkillNode | null>(null);

  useEffect(() => {
    if (initialSubTab) {
      setActiveTab(initialSubTab);
    }
  }, [initialSubTab]);

  // Identity Form State
  const [profile, setProfile] = useState<IdentityProfile>(identity);
  const [justSaved, setJustSaved] = useState(false);
  const [newValInput, setNewValInput] = useState('');

  // Add Custom Skill Modal State
  const [isAddSkillOpen, setIsAddSkillOpen] = useState(false);
  const [newSkillTitle, setNewSkillTitle] = useState('');
  const [newSkillCategory, setNewSkillCategory] = useState('');
  const [newSkillDesc, setNewSkillDesc] = useState('');
  const [newSkillZone, setNewSkillZone] = useState<TreeZone>('crown');
  const [newSkillPrompt, setNewSkillPrompt] = useState('');

  // Dynamischer Skill-Tree mit getrennten Reset- und Meister-Ebenen
  const allSkills = calculateSkillTree(state);
  const filteredSkills = allSkills.filter((s) => {
    const matchesZone = selectedZone === 'all' || s.zone === selectedZone;
    const itemScope = s.scope || (s.custom ? 'personal' : 'reset');
    const matchesScope = selectedScope === 'all' || itemScope === selectedScope;
    return matchesZone && matchesScope;
  });

  // Dynamische Vitalitäts- und Verwurzelungsberechnung für Kernwerte
  const valueVitalities = calculateValueVitality(state);

  const isDe = language === 'de';
  const isLv = language === 'lv';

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

  const handleCreateCustomSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillTitle.trim() || !onSaveCustomSkill) return;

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
      custom: true,
    };

    onSaveCustomSkill(newSkill);
    setIsAddSkillOpen(false);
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

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto pb-12">
      {/* View Switcher: Kompass (Identität & Kernwerte) vs Skilltree */}
      <div className="flex items-center justify-between gap-3 p-1.5 bg-[#EDE8DE] rounded-2xl border border-[#DDD6C8]/60">
        <button
          type="button"
          onClick={() => setActiveTab('identity')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === 'identity'
              ? 'bg-white text-[#1C261F] shadow-xs'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Compass className="w-4 h-4 text-[#2E4736]" />
          <span>{isDe ? 'Identität & Kernwerte' : isLv ? 'Identitāte un pamatvērtības' : 'Identity & Core Values'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('tree')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            activeTab === 'tree'
              ? 'bg-white text-[#1C261F] shadow-xs'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Sprout className="w-4 h-4 text-[#2E4736]" />
          <span>{isDe ? 'Skilltree' : isLv ? 'Prasmju koks' : 'Skill Tree'}</span>
        </button>
      </div>

      {/* ================= TAB 1: SKILL TREE ================= */}
      {activeTab === 'tree' && (
        <div className="space-y-6">
          {/* Interaktiver Lebensbaum */}
          <TreeMetaphor
            activeDaysCount={activeDaysCount}
            selectedZone={selectedZone}
            onSelectZone={setSelectedZone}
            language={language}
          />

          {/* Sektion Skill-Karten */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
              <div>
                <h3 className="text-base font-bold font-serif text-[#1C261F] flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#2E4736]" />
                  <span>
                    {selectedZone === 'all'
                      ? (isDe ? 'Alle Entwicklungs-Knoten' : 'All Skill Nodes')
                      : selectedZone === 'roots'
                      ? (isDe ? 'Wurzel-Kompetenzen (Identität & Halt)' : 'Root Competencies')
                      : selectedZone === 'trunk'
                      ? (isDe ? 'Stamm-Kompetenzen (Rhythmus & Gewohnheiten)' : 'Trunk Competencies')
                      : (isDe ? 'Kronen-Kompetenzen (Schöpferkraft & Wirkung)' : 'Crown Competencies')}
                  </span>
                </h3>
                <p className="text-xs text-stone-600">
                  {isDe
                    ? 'Diese Skills spiegeln deine persönliche Geschichte und wachsen mit deinen echten Handlungen in der App mit.'
                    : 'These skills grow dynamically with your actual actions and habits.'}
                </p>
              </div>

              {onSaveCustomSkill && (
                <button
                  type="button"
                  onClick={() => setIsAddSkillOpen(true)}
                  className="px-3.5 py-2 bg-white hover:bg-[#FAF7F2] border border-[#DDD6C8] hover:border-[#BFD4C3] text-xs font-bold text-[#1C261F] rounded-xl flex items-center gap-1.5 shadow-xs transition-all cursor-pointer self-start sm:self-auto"
                >
                  <Plus className="w-3.5 h-3.5 text-[#2E4736]" />
                  <span>{isDe ? 'Skill hinzufügen' : 'Add Skill'}</span>
                </button>
              )}
            </div>

            {/* Scope Filter Tabs: Alle, Reset-Basisskills, Erweiterte Meisterschaft, Eigene */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
              {[
                { id: 'all' as const, label: isDe ? 'Alle Bereiche' : 'All Areas', icon: '🌐' },
                { id: 'reset' as const, label: isDe ? '10-Tage-Reset Skills' : '10-Day Reset', icon: '🛡️' },
                { id: 'expansion' as const, label: isDe ? 'Erweiterte Meisterschaft' : 'Mastery', icon: '🌟' },
                { id: 'personal' as const, label: isDe ? 'Eigene Skills' : 'Custom', icon: '✨' },
              ].map((pill) => {
                const isActive = selectedScope === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setSelectedScope(pill.id)}
                    className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 text-xs ${
                      isActive
                        ? 'bg-[#2E4736] text-white shadow-xs'
                        : 'bg-white hover:bg-[#FAF7F2] text-stone-600 border border-[#DDD6C8]'
                    }`}
                  >
                    <span>{pill.icon}</span>
                    <span>{pill.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Grid der Skill-Karten */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredSkills.map((skill) => {
                const zoneBadge =
                  skill.zone === 'roots'
                    ? { label: isDe ? 'Wurzel' : isLv ? 'Sakne' : 'Root', bg: 'bg-amber-100/80 text-amber-900 border-amber-200' }
                    : skill.zone === 'trunk'
                    ? { label: isDe ? 'Stamm' : isLv ? 'Stumbrs' : 'Trunk', bg: 'bg-stone-200/80 text-stone-800 border-stone-300' }
                    : { label: isDe ? 'Krone' : isLv ? 'Vainags' : 'Crown', bg: 'bg-emerald-100/80 text-emerald-900 border-emerald-200' };

                return (
                  <div
                    key={skill.id}
                    onClick={() => setSelectedSkill(skill)}
                    className="p-4 bg-white rounded-2xl border border-[#DDD6C8] hover:border-[#2E4736]/60 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2.5">
                          <span className="p-2 rounded-xl bg-[#FAF7F2] border border-[#DDD6C8] group-hover:scale-105 transition-transform">
                            {renderSkillIcon(skill.iconName)}
                          </span>
                          <div>
                            <h4 className="text-xs font-bold text-[#1C261F]">
                              {skill.title}
                            </h4>
                            <span className="text-[10px] text-stone-500 block">
                              {skill.category}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {skill.scope === 'reset' && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                              Reset
                            </span>
                          )}
                          {skill.scope === 'expansion' && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                              {isDe ? 'Meister' : isLv ? 'Meistarība' : 'Mastery'}
                            </span>
                          )}
                          {(skill.scope === 'personal' || skill.custom) && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                              {isDe ? 'Eigen' : isLv ? 'Savs' : 'Custom'}
                            </span>
                          )}
                          <span
                            className={`text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${zoneBadge.bg}`}
                          >
                            {zoneBadge.label}
                          </span>
                          {skill.custom && onDeleteCustomSkill && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteCustomSkill(skill.id);
                              }}
                              className="text-stone-400 hover:text-red-600 p-1 rounded-lg"
                              title={isDe ? 'Skill löschen' : isLv ? 'Dzēst prasmi' : 'Delete skill'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="text-[11px] text-stone-600 leading-relaxed mb-3 line-clamp-2">
                        {skill.description}
                      </p>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-[#DDD6C8]/50">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-bold text-[#2E4736]">
                          {isDe ? `Stufe ${skill.level}` : isLv ? `${skill.level}. līmenis` : `Level ${skill.level}`} · {getSkillLevelLabel(skill.level, language)}
                        </span>
                        <span className="text-stone-500 font-medium">
                          {skill.progress}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-[#EDE8DE] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#2E4736] rounded-full transition-all duration-500"
                          style={{ width: `${skill.progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: IDENTITÄT & WERTE (KOMPASS) ================= */}
      {activeTab === 'identity' && (
        <div className="rooted-card p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DDD6C8] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#EAF0EB] flex items-center justify-center text-[#2E4736]">
                  <Compass className="w-4 h-4" />
                </div>
                <h2 className="text-lg font-serif font-bold text-[#1C261F]">
                  {t.identitySection}
                </h2>
              </div>
              <p className="text-xs text-stone-600 mt-1">
                {isDe
                  ? 'Verankere dein Selbstbild, deine Kernwerte und die Person, zu der du dich entfaltest (Identity Shift).'
                  : isLv
                  ? 'Nostiprini savu pašidentitāti, pamatvērtības un personību, par kuru tu veidojies (Identity Shift).'
                  : 'Anchor your self-image, core values, and the man you are stepping into (Identity Shift).'}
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
            {/* Name & Kernwerte */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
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

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                  {t.valuesLabel}
                </label>
                <div className="flex gap-2 mb-2">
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
                    placeholder={isDe ? 'Wert hinzufügen (z.B. Präsenz, Wahrhaftigkeit)' : isLv ? 'Pievienot vērtību' : 'Add value (e.g. Presence, Integrity)'}
                    className="flex-1 text-xs px-3 py-2 bg-white border border-[#DDD6C8] rounded-xl text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                  />
                  <button
                    type="button"
                    onClick={handleAddValue}
                    className="px-3.5 py-2 text-xs font-bold bg-[#EDE8DE] hover:bg-[#DDD6C8] text-[#1C261F] rounded-xl cursor-pointer transition-colors"
                  >
                    +
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 min-h-[28px]">
                  {profile.values.map((v) => (
                    <span
                      key={v}
                      className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#EAF0EB] text-[#2E4736] px-2.5 py-0.5 rounded-full border border-[#BFD4C3]"
                    >
                      {v}
                      <button
                        type="button"
                        onClick={() => handleRemoveValue(v)}
                        className="text-stone-400 hover:text-red-600 font-bold ml-1 cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Wurzeln gestärkt durch deine Routinen (Value Vitality & Habit Reinforcement) */}
            {valueVitalities.length > 0 && (
              <div className="p-5 bg-white rounded-2xl border border-[#DDD6C8] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[#1C261F]">
                    <span className="p-1.5 rounded-lg bg-[#EAF0EB] text-[#2E4736]">
                      <Sprout className="w-4 h-4" />
                    </span>
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider">
                        {isDe
                          ? 'Wurzeln gestärkt durch deine Routinen'
                          : isLv
                          ? 'Saknes, ko stiprina tavas rutīnas'
                          : 'Roots Nourished by Your Routines'}
                      </h4>
                      <p className="text-[11px] text-stone-500">
                        {isDe
                          ? 'Vitalität deiner Werte basierend auf deinen täglichen Gewohnheiten der letzten 7 & 30 Tage.'
                          : isLv
                          ? 'Vērtību vitalitāte balstoties uz taviem ikdienas ieradumiem.'
                          : 'Vitality of your core values nurtured through daily habit completions.'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {valueVitalities.map((item) => {
                    const statusMeta =
                      item.status === 'blooming'
                        ? {
                            label: isDe ? 'In Blüte 🌺' : isLv ? 'Zied 🌺' : 'Blooming 🌺',
                            badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
                            bar: 'bg-emerald-600',
                          }
                        : item.status === 'growing'
                        ? {
                            label: isDe ? 'Im Wachstum 🌱' : isLv ? 'Aug 🌱' : 'Growing 🌱',
                            badge: 'bg-amber-100 text-amber-800 border-amber-200',
                            bar: 'bg-amber-600',
                          }
                        : {
                            label: isDe ? 'Ruhend 🍂' : isLv ? 'Miera stāvoklī 🍂' : 'Resting 🍂',
                            badge: 'bg-stone-100 text-stone-600 border-stone-200',
                            bar: 'bg-stone-400',
                          };

                    return (
                      <div
                        key={item.value}
                        className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#DDD6C8]/80 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#1C261F] flex items-center gap-1.5">
                            <span>🌱</span>
                            <span>{item.value}</span>
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusMeta.badge}`}
                          >
                            {statusMeta.label}
                          </span>
                        </div>

                        {/* Vitality Progress Bar */}
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px] text-stone-500 font-medium">
                            <span>{isDe ? 'Vitalitäts-Grad' : 'Vitality Score'}</span>
                            <span className="font-bold text-[#1C261F]">{item.vitalityScore}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-[#EDE8DE] rounded-full overflow-hidden">
                            <div
                              className={`h-full ${statusMeta.bar} rounded-full transition-all duration-500`}
                              style={{ width: `${item.vitalityScore}%` }}
                            />
                          </div>
                        </div>

                        {/* Stats Breakdown */}
                        <div className="grid grid-cols-3 gap-1.5 pt-1 text-center">
                          <div className="bg-white/80 p-1.5 rounded-lg border border-[#DDD6C8]/60">
                            <span className="text-[9px] text-stone-500 block uppercase tracking-wider">
                              {isDe ? '7 Tage' : '7 Days'}
                            </span>
                            <span className="text-xs font-bold text-[#1C261F]">
                              {item.completions7d}
                            </span>
                          </div>
                          <div className="bg-white/80 p-1.5 rounded-lg border border-[#DDD6C8]/60">
                            <span className="text-[9px] text-stone-500 block uppercase tracking-wider">
                              {isDe ? '30 Tage' : '30 Days'}
                            </span>
                            <span className="text-xs font-bold text-[#1C261F]">
                              {item.completions30d}
                            </span>
                          </div>
                          <div className="bg-white/80 p-1.5 rounded-lg border border-[#DDD6C8]/60">
                            <span className="text-[9px] text-stone-500 block uppercase tracking-wider">
                              {isDe ? 'Gesamt' : 'Total'}
                            </span>
                            <span className="text-xs font-bold text-[#2E4736]">
                              {item.totalCompletions}
                            </span>
                          </div>
                        </div>

                        {/* Linked Habits */}
                        <div className="pt-1">
                          <span className="text-[10px] text-stone-500 block mb-1">
                            {isDe ? 'Nährende Routinen:' : 'Nourishing Routines:'}
                          </span>
                          {item.linkedHabits.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {item.linkedHabits.map((h) => (
                                <span
                                  key={h.id}
                                  className="text-[10px] font-medium bg-white px-2 py-0.5 rounded-md border border-[#DDD6C8] text-[#1C261F] inline-flex items-center gap-1"
                                >
                                  <span>✓</span>
                                  <span>{h.title}</span>
                                  <span className="text-[9px] text-emerald-700 font-bold">
                                    ({h.completedDates.length}x)
                                  </span>
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-[10px] italic text-stone-400">
                              {isDe
                                ? 'Noch keine Routine verknüpft (im Gewohnheiten-Tab zuweisen)'
                                : 'No routine linked yet (assign in Habits tab)'}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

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
                  placeholder={isDe ? 'Z. B. Ein einziger klarer Schritt am Tag reicht aus, um mein Buch und die Brotherhood voranzubringen.' : isLv ? 'Piemēram, viens skaidrs solis dienā ir pietiekams...' : 'E.g., A single grounded action a day is enough to move my life and mission forward.'}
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
                  {isDe ? '🌱 Tägliche Reflexionsfrage' : isLv ? '🌱 Ikdienas refleksijas jautājums' : '🌱 Daily Reflection Question'}
                </span>
                <p className="text-xs font-serif font-semibold text-[#1C261F] leading-snug">
                  {isDe ? `„${selectedSkill.reflectionPrompt}“` : `"${selectedSkill.reflectionPrompt}"`}
                </p>
              </div>
            )}

            {/* If skill-values is selected, show Core Value Vitality Overview */}
            {selectedSkill.id === 'skill-values' && valueVitalities.length > 0 && (
              <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#2E4736] block">
                  {isDe ? '🌱 Vitalität der Kernwerte' : isLv ? '🌱 Pamatvērtību vitalitāte' : '🌱 Core Value Vitality'}
                </span>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {valueVitalities.map((vv) => (
                    <div
                      key={vv.value}
                      className="flex items-center justify-between text-xs p-2 rounded-xl bg-[#FAF7F2] border border-[#DDD6C8]/60"
                    >
                      <div className="flex items-center gap-1.5">
                        <span>{vv.status === 'blooming' ? '🌺' : vv.status === 'growing' ? '🌱' : '🍂'}</span>
                        <span className="font-semibold text-[#1C261F]">{vv.value}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px]">
                        <span className="text-stone-500">{vv.completions7d}x / 7d</span>
                        <span className="font-bold text-[#2E4736]">{vv.vitalityScore}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* If habits are linked directly to this skill */}
            {(() => {
              const linkedHabits = state.habits.filter((h) => h.linkedSkillId === selectedSkill.id);
              if (linkedHabits.length === 0) return null;
              return (
                <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#2E4736] block">
                    {isDe ? '🌿 Nährende Routinen für diese Fähigkeit' : isLv ? '🌿 Rutīnas šai prasmei' : '🌿 Routines Nourishing this Skill'}
                  </span>
                  <div className="space-y-1">
                    {linkedHabits.map((lh) => (
                      <div
                        key={lh.id}
                        className="flex items-center justify-between text-xs p-2 rounded-xl bg-[#FAF7F2] border border-[#DDD6C8]/60"
                      >
                        <span className="font-medium text-[#1C261F]">✓ {lh.title}</span>
                        <span className="text-[10px] text-[#2E4736] font-bold">
                          {lh.completedDates.length} {isDe ? 'Abschlüsse' : isLv ? 'pabeigti' : 'completions'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="text-center pt-2 space-y-2">
              {onOpenBook && (
                <button
                  type="button"
                  onClick={() => {
                    const skillMap: Record<string, string> = {
                      'skill-grounding': 'kapitel-1-die-wurzeln',
                      'skill-values': 'kapitel-2-das-innere-gesetz',
                      'skill-return': 'kapitel-3-die-schamfreie-rueckkehr',
                      'skill-book': 'kapitel-1-die-wurzeln',
                    };
                    const chapterId = skillMap[selectedSkill.id] || 'kapitel-1-die-wurzeln';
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
      )}

      {/* ================= MODAL: EIGENEN SKILL HINZUFÜGEN ================= */}
      {isAddSkillOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C261F]/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-[#FAF7F2] border border-[#DDD6C8] rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold font-serif text-[#1C261F]">
                {isDe ? 'Neuen Skill-Knoten anlegen' : isLv ? 'Izveidot jaunu prasmi' : 'Create New Skill Node'}
              </h3>
              <button
                type="button"
                onClick={() => setIsAddSkillOpen(false)}
                className="p-1 rounded-lg hover:bg-[#EDE8DE] text-stone-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomSkill} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  {isDe ? 'Lebensbaum-Zone' : isLv ? 'Dzīves koka zona' : 'Tree of Life Zone'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'roots' as const, label: isDe ? '🌱 Wurzeln' : isLv ? '🌱 Saknes' : '🌱 Roots' },
                    { id: 'trunk' as const, label: isDe ? '🪵 Stamm' : isLv ? '🪵 Stumbrs' : '🪵 Trunk' },
                    { id: 'crown' as const, label: isDe ? '🍃 Krone' : isLv ? '🍃 Vainags' : '🍃 Crown' },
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
                  placeholder={isDe ? 'z. B. Brotherhood & Kommunikation' : isLv ? 'piem., Brālība un komunikācija' : 'e.g., Brotherhood & Communication'}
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

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddSkillOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900 rounded-xl"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  {isDe ? 'Skill verankern' : isLv ? 'Nostiprināt prasmi' : 'Anchor Skill'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
