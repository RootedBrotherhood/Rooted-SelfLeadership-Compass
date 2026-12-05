import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import {
  IdentityProfile,
  Language,
  RootedState,
  ShadowObservation,
  ShadowPattern,
  SkillNode,
  TreePart,
} from '../types';
import { calculateSkillTree, calculateValueVitality, getAnnualRingProgress } from '../utils/skillTree';
import { getLocalDateString } from '../utils/date';
import { ShadowPatternTracker } from './ShadowPatternTracker';
import { TreeMetaphor } from './TreeMetaphor';

interface CompassTreeViewProps {
  state: RootedState;
  activeDaysCount: number;
  identity: IdentityProfile;
  language?: Language;
  initialPart?: TreePart | null;
  habitsNode?: React.ReactNode;
  goalsVisionNode?: (part: 'branches' | 'crown') => React.ReactNode;
  onSaveIdentity: (identity: IdentityProfile) => void;
  onSaveShadowPattern?: (pattern: ShadowPattern) => void;
  onDeleteShadowPattern?: (patternId: string) => void;
  onSaveShadowObservation?: (observation: ShadowObservation) => void;
  onDeleteShadowObservation?: (observationId: string) => void;
  onTransferPatternStepToToday?: (stepText: string, observationId: string) => boolean;
}

const parts: TreePart[] = ['soil', 'roots', 'trunk', 'branches', 'fruits', 'crown'];

const partLabels: Record<Language, Record<TreePart, string>> = {
  de: {
    soil: 'Boden',
    roots: 'Wurzeln',
    trunk: 'Stamm',
    branches: 'Äste',
    fruits: 'Früchte',
    crown: 'Krone',
  },
  en: {
    soil: 'Soil',
    roots: 'Roots',
    trunk: 'Trunk',
    branches: 'Branches',
    fruits: 'Fruits',
    crown: 'Crown',
  },
  lv: {
    soil: 'Augsne',
    roots: 'Saknes',
    trunk: 'Stumbrs',
    branches: 'Zari',
    fruits: 'Augļi',
    crown: 'Vainags',
  },
};

const copy = (language: Language) => {
  const isDe = language === 'de';
  const isLv = language === 'lv';
  return {
    title: isDe ? 'Dein Kompassbaum' : isLv ? 'Tavs Kompass koks' : 'Your Compass tree',
    subtitle: isDe
      ? 'Wähle einen Teil, um seine Ebene zu öffnen.'
      : isLv
      ? 'Izvēlies koka daļu, lai atvērtu tās līmeni.'
      : 'Choose a part to open its level.',
    open: isDe ? 'Ebene öffnen' : isLv ? 'Atvērt līmeni' : 'Open level',
    close: isDe ? 'Ebene schließen' : isLv ? 'Aizvērt līmeni' : 'Close level',
    back: isDe ? 'Zurück zum Baum' : isLv ? 'Atpakaļ pie koka' : 'Back to tree',
    save: isDe ? 'Speichern' : isLv ? 'Saglabāt' : 'Save',
    saved: isDe ? 'Gespeichert' : isLv ? 'Saglabāts' : 'Saved',
    addValue: isDe ? 'Wert hinzufügen' : isLv ? 'Pievienot vērtību' : 'Add a value',
    valuePlaceholder: isDe ? 'Wert, z. B. Präsenz' : isLv ? 'Vērtība, piem., klātbūtne' : 'Value, e.g. presence',
    name: isDe ? 'Name' : isLv ? 'Vārds' : 'Name',
    needs: isDe ? 'Was dich stärkt' : isLv ? 'Kas tevi stiprina' : 'What supports you',
    removeValue: isDe ? 'Wert entfernen' : isLv ? 'Noņemt vērtību' : 'Remove value',
    removeButton: isDe ? 'Entfernen' : isLv ? 'Noņemt' : 'Remove',
    progress: isDe ? 'Fortschritt' : isLv ? 'progress' : 'progress',
    rootsIntro: isDe
      ? 'Deine Werte geben Richtung. Ihre Gesundheit zeigt sich in den Gewohnheiten, die sie nähren.'
      : isLv
      ? 'Tavas vērtības dod virzienu. To veselību atspoguļo ieradumi, kas tās stiprina.'
      : 'Your values give direction. Their vitality reflects the habits that nourish them.',
    emptyValues: isDe ? 'Füge deinen ersten Wert hinzu.' : isLv ? 'Pievieno savu pirmo vērtību.' : 'Add your first value.',
    vitality: isDe ? 'Wurzel-Gesundheit' : isLv ? 'Sakņu veselība' : 'Root vitality',
    nourishedBy: isDe ? 'Nährende Gewohnheiten' : isLv ? 'Ieradumi, kas stiprina' : 'Nourishing habits',
    resting: isDe ? 'Ruhend – dein Fortschritt bleibt erhalten.' : isLv ? 'Mierā — progress saglabājas.' : 'Resting — your progress remains.',
    rings: isDe ? 'Jahresringe' : isLv ? 'Gada gredzeni' : 'Annual rings',
    noHabits: isDe ? 'Noch keine Gewohnheiten hinterlegt.' : isLv ? 'Vēl nav ieradumu.' : 'No habits added yet.',
    noGoals: isDe ? 'Hier wachsen deine Ziele und nächsten Schritte.' : isLv ? 'Šeit aug tavi mērķi un nākamie soļi.' : 'Your goals and next steps grow here.',
    noShadow: isDe ? 'Das Boden-Tool ist noch nicht verfügbar.' : isLv ? 'Augsnes rīks vēl nav pieejams.' : 'The soil tool is not available yet.',
    emptyFruitTitle: isDe ? 'Noch keine Früchte' : isLv ? 'Augļi vēl nav' : 'No fruits yet',
    emptyFruitBody: isDe
      ? 'Hier wird später sichtbar, was aus deinen täglichen Reflexionen gewachsen ist.'
      : isLv
      ? 'Vēlāk šeit būs redzams, kas izaudzis no tavām ikdienas pārdomām.'
      : 'This space will later show what has grown from your daily reflections.',
    currentIdentity: isDe ? 'Wer du heute bist' : isLv ? 'Kas tu esi šodien' : 'Who you are today',
    targetIdentity: isDe ? 'Wer du wirst' : isLv ? 'Par ko tu kļūsti' : 'Who you are becoming',
    longTermVision: isDe ? 'Langfristige Vision' : isLv ? 'Ilgtermiņa vīzija' : 'Long-term vision',
    empoweringBeliefs: isDe ? 'Stärkende Überzeugungen' : isLv ? 'Atbalstoši uzskati' : 'Empowering beliefs',
    limitingBeliefs: isDe ? 'Überzeugungen, die du loslassen möchtest' : isLv ? 'Uzskati, kurus vēlies atlaist' : 'Beliefs you want to release',
    ringsPause: isDe
      ? 'Ringe bleiben erhalten. Pausen entfernen keinen Fortschritt.'
      : isLv
      ? 'Gredzeni saglabājas. Pauzes neizdzēš progresu.'
      : 'Rings stay. Pauses never remove progress.',
  };
};

