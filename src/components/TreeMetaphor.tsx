import React from 'react';
import { Sprout } from 'lucide-react';
import { Language } from '../types';

interface TreeMetaphorProps {
  activeDaysCount: number;
  className?: string;
  compact?: boolean;
  language?: Language;
}

export const TreeMetaphor: React.FC<TreeMetaphorProps> = ({
  activeDaysCount,
  className = '',
  compact = false,
  language = 'de',
}) => {
  // Stufen-Texte für DE, EN, LV
  const isEn = language === 'en';
  const isLv = language === 'lv';

  let stageTitle = isEn ? 'Tender Sprout' : isLv ? 'Maigs asns' : 'Zarter Keimling';
  let stageDescription = isEn
    ? 'The beginning of your journey. Every day you pause brings grounded strength.'
    : isLv
    ? 'Tava ceļojuma sākums. Katra diena, kurā apstājies, sniedz mieru.'
    : 'Der Beginn deiner Reise. Jeder Tag, an dem du kurz innehältst, schenkt Halt.';

  if (activeDaysCount >= 10) {
    stageTitle = isEn ? 'Rooted Tree' : isLv ? 'Iesakņojies koks' : 'Verwurzelter Baum';
    stageDescription = isEn
      ? 'Deep roots offer resilience — even on stormy days.'
      : isLv
      ? 'Dziļas saknes dod stabilitāti pat vētrainās dienās.'
      : 'Tiefe Wurzeln geben dir Stabilität – auch an stürmischen Tagen.';
  } else if (activeDaysCount >= 5) {
    stageTitle = isEn ? 'Growing Tree' : isLv ? 'Augošs koks' : 'Junger Baum';
    stageDescription = isEn
      ? 'New branches are expanding. Your steady rhythm is taking hold.'
      : isLv
      ? 'Pirmie zari aug. Tavs ritms kļūst jūtams.'
      : 'Erste Verzweigungen wachsen. Dein Rhythmus wird spürbar.';
  } else if (activeDaysCount >= 2) {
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
        className={`flex items-center gap-1.5 px-2 py-1 bg-[#EAF0EB] border border-[#BFD4C3]/70 rounded-full text-[#203626] text-xs font-medium transition-all ${className}`}
      >
        <Sprout className="w-3.5 h-3.5 text-[#2E4736] flex-shrink-0" />
        <span className="hidden sm:inline">{stageTitle} · </span>
        <span className="font-semibold">{daysLabel}</span>
      </div>
    );
  }

  return (
    <div className={`bg-gradient-to-b from-sand-100 to-sand-200/70 border border-sand-200 rounded-2xl p-6 text-center ${className}`}>
      {/* SVG Baum-Illustration */}
      <div className="relative w-44 h-44 mx-auto mb-3 flex items-center justify-center">
        <svg
          viewBox="0 0 200 200"
          className="w-full h-full drop-shadow-sm select-none transition-all duration-700 ease-out"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Himmel / Sanfter Hintergrundkreis */}
          <circle cx="100" cy="95" r="70" fill="#EBF1EC" opacity="0.6" />
          
          {/* Sanfte Sonne im Hintergrund */}
          <circle cx="140" cy="55" r="16" fill="#F8E3B6" opacity="0.75" />

          {/* Erdboden-Horizont */}
          <path
            d="M 20 130 Q 100 126 180 130 L 180 190 L 20 190 Z"
            fill="#D4C4AC"
            opacity="0.85"
          />
          <path
            d="M 20 130 Q 100 126 180 130"
            stroke="#8E644D"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Wurzeln (wachsen mit den Stufen) */}
          {/* Stufe 1: Feine zentrale Wurzel */}
          <path
            d="M 100 130 Q 98 145 102 160"
            stroke="#6E4C38"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="2 2"
          />

          {/* Stufe 2+: Seitliche Wurzeln */}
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

          {/* Stufe 3+: Tiefere Wurzeln */}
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

          {/* Stufe 4: Kräftiges verzweigtes Wurzelnetzwerk */}
          {stage >= 4 && (
            <>
              <path
                d="M 98 132 Q 60 145 42 165"
                stroke="#543B2B"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M 102 132 Q 140 145 158 165"
                stroke="#543B2B"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </>
          )}

          {/* Oberirdischer Wuchs */}
          {/* Stufe 1: Kleiner Keimling */}
          {stage === 1 && (
            <g>
              {/* Stängel */}
              <path
                d="M 100 130 Q 98 110 100 100"
                stroke="#5A7D65"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* Zartes linkes Blatt */}
              <path
                d="M 100 104 C 88 100 82 88 94 92 C 99 94 100 100 100 104 Z"
                fill="#7E9F88"
              />
              {/* Zartes rechtes Blatt */}
              <path
                d="M 100 100 C 112 96 118 84 106 88 C 101 90 100 96 100 100 Z"
                fill="#5A7D65"
              />
            </g>
          )}

          {/* Stufe 2: Setzling mit kräftigerem Stamm und mehreren Blättern */}
          {stage === 2 && (
            <g>
              <path
                d="M 100 130 Q 97 105 100 85"
                stroke="#6E4C38"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {/* Blätter links */}
              <path
                d="M 99 105 C 80 100 75 82 92 88 C 98 90 99 100 99 105 Z"
                fill="#7E9F88"
              />
              {/* Blätter rechts */}
              <path
                d="M 101 98 C 120 92 125 76 108 82 C 102 84 101 94 101 98 Z"
                fill="#5A7D65"
              />
              {/* Krone oben */}
              <ellipse cx="100" cy="80" rx="14" ry="12" fill="#5A7D65" />
              <ellipse cx="94" cy="76" rx="10" ry="9" fill="#7E9F88" />
            </g>
          )}

          {/* Stufe 3: Junger Baum mit Baumkrone */}
          {stage === 3 && (
            <g>
              {/* Stamm */}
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
              />
              <path
                d="M 100 94 Q 118 82 122 74"
                stroke="#543B2B"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* Blätter-Wolken */}
              <circle cx="76" cy="72" r="18" fill="#5A7D65" opacity="0.9" />
              <circle cx="124" cy="68" r="18" fill="#5A7D65" opacity="0.9" />
              <circle cx="100" cy="60" r="24" fill="#43614C" />
              <circle cx="100" cy="56" r="18" fill="#7E9F88" opacity="0.7" />
            </g>
          )}

          {/* Stufe 4: Verwurzelter, vollwertiger Baum */}
          {stage === 4 && (
            <g>
              {/* Kräftiger Stamm */}
              <path
                d="M 96 130 Q 98 90 95 75 L 105 75 Q 102 90 104 130 Z"
                fill="#543B2B"
              />
              <path
                d="M 96 85 Q 74 72 68 64"
                stroke="#543B2B"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d="M 104 80 Q 126 68 132 58"
                stroke="#543B2B"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {/* Sanfte, volle Krone */}
              <circle cx="68" cy="58" r="22" fill="#43614C" />
              <circle cx="132" cy="54" r="22" fill="#43614C" />
              <circle cx="100" cy="46" r="32" fill="#344B3B" />
              <circle cx="86" cy="42" r="22" fill="#5A7D65" />
              <circle cx="114" cy="40" r="22" fill="#7E9F88" opacity="0.85" />
            </g>
          )}
        </svg>
      </div>

      <div className="max-w-md mx-auto">
        <span className="inline-block px-3 py-1 bg-sage-100 text-sage-800 text-xs font-semibold rounded-full uppercase tracking-wider mb-1.5">
          {stageTitle} · {activeDaysCount} {activeDaysCount === 1 ? 'Tag' : 'Tage'} präsent
        </span>
        <p className="text-sage-800 text-sm font-medium mb-1">
          {stageDescription}
        </p>
        <p className="text-sage-600 text-xs italic">
          Kein Verlust von Fortschritt, wenn du eine Pause machst. Deine Wurzeln bleiben fest im Boden.
        </p>
      </div>
    </div>
  );
};
