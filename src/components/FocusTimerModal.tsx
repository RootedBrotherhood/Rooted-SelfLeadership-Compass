import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  X,
  Wind,
  Droplets,
  Activity,
  Smile,
} from 'lucide-react';

interface FocusTimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultFocusTitle?: string;
}

const STOIC_QUOTES = [
  {
    text: 'Du hast die Macht über deinen Geist – nicht über äußere Ereignisse. Erkenne das, und du wirst Stärke finden.',
    author: 'Marcus Aurelius',
  },
  {
    text: 'Tue weniger, aber tue es mit ganzem Herzen.',
    author: 'Seneca',
  },
  {
    text: 'Atme ein und wisse, dass du einatmest. Der gegenwärtige Moment ist der einzige, den du wirklich hast.',
    author: 'Thich Nhat Hanh',
  },
  {
    text: 'Ein Baum mit tiefen Wurzeln fürchtet keinen Sturm.',
    author: 'Altes Sprichwort',
  },
  {
    text: 'Nicht wer wenig hat, sondern wer mehr wünscht, ist arm.',
    author: 'Seneca',
  },
  {
    text: 'Konzentriere dich auf den Schritt vor dir – nicht auf die ganze Treppe.',
    author: 'Achtsamkeits-Lehre',
  },
];

const BREAK_IMPULSES = [
  {
    id: 'box-breathing',
    title: '🌬️ Box-Atmung (4-4-4-4)',
    description: '4 Sek. Einatmen — 4 Sek. Halten — 4 Sek. Ausatmen — 4 Sek. Halten. Wiederhole 4 Runden.',
    action: 'Beruhigt das vegetative Nervensystem sofort und bringt dich zurück in deinen Körper.',
    icon: <Wind className="w-5 h-5 text-emerald-600" />,
  },
  {
    id: 'movement',
    title: '🤸 Körperliche Vitalität & Bewegung',
    description: 'Stehe auf! Mache 5–10 Liegestütze oder Kniebeugen und lockere deine Schultern.',
    action: 'Aktiviert den Blutkreislauf und löst Verspannungen vom Sitzen.',
    icon: <Activity className="w-5 h-5 text-amber-600" />,
  },
  {
    id: 'hydration',
    title: '💧 Frisches Wasser & Blick in die Ferne',
    description: 'Trinke ein ganzes Glas Wasser bewusst in kleinen Schlucken. Schaue 60 Sekunden aus dem Fenster in den Himmel.',
    action: 'Entlastet deine Augenmuskeln und rehydriert dein Gehirn.',
    icon: <Droplets className="w-5 h-5 text-sky-600" />,
  },
  {
    id: 'grounding',
    title: '🌱 Spüre deine Wurzeln',
    description: 'Stelle beide Füße flach auf den Boden. Schließe kurz die Augen. Wo spürst du Kontakt zur Erde?',
    action: 'Verbindet dich mit dem Hier und Jetzt – raus aus dem Gedankenkarussell.',
    icon: <Smile className="w-5 h-5 text-[#2E4736]" />,
  },
];

// Sanfter Web-Audio Chime
function playChime() {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime); // 528 Hz - "Love / Healing Frequency"
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.3);

    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.6);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 1.6);
  } catch (_) {}
}