function partTitle(part: TreePart, language: Language): string {
  return partLabels[language][part];
}

export const CompassTreeView: React.FC<CompassTreeViewProps> = ({
  state,
  activeDaysCount,
  identity,
  language = 'en',
  initialPart = null,
  habitsNode,
  goalsVisionNode,
  onSaveIdentity,
  onSaveShadowPattern,
  onDeleteShadowPattern,
  onSaveShadowObservation,
  onDeleteShadowObservation,
  onTransferPatternStepToToday,
}) => {
  const text = copy(language);
  const [selectedPart, setSelectedPart] = useState<TreePart | null>(null);
  const [profile, setProfile] = useState(identity);
  const [newValue, setNewValue] = useState('');
  const [justSaved, setJustSaved] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => setProfile(identity), [identity]);
  useEffect(() => {
    setSelectedPart(initialPart);
  }, [initialPart]);

  useEffect(() => {
    if (!selectedPart) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        const dialog = closeButtonRef.current?.closest('[role="dialog"]');
        if (document.activeElement?.closest('[role="dialog"]') !== dialog) return;
        event.preventDefault();
        setSelectedPart(null);
        return;
      }
      if (event.key !== 'Tab') return;

      const dialog = closeButtonRef.current?.closest('[role="dialog"]');
      const focusable = dialog?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      openerRef.current?.focus();
    };
  }, [selectedPart]);

  const openPart = (part: TreePart) => {
    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSelectedPart(part);
  };
  const saveProfile = (event: React.FormEvent) => {
    event.preventDefault();
    onSaveIdentity(profile);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 2000);
  };
  const valueVitalities = calculateValueVitality(state);
  const skills = calculateSkillTree(state);

  const renderRoots = () => (
    <div className="space-y-5">
      <p className="text-sm text-[var(--text-muted)]">{text.rootsIntro}</p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSaveIdentity(profile);
          setJustSaved(true);
          window.setTimeout(() => setJustSaved(false), 2000);
        }}
        className="space-y-5"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-[var(--text-main)]">{text.name}</span>
            <input
              value={profile.name}
              onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--input-bg)] px-3 py-2.5 text-sm text-[var(--text-main)]"
            />
          </label>
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-[var(--text-main)]">{text.needs}</span>
            <textarea
              rows={2}
              value={(profile.needs ?? []).join('\n')}
              onChange={(event) => setProfile((current) => ({
                ...current,
                needs: event.target.value.split('\n').map((need) => need.trim()).filter(Boolean),
              }))}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--input-bg)] px-3 py-2.5 text-sm text-[var(--text-main)]"
            />
          </label>
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-[var(--text-main)]">{text.currentIdentity}</span>
            <textarea
              rows={3}
              value={profile.currentIdentity}
              onChange={(event) => setProfile((current) => ({ ...current, currentIdentity: event.target.value }))}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--input-bg)] px-3 py-2.5 text-sm text-[var(--text-main)]"
            />
          </label>
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-[var(--text-main)]">{text.empoweringBeliefs}</span>
            <textarea
              rows={3}
              value={profile.empoweringBeliefs}
              onChange={(event) => setProfile((current) => ({ ...current, empoweringBeliefs: event.target.value }))}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--input-bg)] px-3 py-2.5 text-sm text-[var(--text-main)]"
            />
          </label>
          <label className="block space-y-2 sm:col-span-2">
            <span className="text-sm font-semibold text-[var(--text-main)]">{text.limitingBeliefs}</span>
            <textarea
              rows={3}
              value={profile.limitingBeliefs}
              onChange={(event) => setProfile((current) => ({ ...current, limitingBeliefs: event.target.value }))}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--input-bg)] px-3 py-2.5 text-sm text-[var(--text-main)]"
            />
          </label>
        </div>
        <div className="flex gap-2">
          <input
            value={newValue}
            onChange={(event) => setNewValue(event.target.value)}
            placeholder={text.valuePlaceholder}
            aria-label={text.addValue}
            className="min-w-0 flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--input-bg)] px-3 py-2.5 text-sm text-[var(--text-main)]"
          />
          <button
            type="button"
            onClick={() => {
              const value = newValue.trim();
              if (!value || profile.values.includes(value)) return;
              setProfile((current) => ({ ...current, values: [...current.values, value] }));
              setNewValue('');
            }}
            className="min-h-11 rounded-xl bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-text)]"
          >
            {text.addValue}
          </button>
        </div>

        {profile.values.length === 0 ? (
          <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm text-[var(--text-muted)]">
            {text.emptyValues}
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {profile.values.map((value) => {
              const vitality = valueVitalities.find((item) => item.value === value);
              const score = vitality?.vitalityScore ?? 0;
              return (
                <section key={value} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold text-[var(--text-main)]">{value}</h3>
                    <button
                      type="button"
                      onClick={() => setProfile((current) => ({
                        ...current,
                        values: current.values.filter((item) => item !== value),
                      }))}
                      aria-label={`${text.removeValue}: ${value}`}
                      className="rounded-lg px-2 py-1 text-xs text-[var(--text-muted)] hover:bg-[var(--bg-muted)]"
                    >
                      {text.removeButton}
                    </button>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-xs">
                    <span className="text-[var(--text-muted)]">{text.vitality}</span>
                    <span className="font-semibold text-[var(--text-main)]">{score}%</span>
                  </div>
                  <div
                    className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--bg-muted)]"
                    role="progressbar"
                    aria-label={`${text.vitality}: ${value}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={score}
                  >
                    <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${score}%` }} />
                  </div>
                  <p className="mt-3 text-xs text-[var(--text-muted)]">
                    {text.nourishedBy}: {vitality?.linkedHabits.length
                      ? vitality.linkedHabits.map((habit) => habit.title).join(', ')
                      : text.resting}
                  </p>
                </section>
              );
            })}
          </div>
        )}
        <div className="flex justify-end">
          <button type="submit" className="min-h-11 rounded-xl bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-text)]">
            {justSaved ? text.saved : text.save}
          </button>
        </div>
      </form>
    </div>
  );

  const renderCrown = () => (
    <div className="space-y-6">
      <form onSubmit={saveProfile} className="space-y-4">
        {([
          ['targetIdentity', text.targetIdentity],
          ['longTermVision', text.longTermVision],
        ] as const).map(([field, label]) => (
          <label key={field} className="block space-y-2">
            <span className="text-sm font-semibold text-[var(--text-main)]">{label}</span>
            <textarea
              rows={3}
              value={profile[field]}
              onChange={(event) => setProfile((current) => ({ ...current, [field]: event.target.value }))}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--input-bg)] px-3 py-2.5 text-sm text-[var(--text-main)]"
            />
          </label>
        ))}
        <div className="flex justify-end">
          <button type="submit" className="min-h-11 rounded-xl bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-text)]">
            {justSaved ? text.saved : text.save}
          </button>
        </div>
      </form>
      {goalsVisionNode?.('crown')}
    </div>
  );

  const renderAnnualRings = () => (
    <section className="space-y-3">
      <div>
        <h3 className="font-serif text-lg font-semibold text-[var(--text-main)]">{text.rings}</h3>
        <p className="text-sm text-[var(--text-muted)]">{text.ringsPause}</p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {skills.map((skill: SkillNode) => {
          const progress = getAnnualRingProgress(skill);
          const zone = partLabels[language][skill.zone === 'roots' ? 'roots' : skill.zone === 'trunk' ? 'trunk' : 'crown'];
          return (
            <li key={skill.id} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="font-semibold text-[var(--text-main)]">{skill.title}</h4>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">{skill.category} · {zone}</p>
                </div>
                <span className="shrink-0 rounded-full bg-[var(--bg-muted)] px-2.5 py-1 text-xs text-[var(--text-main)]">
                  {skill.level}/5
                </span>
              </div>
              <div className="mt-4 flex items-center gap-1.5" aria-hidden="true">
                {Array.from({ length: progress.totalRings }, (_, index) => {
                  const percentage = index < progress.completedRings
                    ? 100
                    : index === progress.completedRings
                    ? progress.currentRingProgress
                    : 0;
                  return (
                    <span
                      key={index}
                      className="h-4 w-4 rounded-full border border-[var(--accent)]"
                      style={{
                        background: `conic-gradient(var(--accent) ${percentage}%, var(--bg-muted) ${percentage}%)`,
                      }}
                    />
                  );
                })}
                <span className="ml-1 text-xs text-[var(--text-muted)]">
                  {progress.completedRings} · {skill.progress}%
                </span>
              </div>
              <p className="sr-only">
                {progress.completedRings} {text.rings.toLowerCase()}, {skill.progress}% {text.progress}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );

  const renderPart = () => {
    if (!selectedPart) return null;
    if (selectedPart === 'roots') return renderRoots();
    if (selectedPart === 'crown') return renderCrown();
    if (selectedPart === 'branches') return goalsVisionNode?.('branches') ?? (
      <p className="text-sm text-[var(--text-muted)]">{text.noGoals}</p>
    );
    if (selectedPart === 'fruits') {
      return (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <h3 className="font-serif text-xl font-semibold text-[var(--text-main)]">{text.emptyFruitTitle}</h3>
          <p className="mt-2 text-sm text-[var(--text-muted)]">{text.emptyFruitBody}</p>
        </section>
      );
    }
    if (selectedPart === 'trunk') {
      return (
        <div className="space-y-8">
          {habitsNode ?? <p className="text-sm text-[var(--text-muted)]">{text.noHabits}</p>}
          {renderAnnualRings()}
        </div>
      );
    }

    if (
      onSaveShadowPattern &&
      onDeleteShadowPattern &&
      onSaveShadowObservation &&
      onDeleteShadowObservation
    ) {
      return (
        <ShadowPatternTracker
          patterns={state.shadowPatterns || []}
          observations={state.shadowObservations || []}
          language={language}
          isCloudConnected={Boolean(state.supabaseSettings?.connected)}
          isGuestSync={Boolean(
            state.supabaseSettings?.connected &&
              state.supabaseSettings?.syncKey &&
              !state.supabaseSettings.syncKey.startsWith('user_')
          )}
          existingTodayTaskTitles={(state.items || [])
            .filter((item) => item.date === getLocalDateString() && !item.isCompleted)
            .map((item) => item.title)}
          onSavePattern={onSaveShadowPattern}
          onDeletePattern={onDeleteShadowPattern}
          onSaveObservation={onSaveShadowObservation}
          onDeleteObservation={onDeleteShadowObservation}
          onTransferStepToToday={onTransferPatternStepToToday}
        />
      );
    }
    return <p className="text-sm text-[var(--text-muted)]">{text.noShadow}</p>;
  };

  return (
    <main className="mx-auto max-w-5xl space-y-5 pb-12">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-[var(--text-main)]">{text.title}</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">{text.subtitle}</p>
        </div>
      </header>

      <TreeMetaphor
        activeDaysCount={activeDaysCount}
        language={language}
        parts={parts}
        selectedPart={selectedPart}
        onSelectPart={openPart}
        partName={(part) => partTitle(part, language)}
        openLabel={text.open}
      />

      {selectedPart && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-0 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedPart(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="compass-level-title"
            className="flex h-full w-full flex-col overflow-hidden bg-[var(--bg-app)] text-[var(--text-main)] sm:h-[min(90vh,900px)] sm:max-w-5xl sm:rounded-3xl sm:border sm:border-[var(--border-strong)]"
          >
            <header className="flex shrink-0 items-center gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 sm:px-6">
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setSelectedPart(null)}
                aria-label={text.back}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] text-[var(--text-main)]"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <h2 id="compass-level-title" className="flex-1 font-serif text-xl font-semibold">
                {partTitle(selectedPart, language)}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedPart(null)}
                aria-label={text.close}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-muted)]"
              >
                <X className="h-5 w-5" />
              </button>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-7 sm:py-6">
              {renderPart()}
            </div>
          </section>
        </div>
      )}
    </main>
  );
};
