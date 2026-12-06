import React from 'react';
import { Sprout, Shield, Repeat, Target } from 'lucide-react';
import { Language, TreeZone } from '../types';
import { CompassLevel } from '../utils/compassNavigation';

interface TreeMetaphorProps {
  activeDaysCount: number;
  className?: string;
  compact?: boolean;
  language?: Language;
  /** `slot` draws only the tree, for the Kompass overlay to sit on top. */
  presentation?: 'card' | 'slot';
  selectedZone?: TreeZone | 'all';
  onSelectZone?: (zone: CompassLevel | 'all') => void;
  /** Hide the drawing when the page already shows its anchor. */
  artwork?: 'metaphor' | 'none';
}

export const TreeMetaphor: React.FC<TreeMetaphorProps> = ({
  activeDaysCount,
  className = '',
  compact = false,
  language = 'en',
  presentation = 'card',
  selectedZone = 'all',
  onSelectZone: zoneSelect,
  artwork = 'metaphor',
}) => {
  const onSelectZone = presentation === 'slot' ? undefined : zoneSelect;
  // Stufen-Texte für DE, EN, LV
  const isEn = language === 'en';
  const isLv = language === 'lv';

  let stage = 1;
  let stageTitle = isEn ? 'Tender Sprout' : isLv ? 'Maigs asns' : 'Zarter Keimling';
  let stageDescription = isEn
    ? 'The beginning of your journey. Every day you pause brings grounded strength.'
    : isLv
    ? 'Tava ceļojuma sākums. Katra diena, kurā apstājies, sniedz mieru.'
    : 'Der Beginn deiner Reise. Jeder Tag, an dem du kurz innehältst, schenkt Halt.';

  if (activeDaysCount >= 10) {
    stage = 4;
    stageTitle = isEn ? 'Rooted Tree' : isLv ? 'Iesakņojies koks' : 'Verwurzelter Baum';
    stageDescription = isEn
      ? 'Deep roots offer resilience — even on stormy days.'
      : isLv
      ? 'Dziļas saknes dod stabilitāti pat vētrainās dienās.'
      : 'Tiefe Wurzeln geben dir Stabilität – auch an stürmischen Tagen.';
  } else if (activeDaysCount >= 5) {
    stage = 3;
    stageTitle = isEn ? 'Growing Tree' : isLv ? 'Augošs koks' : 'Junger Baum';
    stageDescription = isEn
      ? 'New branches are expanding. Your steady rhythm is taking hold.'
      : isLv
      ? 'Pirmie zari aug. Tavs ritms kļūst jūtams.'
      : 'Erste Verzweigungen wachsen. Dein Rhythmus wird spürbar.';
  } else if (activeDaysCount >= 2) {
    stage = 2;
    stageTitle = isEn ? 'Young Sapling' : isLv ? 'Jauns stāds' : 'Kleiner Setzling';
    stageDescription = isEn
      ? 'Your roots are softly finding the soil. No rush, only gentle presence.'
      : isLv
      ? 'Tavas saknes lēnām ieaug zemē. Bez steigas un spiediena.'
      : 'Deine Wurzeln greifen langsam in die Erde. Kein Druck, nur behutsames Wachsen.';
  }

  const daysLabel = isEn
    ? `${activeDaysCount} ${activeDaysCount === 1 ? 'day' : 'days'}`
    : isLv
    ? `${activeDaysCount} ${activeDaysCount === 1 ? 'diena' : 'dienas'}`
    : `${activeDaysCount} ${activeDaysCount === 1 ? 'Tag' : 'Tage'}`;

  if (compact) {
    return (
      <div
        className={`flex items-center gap-1.5 px-2.5 py-1 bg-[#EAF0EB] border border-[#BFD4C3]/70 rounded-full text-[#203626] text-xs font-medium transition-all ${className}`}
      >
        <Sprout className="w-3.5 h-3.5 text-[#2E4736] flex-shrink-0" />
        <span className="hidden sm:inline">{stageTitle} · </span>
        <span className="font-semibold">{daysLabel}</span>
      </div>
    );
  }

  const isZoneActive = (zone: TreeZone) => selectedZone === 'all' || selectedZone === zone;
  const handleZoneKeyDown = (event: React.KeyboardEvent<SVGGElement>, zone: CompassLevel) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectZone?.(zone);
    }
  };
  const handleNestedZoneClick = (zone: CompassLevel) => (event: React.MouseEvent<SVGElement>) => {
    event.stopPropagation();
    onSelectZone?.(zone);
  };

  const slot = presentation === 'slot';

  return (
    <div className={slot ? `h-full w-full ${className}` : `bg-gradient-to-b from-[#FAF7F2] to-[#F2EDE4] border border-[#DDD6C8] rounded-3xl p-6 text-center shadow-xs transition-all ${className}`}>
      {artwork !== 'none' && (
      <div className={slot ? 'h-full w-full' : 'relative w-48 h-48 mx-auto mb-3 flex items-center justify-center'}>
        <svg
          viewBox="0 0 200 200"
          className="w-full h-full drop-shadow-sm select-none transition-all duration-700 ease-out"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Himmel / Sanfter Hintergrundkreis */}
          <circle cx="100" cy="95" r="72" fill="#EAF0EB" opacity="0.6" />
          
          {/* Sanfte Sonne im Hintergrund */}
          <circle cx="145" cy="52" r="16" fill="#F8E3B6" opacity="0.75" />

          {/* Erdboden-Horizont */}
          <path
            d="M 20 130 Q 100 126 180 130 L 180 190 L 20 190 Z"
            fill="#DDD3C1"
            opacity="0.85"
            className={onSelectZone ? 'cursor-pointer' : undefined}
            onClick={() => onSelectZone?.('soil')}
          />
          <path
            d="M 20 130 Q 100 126 180 130"
            stroke="#8E644D"
            strokeWidth="2.5"
            strokeLinecap="round"
            className={onSelectZone ? 'cursor-pointer' : undefined}
            role={onSelectZone ? 'button' : undefined}
            tabIndex={onSelectZone ? 0 : undefined}
            aria-label={isEn ? 'Open soil level' : isLv ? 'Atvērt augsnes līmeni' : 'Boden-Ebene öffnen'}
            onClick={() => onSelectZone?.('soil')}
            onKeyDown={(event) => handleZoneKeyDown(event, 'soil')}
          />

          {/* ================= KRONE (Crown) - Interaktive Gruppe ================= */}
          <g
            className={`transition-opacity duration-300 ${isZoneActive('crown') ? 'opacity-100' : 'opacity-35'} ${onSelectZone ? 'cursor-pointer hover:opacity-100' : ''}`}
            role={onSelectZone ? 'button' : undefined}
            tabIndex={onSelectZone ? 0 : undefined}
            aria-label={isEn ? 'Open crown level: vision' : isLv ? 'Atvērt vainaga līmeni: vīzija' : 'Kronen-Ebene öffnen: Vision'}
            onClick={() => onSelectZone?.('crown')}
            onKeyDown={(event) => handleZoneKeyDown(event, 'crown')}
          >
            {/* Stufe 1 Krone */}
            {stage === 1 && (
              <g>
                <path
                  d="M 100 104 C 88 100 82 88 94 92 C 99 94 100 100 100 104 Z"
                  fill="#7E9F88"
                />
                <path
                  d="M 100 100 C 112 96 118 84 106 88 C 101 90 100 96 100 100 Z"
                  fill="#5A7D65"
                />
              </g>
            )}

            {/* Stufe 2 Krone */}
            {stage === 2 && (
              <g>
                <path
                  d="M 99 105 C 80 100 75 82 92 88 C 98 90 99 100 99 105 Z"
                  fill="#7E9F88"
                />
                <path
                  d="M 101 98 C 120 92 125 76 108 82 C 102 84 101 94 101 98 Z"
                  fill="#5A7D65"
                />
                <ellipse cx="100" cy="80" rx="14" ry="12" fill="#5A7D65" />
                <ellipse cx="94" cy="76" rx="10" ry="9" fill="#7E9F88" />
              </g>
            )}

            {/* Stufe 3 Krone */}
            {stage === 3 && (
              <g>
                <circle cx="76" cy="72" r="18" fill="#5A7D65" opacity="0.9" />
                <circle cx="124" cy="68" r="18" fill="#5A7D65" opacity="0.9" />
                <circle cx="100" cy="60" r="24" fill="#3D5A45" />
                <circle cx="100" cy="56" r="18" fill="#7E9F88" opacity="0.75" />
              </g>
            )}

            {/* Stufe 4 Krone */}
            {stage === 4 && (
              <g>
                <circle cx="68" cy="58" r="22" fill="#3D5A45" />
                <circle cx="132" cy="54" r="22" fill="#3D5A45" />
                <circle cx="100" cy="46" r="32" fill="#2E4736" />
                <circle cx="86" cy="42" r="22" fill="#4B6E54" />
                <circle cx="114" cy="40" r="22" fill="#7E9F88" opacity="0.85" />
                {/* Frucht- / Sternchen-Details */}
                <circle
                  cx="84"
                  cy="48"
                  r="3"
                  fill="#D97706"
                  className={onSelectZone ? 'cursor-pointer' : undefined}
                  onClick={handleNestedZoneClick('fruits')}
                />
                <circle
                  cx="116"
                  cy="52"
                  r="3"
                  fill="#D97706"
                  className={onSelectZone ? 'cursor-pointer' : undefined}
                  onClick={handleNestedZoneClick('fruits')}
                />
                <circle
                  cx="100"
                  cy="34"
                  r="3"
                  fill="#D97706"
                  className={onSelectZone ? 'cursor-pointer' : undefined}
                  onClick={handleNestedZoneClick('fruits')}
                />
              </g>
            )}
          </g>

          {/* ================= STAMM (Trunk) - Interaktive Gruppe ================= */}
          <g
            className={`transition-opacity duration-300 ${isZoneActive('trunk') ? 'opacity-100' : 'opacity-35'} ${onSelectZone ? 'cursor-pointer hover:opacity-100' : ''}`}
            role={onSelectZone ? 'button' : undefined}
            tabIndex={onSelectZone ? 0 : undefined}
            aria-label={isEn ? 'Open trunk level: routines' : isLv ? 'Atvērt stumbra līmeni: rutīnas' : 'Stamm-Ebene öffnen: Routinen'}
            onClick={() => onSelectZone?.('trunk')}
            onKeyDown={(event) => handleZoneKeyDown(event, 'trunk')}
          >
            {stage === 1 && (
              <path
                d="M 100 130 Q 98 110 100 100"
                stroke="#5A7D65"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            )}
            {stage === 2 && (
              <path
                d="M 100 130 Q 97 105 100 85"
                stroke="#6E4C38"
                strokeWidth="4"
                strokeLinecap="round"
              />
            )}
            {stage === 3 && (
              <g>
                <path
                  d="M 100 130 L 100 88"
                  stroke="#543B2B"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <path
                  d="M 100 100 Q 82 86 78 78"
                  stroke="#543B2B"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  className={onSelectZone ? 'cursor-pointer' : undefined}
                  onClick={handleNestedZoneClick('branches')}
                />
                <path
                  d="M 100 94 Q 118 82 122 74"
                  stroke="#543B2B"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  className={onSelectZone ? 'cursor-pointer' : undefined}
                  onClick={handleNestedZoneClick('branches')}
                />
              </g>
            )}
            {stage === 4 && (
              <g>
                <path
                  d="M 96 130 Q 98 90 95 75 L 105 75 Q 102 90 104 130 Z"
                  fill="#543B2B"
                />
                <path
                  d="M 96 85 Q 74 72 68 64"
                  stroke="#543B2B"
                  strokeWidth="4"
                  strokeLinecap="round"
                  className={onSelectZone ? 'cursor-pointer' : undefined}
                  onClick={handleNestedZoneClick('branches')}
                />
                <path
                  d="M 104 80 Q 126 68 132 58"
                  stroke="#543B2B"
                  strokeWidth="4"
                  strokeLinecap="round"
                  className={onSelectZone ? 'cursor-pointer' : undefined}
                  onClick={handleNestedZoneClick('branches')}
                />
              </g>
            )}
          </g>

          {/* ================= WURZELN (Roots) - Interaktive Gruppe ================= */}
          <g
            className={`transition-opacity duration-300 ${isZoneActive('roots') ? 'opacity-100' : 'opacity-35'} ${onSelectZone ? 'cursor-pointer hover:opacity-100' : ''}`}
            role={onSelectZone ? 'button' : undefined}
            tabIndex={onSelectZone ? 0 : undefined}
            aria-label={isEn ? 'Open roots level: values and identity' : isLv ? 'Atvērt sakņu līmeni: vērtības un identitāte' : 'Wurzel-Ebene öffnen: Werte und Identität'}
            onClick={() => onSelectZone?.('roots')}
            onKeyDown={(event) => handleZoneKeyDown(event, 'roots')}
          >
            {/* Feine zentrale Wurzel */}
            <path
              d="M 100 130 Q 98 145 102 160"
              stroke="#6E4C38"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {stage >= 2 && (
              <>
                <path
                  d="M 99 135 Q 85 145 76 162"
                  stroke="#6E4C38"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M 101 135 Q 115 148 124 164"
                  stroke="#6E4C38"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </>
            )}
            {stage >= 3 && (
              <>
                <path
                  d="M 100 145 Q 92 165 94 182"
                  stroke="#543B2B"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M 100 145 Q 108 165 106 182"
                  stroke="#543B2B"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M 80 155 Q 68 165 60 178"
                  stroke="#6E4C38"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <path
                  d="M 120 155 Q 132 165 140 178"
                  stroke="#6E4C38"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </>
            )}
            {stage >= 4 && (
              <>
                <path
                  d="M 98 132 Q 60 145 42 165"
                  stroke="#543B2B"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M 102 132 Q 140 145 158 165"
                  stroke="#543B2B"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </>
            )}
          </g>
        </svg>
      </div>
      )}

      {/* Text Info */}
      {!slot && <div className="max-w-md mx-auto space-y-1.5">
        <span className="inline-block px-3 py-1 bg-[#EAF0EB] text-[#2E4736] text-xs font-bold rounded-full uppercase tracking-wider">
          {stageTitle} · {activeDaysCount}{' '}
          {isEn
            ? activeDaysCount === 1 ? 'day' : 'days'
            : isLv
            ? activeDaysCount === 1 ? 'diena' : 'dienas'
            : activeDaysCount === 1 ? 'Tag' : 'Tage'}{' '}
          {isEn ? 'present' : isLv ? 'klātienē' : 'präsent'}
        </span>
        <p className="text-[#1C261F] text-sm font-medium">
          {stageDescription}
        </p>
        <p className="text-stone-500 text-xs italic">
          {isEn
            ? 'No loss of progress during pauses. Your roots stay firmly in the ground.'
            : isLv
            ? 'Nav progresa zuduma pauzēs. Tavas saknes paliek stingri zemē.'
            : 'Kein Verlust von Fortschritt bei Pausen. Deine Wurzeln bleiben fest im Boden.'}
        </p>
      </div>}

      {/* Tree level navigation */}
      {onSelectZone && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-4 mt-4 border-t border-[#DDD6C8]/60">
          <button
            type="button"
            onClick={() => onSelectZone('soil')}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white border border-[#DDD6C8] text-stone-600 hover:border-[#BFD4C3] cursor-pointer"
          >
            {isEn ? 'Soil' : isLv ? 'Augsne' : 'Boden'}
          </button>
          <button
            type="button"
            onClick={() => onSelectZone('roots')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              'bg-white border border-[#DDD6C8] text-stone-600 hover:border-[#BFD4C3]'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>{isEn ? 'Roots' : isLv ? 'Saknes' : 'Wurzeln'}</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectZone('trunk')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              'bg-white border border-[#DDD6C8] text-stone-600 hover:border-[#BFD4C3]'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
            <span>{isEn ? 'Trunk' : isLv ? 'Stumbrs' : 'Stamm'}</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectZone('branches')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              'bg-white border border-[#DDD6C8] text-stone-600 hover:border-[#BFD4C3]'
            }`}
          >
            <Target className="w-3.5 h-3.5" />
            <span>{isEn ? 'Branches' : isLv ? 'Zari' : 'Äste'}</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectZone('fruits')}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white border border-[#DDD6C8] text-stone-600 hover:border-[#BFD4C3] cursor-pointer"
          >
            {isEn ? 'Fruits' : isLv ? 'Augļi' : 'Früchte'}
          </button>
          <button
            type="button"
            onClick={() => onSelectZone('crown')}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white border border-[#DDD6C8] text-stone-600 hover:border-[#BFD4C3] cursor-pointer"
          >
            {isEn ? 'Crown' : isLv ? 'Vainags' : 'Krone'}
          </button>
        </div>
      )}
    </div>
  );
};