export const FocusTimerModal: React.FC<FocusTimerModalProps> = ({
  isOpen,
  onClose,
  defaultFocusTitle = 'Heutiger Kernschritt',
}) => {
  const [sessionType, setSessionType] = useState<'focus' | 'break'>('focus');
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [focusTitle, setFocusTitle] = useState(defaultFocusTitle);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [breakImpulseIndex, setBreakImpulseIndex] = useState(0);
  const [breathingPhase, setBreathingPhase] = useState<'Inhale' | 'Hold1' | 'Exhale' | 'Hold2'>('Inhale');

  const timerRef = useRef<any>(null);

  useEffect(() => {
    if (defaultFocusTitle) {
      setFocusTitle(defaultFocusTitle);
    }
  }, [defaultFocusTitle]);

  // Zufälliges Zitat beim Öffnen
  useEffect(() => {
    if (isOpen) {
      setQuoteIndex(Math.floor(Math.random() * STOIC_QUOTES.length));
      setBreakImpulseIndex(Math.floor(Math.random() * BREAK_IMPULSES.length));
    }
  }, [isOpen]);

  // Timer Tick
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setIsRunning(false);
            playChime();
            // Wechsel zwischen Fokus und Pause
            if (sessionType === 'focus') {
              setSessionType('break');
              setDurationMinutes(5);
              return 5 * 60;
            } else {
              setSessionType('focus');
              setDurationMinutes(25);
              return 25 * 60;
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isRunning, sessionType]);

  // Box-Breathing Takt (alle 4s Phase wechseln im Break)
  useEffect(() => {
    if (sessionType === 'break' && isRunning) {
      const breathInterval = setInterval(() => {
        setBreathingPhase((prev) => {
          if (prev === 'Inhale') return 'Hold1';
          if (prev === 'Hold1') return 'Exhale';
          if (prev === 'Exhale') return 'Hold2';
          return 'Inhale';
        });
      }, 4000);
      return () => clearInterval(breathInterval);
    }
  }, [sessionType, isRunning]);

  if (!isOpen) return null;

  const handleSelectDuration = (mins: number) => {
    setDurationMinutes(mins);
    setTimeLeft(mins * 60);
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(durationMinutes * 60);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeFormatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const currentQuote = STOIC_QUOTES[quoteIndex];
  const currentBreak = BREAK_IMPULSES[breakImpulseIndex];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="rooted-card w-full max-w-lg p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden bg-[#FAF7F2]">
        {/* Schließen Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-[#556358] hover:text-[#1C261F] hover:bg-[#EDE8DE] rounded-full transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modus Umschalter: Fokus vs. Achtsame Pause */}
        <div className="flex items-center justify-center gap-2 p-1 bg-[#EDE8DE] rounded-2xl max-w-xs mx-auto">
          <button
            type="button"
            onClick={() => {
              setSessionType('focus');
              handleSelectDuration(25);
            }}
            className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              sessionType === 'focus'
                ? 'bg-[#2E4736] text-white shadow-sm'
                : 'text-[#556358] hover:text-[#1C261F]'
            }`}
          >
            🎯 Fokus-Session
          </button>
          <button
            type="button"
            onClick={() => {
              setSessionType('break');
              handleSelectDuration(5);
            }}
            className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              sessionType === 'break'
                ? 'bg-[#8E644D] text-white shadow-sm'
                : 'text-[#556358] hover:text-[#1C261F]'
            }`}
          >
            🌿 Achtsame Pause
          </button>
        </div>

        {/* Titel des Fokus */}
        {sessionType === 'focus' ? (
          <div className="text-center space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#556358]">
              Aktueller Fokus
            </span>
            <input
              type="text"
              value={focusTitle}
              onChange={(e) => setFocusTitle(e.target.value)}
              placeholder="Woran arbeitest du gerade?"
              className="text-center font-serif text-lg font-bold text-[#1C261F] bg-transparent border-b border-transparent hover:border-[#DDD6C8] focus:border-[#2E4736] focus:outline-none w-full px-2 py-0.5"
            />
          </div>
        ) : (
          <div className="text-center space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8E644D]">
              Regeneration & Erdung
            </span>
            <h3 className="text-center font-serif text-lg font-bold text-[#1C261F]">
              Körper & Geist lockern
            </h3>
          </div>
        )}

        {/* Dauer Auswahl Buttons */}
        <div className="flex items-center justify-center gap-2">
          {sessionType === 'focus' ? (
            <>
              {[25, 45, 60].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => handleSelectDuration(mins)}
                  className={`px-3 py-1 text-xs rounded-lg font-medium transition-colors cursor-pointer ${
                    durationMinutes === mins
                      ? 'bg-[#2E4736] text-white'
                      : 'bg-[#EDE8DE] text-[#556358] hover:bg-[#DDD6C8]'
                  }`}
                >
                  {mins} Min
                </button>
              ))}
            </>
          ) : (
            <>
              {[3, 5, 10].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => handleSelectDuration(mins)}
                  className={`px-3 py-1 text-xs rounded-lg font-medium transition-colors cursor-pointer ${
                    durationMinutes === mins
                      ? 'bg-[#8E644D] text-white'
                      : 'bg-[#EDE8DE] text-[#556358] hover:bg-[#DDD6C8]'
                  }`}
                >
                  {mins} Min Pause
                </button>
              ))}
            </>
          )}
        </div>

        {/* Große Zeitanzeige */}
        <div className="text-center py-2">
          <div className="font-mono text-6xl font-bold tracking-tight text-[#1C261F] select-none">
            {timeFormatted}
          </div>
        </div>

        {/* Timer Steuerung */}
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setIsRunning(!isRunning)}
            className={`px-6 py-3 rounded-2xl font-semibold text-sm inline-flex items-center gap-2 shadow-sm transition-all cursor-pointer ${
              sessionType === 'focus'
                ? 'bg-[#2E4736] text-white hover:bg-[#25392B]'
                : 'bg-[#8E644D] text-white hover:bg-[#785440]'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Pausieren</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>Starten</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="p-3 text-[#556358] hover:text-[#1C261F] hover:bg-[#EDE8DE] rounded-2xl transition-colors cursor-pointer"
            title="Zurücksetzen"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Unterer Bereich: Zitat während Fokus ODER Interaktive Pausen-Übung */}
        {sessionType === 'focus' ? (
          <div className="bg-white/70 rounded-2xl p-4 border border-[#DDD6C8]/60 text-center space-y-1.5 transition-all">
            <p className="text-xs italic text-[#1C261F] leading-relaxed">
              „{currentQuote.text}“
            </p>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#556358]">
              — {currentQuote.author}
            </span>
          </div>
        ) : (
          <div className="bg-white/90 rounded-2xl p-5 border border-[#DDD6C8]/60 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {currentBreak.icon}
                <span className="text-xs font-bold text-[#1C261F]">{currentBreak.title}</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setBreakImpulseIndex((prev) => (prev + 1) % BREAK_IMPULSES.length)
                }
                className="text-[10px] text-[#2E4736] font-semibold hover:underline cursor-pointer"
              >
                Anderer Impuls ↻
              </button>
            </div>

            <p className="text-xs text-[#1C261F] font-medium leading-relaxed">
              {currentBreak.description}
            </p>

            {currentBreak.id === 'box-breathing' && isRunning && (
              <div className="flex items-center justify-center gap-2 py-2 px-3 bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-200 text-xs font-semibold animate-pulse">
                <span>
                  {breathingPhase === 'Inhale' && '🫁 1. Einatmen (4 Sek.)'}
                  {breathingPhase === 'Hold1' && '⏸️ 2. Atem sanft halten (4 Sek.)'}
                  {breathingPhase === 'Exhale' && '💨 3. Ruhig ausatmen (4 Sek.)'}
                  {breathingPhase === 'Hold2' && '⏸️ 4. In der Stille verweilen (4 Sek.)'}
                </span>
              </div>
            )}

            <p className="text-[11px] text-[#556358] bg-[#FAF7F2] p-2.5 rounded-xl border border-[#DDD6C8]/40">
              💡 {currentBreak.action}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
