import React from 'react';
import { Apple, ChevronRight, GitBranch, Leaf, Repeat, Shield, Sprout } from 'lucide-react';
import { Language, TreePart, TreeZone } from '../types';

interface TreeMetaphorProps {
  activeDaysCount: number;
  className?: string;
  language?: Language;
  parts?: TreePart[];
  selectedPart?: TreePart | null;
  onSelectPart?: (part: TreePart) => void;
  partName?: (part: TreePart) => string;
  openLabel?: string;
  selectedZone?: TreeZone | 'all';
  onSelectZone?: (zone: TreeZone | 'all') => void;
}

const icons = {
  soil: Sprout,
  roots: Shield,
  trunk: Repeat,
  branches: GitBranch,
  fruits: Apple,
  crown: Leaf,
};

const growthCopy = (activeDays: number, language: Language) => {
  if (language === 'de') return `${activeDays} ${activeDays === 1 ? 'Tag' : 'Tage'} Präsenz`;
  if (language === 'lv') return `${activeDays} ${activeDays === 1 ? 'diena' : 'dienas'} klātbūtnē`;
  return `${activeDays} ${activeDays === 1 ? 'day' : 'days'} present`;
};

export const TreeMetaphor: React.FC<TreeMetaphorProps> = ({
  activeDaysCount,
  className = '',
  language = 'en',
  parts = ['crown', 'fruits', 'branches', 'trunk', 'roots', 'soil'],
  selectedPart = null,
  onSelectPart,
  partName,
  openLabel = language === 'de' ? 'Ebene öffnen' : language === 'lv' ? 'Atvērt līmeni' : 'Open level',
  selectedZone = 'all',
  onSelectZone,
}) => (
  <section className={`rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6 ${className}`}>
    <div className="grid gap-5 md:grid-cols-[minmax(180px,0.7fr)_minmax(280px,1fr)] md:items-center">
      <div className="flex flex-col items-center">
        <svg
          viewBox="0 0 180 190"
          role="img"
          aria-label={language === 'de' ? 'Baum mit sechs Ebenen' : language === 'lv' ? 'Koks ar sešiem līmeņiem' : 'Tree with six levels'}
          className="h-48 w-44"
        >
          <path d="M90 90V145M90 108L58 78M90 106L122 74" stroke="var(--accent)" strokeWidth="9" strokeLinecap="round" />
          <path d="M90 137L59 158M90 138L119 158M90 143L77 166M90 143L103 166" stroke="var(--rest)" strokeWidth="4" strokeLinecap="round" />
          <circle cx="90" cy="50" r="30" fill="var(--bg-accent-soft)" stroke="var(--accent)" strokeWidth="2" />
          <circle cx="60" cy="70" r="20" fill="var(--bg-accent-soft)" stroke="var(--accent)" strokeWidth="2" />
          <circle cx="120" cy="70" r="20" fill="var(--bg-accent-soft)" stroke="var(--accent)" strokeWidth="2" />
          <circle cx="71" cy="58" r="4" fill="var(--accent)" />
          <circle cx="110" cy="44" r="4" fill="var(--accent)" />
          <circle cx="125" cy="72" r="4" fill="var(--accent)" />
          <path d="M20 169Q90 160 160 169" stroke="var(--border-strong)" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <p className="mt-1 text-xs font-medium text-[var(--text-muted)]">{growthCopy(activeDaysCount, language)}</p>
      </div>

      <ol className="relative grid gap-2 sm:grid-cols-2 md:grid-cols-1">
        {parts.map((part) => {
          const Icon = icons[part];
          const legacyZone: TreeZone | 'all' =
            part === 'roots' || part === 'trunk' || part === 'crown' ? part : 'all';
          const label = partName?.(part) ?? (
            language === 'de'
              ? { soil: 'Boden', roots: 'Wurzeln', trunk: 'Stamm', branches: 'Äste', fruits: 'Früchte', crown: 'Krone' }[part]
              : language === 'lv'
              ? { soil: 'Augsne', roots: 'Saknes', trunk: 'Stumbrs', branches: 'Zari', fruits: 'Augļi', crown: 'Vainags' }[part]
              : { soil: 'Soil', roots: 'Roots', trunk: 'Trunk', branches: 'Branches', fruits: 'Fruits', crown: 'Crown' }[part]
          );
          const active = selectedPart === part || (selectedZone !== 'all' && selectedZone === legacyZone);
          return (
            <li key={part}>
              <button
                type="button"
                onClick={() => {
                  if (onSelectPart) onSelectPart(part);
                  else if (onSelectZone && legacyZone !== 'all') onSelectZone(legacyZone);
                }}
                aria-label={`${label} — ${openLabel}`}
                className={`flex min-h-12 w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--bg-accent-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-muted)]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-[var(--text-main)]">
                  {label}
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  </section>
);
