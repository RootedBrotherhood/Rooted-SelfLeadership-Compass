import React, { useState } from 'react';
import {
  Compass,
  CalendarDays,
  Flame,
  Repeat,
  Target,
  BookOpen,
  ArrowRight,
  ArrowLeft,
  Check,
  X,
  Sparkles,
} from 'lucide-react';
import { Language, RootedState } from '../types';
import { hapticSuccess, hapticSelection } from '../utils/haptics';

export type TourSectionKey = 'today' | 'reset' | 'habits' | 'goals' | 'tree' | 'book';

interface SectionTourModalProps {
  isOpen: boolean;
  section: TourSectionKey;
  language: Language;
  state: RootedState;
  onClose: () => void;
  onSaveStepAction?: (actionData: {
    section: TourSectionKey;
    focusStep?: string;
    resetIntention?: string;
    resetLevel?: 1 | 2;
    habitTitle?: string;
    goalTitle?: string;
    coreValue?: string;
    bookMode?: 'essence' | 'full';
  }) => void;
}

export const SectionTourModal: React.FC<SectionTourModalProps> = ({
  isOpen,
  section,
  language = 'de',
  state,
  onClose,
  onSaveStepAction,
}) => {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // Interactive Form Inputs for Station 3
  const [todayFocusInput, setTodayFocusInput] = useState<string>(
    state.todayFocusStep || ''
  );
  const [resetIntentionInput, setResetIntentionInput] = useState<string>(
    state.resetSettings?.day1Intention || ''
  );
  const [resetLevel, setResetLevel] = useState<1 | 2>(
    state.resetSettings?.level || 1
  );
  const [habitTitleInput, setHabitTitleInput] = useState<string>(
    '5 Minuten Morgen-Stille & Barfuß-Atmung'
  );
  const [goalTitleInput, setGoalTitleInput] = useState<string>(
    state.goals?.[0]?.title || 'Innere Ruhe & Gelassenheit im Alltag'
  );
  const [selectedCoreValue, setSelectedCoreValue] = useState<string>(
    state.identity?.values?.[0] || 'Präsenz & Bodenhaftung'
  );
  const [preferredBookMode, setPreferredBookMode] = useState<'essence' | 'full'>('essence');

  const isDe = language === 'de';
  const isLv = language === 'lv';

  if (!isOpen) return null;

  const handleNext = () => {
    hapticSelection();
    if (currentStep < 3) {
      setCurrentStep((prev) => (prev + 1) as 1 | 2 | 3);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    hapticSelection();
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as 1 | 2 | 3);
    }
  };

  const handleComplete = () => {
    hapticSuccess();
    if (onSaveStepAction) {
      onSaveStepAction({
        section,
        focusStep: todayFocusInput.trim(),
        resetIntention: resetIntentionInput.trim(),
        resetLevel,
        habitTitle: habitTitleInput.trim(),
        goalTitle: goalTitleInput.trim(),
        coreValue: selectedCoreValue,
        bookMode: preferredBookMode,
      });
    }
    onClose();
  };

  // Section Specific Content & Metadata
  const getSectionData = () => {
    switch (section) {
      case 'today':
        return {
          icon: CalendarDays,
          badge: isDe ? 'Heute & Tagesführung' : isLv ? 'Šodienas vadība' : 'Today & Daily Rhythm',
          title: isDe
            ? 'Dein ruhiger Kompass für den Tag'
            : isLv
            ? 'Tavs mierīgais dienas kompass'
            : 'Your Calm Daily Compass',
          subtitle: isDe
            ? 'Kein überfüllter Aufgabenberg, sondern ein machbarer Rhythmus in 3 Zyklen.'
            : isLv
            ? 'Trīs vienkārši cikli skaidrībai un reālai rīcībai.'
            : 'Not an overwhelming to-do mountain, but a doable 3-phase rhythm.',
          // Step 1: Philosophy
          philosophyTitle: isDe ? 'Das Prinzip: Weniger, aber wahrhaftig' : isLv ? 'Princips: Mazāk, bet īsti' : 'The Principle: Less, but True',
          philosophyText: isDe
            ? 'Rooted will dich nicht antreiben oder mit Notifications überfluten. Die Heute-Seite schenkt dir einen klaren Hafen: Ein 2-Minuten Morgen-Check-in zur Ausrichtung, deine Kern-Routinen als Anker und ein 90-Sekunden Abendspiegel zur Entlastung.'
            : isLv
            ? 'Rooted nemēģina tevi steidzināt. Tā dāvā skaidrību: 2 minūšu rīta pārbaude, tavas pamatrutīnas un 90 sekunžu vakara noslēgums.'
            : 'Rooted is designed not to rush you. The Today view offers a grounded haven: a 2-minute morning alignment, core routine anchors, and a 90-second evening reflection.',
          // Step 2: Daily Workflow
          workflowTitle: isDe ? 'Wie du diese Seite im Alltag nutzt' : isLv ? 'Kā to lietot ikdienā' : 'How to Use It Daily',
          workflowPoints: isDe
            ? [
                {
                  label: '1. Morgen (2 Min.):',
                  desc: 'Öffne den Check-In. Spüre dein Energielevel, formuliere deinen EINEN machbaren Kernschritt.',
                },
                {
                  label: '2. Tagsüber:',
                  desc: 'Hake Routinen ab. Bei Stress oder Hektik: Nutze den Minimalist-Modus (Pfeilsymbol oben), um alle Reize auszublenden.',
                },
                {
                  label: '3. Abend (90 Sek.):',
                  desc: 'Kurzer Tagesabschluss: Was hat geholfen? Was darf morgen einfacher sein? Danach ist Feierabend.',
                },
              ]
            : isLv
            ? [
                {
                  label: '1. Rīts (2 min):',
                  desc: 'Atver čekinu. Sajūti enerģiju un noformulē VIENU veicamu galveno soli.',
                },
                {
                  label: '2. Dienas gaitā:',
                  desc: 'Atzīmē rutīnas. Ja ir stress, ieslēdz minimālistisko režīmu, lai slāpētu stimulus.',
                },
                {
                  label: '3. Vakars (90 sek):',
                  desc: 'Īss noslēgums: kas palīdzēja? Kam rīt jābūt vienkāršākam? Tad diena ir galā.',
                },
              ]
            : [
                {
                  label: '1. Morning (2 min):',
                  desc: 'Open the check-in. Sense your energy, set your ONE doable key step.',
                },
                {
                  label: '2. During Day:',
                  desc: 'Check off habits. If overwhelmed, tap Minimalist Mode to mute distractions.',
                },
                {
                  label: '3. Evening (90 sec):',
                  desc: 'Reflect gently: What helped? What can be simpler tomorrow? Then close the day.',
                },
              ],
          // Step 3: Interactive Field
          actionTitle: isDe ? 'Dein erster Schritt für heute' : isLv ? 'Tavs pirmais solis šodien' : 'Your First Step Today',
          actionPrompt: isDe
            ? 'Welcher einzige, machbare Schritt schenkt dir heute echte Erleichterung oder Klarheit?'
            : isLv
            ? 'Kāds viens reāls solis šodien tev dotu patiesu mieru vai skaidrību?'
            : 'What single doable step would give you genuine relief or clarity today?',
        };

      case 'reset':
        return {
          icon: Flame,
          badge: isDe ? '10-Tage-Reset · Vorbereitung' : isLv ? '10 Dienu Reset · Sagatavošanās' : '10-Day Reset · Preparation',
          title: isDe
            ? 'Gemeinsamer Auftakt: nächsten Sonntag'
            : isLv
            ? 'Kopīgs starts: Nākamās nedēļas svētdienā'
            : 'Collective Kickoff: Next Week Sunday',
          subtitle: isDe
            ? '2-Wochen-Container (10 Praxistage mit Wochenende als Integrationspause & Kreis).'
            : isLv
            ? '2 nedēļu struktūra ar nedēļas nogales integrāciju un brālības apli.'
            : '2-week container (10 practice days with weekend integration & brotherhood circle).',
          philosophyTitle: isDe ? 'Früher Zugang & Vorbereitung' : isLv ? 'Agrā piekļuve & sagatavošanās' : 'Early Access & Preparation',
          philosophyText: isDe
            ? 'Die App ist vorab freigeschaltet, damit du dich in aller Ruhe orientieren, deine Routinen vorbereiten und dein Ziel für den Reset definieren kannst. Am Sonntag starten wir alle synchron als Brotherhood.'
            : isLv
            ? 'Lietotne ir atvērta iepriekš, lai tu varētu mierīgi orientēties, sagatavot savas rutīnas un noteikt mērķi pirms svētdienas kopīgā starta.'
            : 'The app is unlocked early so you can explore calmly, set up your anchor routines, and define your reset intention before Sunday’s group kickoff.',
          workflowTitle: isDe ? 'Struktur der 2 Wochen' : isLv ? '2 nedēļu struktūra' : 'Structure of the 2 Weeks',
          workflowPoints: isDe
            ? [
                {
                  label: 'Woche 1 (Mo–Fr):',
                  desc: 'Tage 1 bis 5: Wurzeln schlagen, Klarheit über Ablenkungen, Morgen- & Abend-Praxis.',
                },
                {
                  label: 'Wochenende (Sa & So):',
                  desc: 'Integrationspause & Reflexionskreis. Kein Leistungsdruck, Zeit zum Durchatmen.',
                },
                {
                  label: 'Woche 2 (Mo–Fr):',
                  desc: 'Tage 6 bis 10: Standards etablieren, Meilenstein-Abschluss und Vision für das Weitergehen.',
                },
              ]
            : isLv
            ? [
                {
                  label: '1. nedēļa (Pr–Pk):',
                  desc: '1. līdz 5. diena: saknes, skaidrība par novirzēm, rīta un vakara prakse.',
                },
                {
                  label: 'Nedēļas nogale (Se un Sv):',
                  desc: 'Integrācijas pauze un refleksijas aplis. Bez snieguma spiediena.',
                },
                {
                  label: '2. nedēļa (Pr–Pk):',
                  desc: '6. līdz 10. diena: standarti, noslēguma pietura un skats uz turpinājumu.',
                },
              ]
            : [
                {
                  label: 'Week 1 (Mon–Fri):',
                  desc: 'Days 1 to 5: Grounding roots, clarity on distractions, morning & evening stillness.',
                },
                {
                  label: 'Weekend (Sat & Sun):',
                  desc: 'Integration pause & reflection circle. No performance pressure, room to breathe.',
                },
                {
                  label: 'Week 2 (Mon–Fri):',
                  desc: 'Days 6 to 10: Establishing standards, completion milestone & sustainable vision.',
                },
              ],
          actionTitle: isDe ? 'Deine Reset-Intention & Level' : isLv ? 'Tava Reset intencija & līmenis' : 'Your Reset Intention & Level',
          actionPrompt: isDe
            ? 'Welche Absicht ruft dich für diesen Reset? Wähle auch dein Intensitäts-Level:'
            : isLv
            ? 'Kāds ir tavs nodoms šim Resetam? Izvēlies arī intensitātes līmeni:'
            : 'What intention calls you for this Reset? Choose your intensity level:',
        };

      case 'habits':
        return {
          icon: Repeat,
          badge: isDe ? 'Routinen & Gewohnheiten' : isLv ? 'Rutīnas un paradumi' : 'Routines & Habits',
          title: isDe ? 'Gewohnheiten als Identitätsanker' : isLv ? 'Ieradumi kā identitātes enkurs' : 'Habits as Identity Anchors',
          subtitle: isDe
            ? 'Nicht für KPIs oder Selbstoptimierung, sondern um in deine Kraft zu treten.'
            : isLv
            ? 'Ne pašoptimizācijai, bet lai sajustu savu patieso spēku.'
            : 'Not for rigid KPI tracking, but to step into your grounded strength.',
          philosophyTitle: isDe ? 'Die 2-Minuten-Regel & Schamfreier Wiedereinstieg' : isLv ? '2 minūšu likums' : 'The 2-Minute Rule & Shame-Free Return',
          philosophyText: isDe
            ? 'Jede Routine besitzt eine Mini-Version für schwierige Tage (z. B. 2 Minuten ruhige Präsenz statt 30 Minuten Workout). Wenn du einen Tag verpasst, bricht kein Zähler zusammen: Du kehrst einfach am nächsten Tag freundlich zurück.'
            : isLv
            ? 'Katram ieradumam ir 2 minūšu mini-versija grūtām dienām. Ja izlaid dienu, nekas nesabrūk — tu vienkārši mierīgi atgriezies nākamajā dienā.'
            : 'Every routine has a 2-minute micro-version for hard days. If you miss a day, nothing breaks: you simply return with self-compassion the next day.',
          workflowTitle: isDe ? 'Wie du Routinen im Alltag lebst' : isLv ? 'Kā praktizēt ikdienā' : 'How to Live Routines Daily',
          workflowPoints: isDe
            ? [
                {
                  label: 'Fokus auf 2–3 Kernanker:',
                  desc: 'Überlade dich nicht mit 15 Gewohnheiten. 1 körperlicher, 1 geistiger und 1 Arbeits-Anker genügen.',
                },
                {
                  label: 'Werte-Verknüpfung:',
                  desc: 'Jede Gewohnheit nährt einen deiner Kernwerte im Lebenskompass.',
                },
                {
                  label: 'Sanfter Rhythmus:',
                  desc: 'Hake die Praxis morgens oder abends mit 1 Fingertipp ab. Du sammelst Vitalität für deinen Baum.',
                },
              ]
            : [
                {
                  label: 'Focus on 2–3 core anchors:',
                  desc: 'Do not overload yourself. 1 physical, 1 mental, and 1 clarity anchor are enough.',
                },
                {
                  label: 'Value alignment:',
                  desc: 'Each habit nourishes one of your core values in the Life Compass.',
                },
                {
                  label: 'Gentle rhythm:',
                  desc: 'Check off your practice with 1 tap. You nourish vitality for your tree.',
                },
              ],
          actionTitle: isDe ? 'Dein erster Identitäts-Anker' : isLv ? 'Tavs pirmais enkurs' : 'Your First Anchor Habit',
          actionPrompt: isDe
            ? 'Welche grundlegende Routine möchtest du heute verankern?'
            : isLv
            ? 'Kādu galveno rutīnu tu vēlies nostiprināt šodien?'
            : 'Which foundational routine do you want to anchor today?',
        };

      case 'goals':
        return {
          icon: Target,
          badge: isDe ? 'Ziele & Vision Board' : isLv ? 'Mērķi & vīzijas dēlis' : 'Goals & Vision Board',
          title: isDe ? 'Klarer Horizont statt Druck' : isLv ? 'Skaidrs horizonts bez spiediena' : 'Clear Horizon without Pressure',
          subtitle: isDe
            ? '1–3 Leitsterne für dein Leben, untermalt mit visuellen Ankern und Fotos.'
            : isLv
            ? '1–3 vadošās zvaigznes tavai dzīvei un vizuālie enkuri.'
            : '1–3 guiding stars for your life, accompanied by visual identity photos.',
          philosophyTitle: isDe ? 'Warum Bilder und Identität zählen' : isLv ? 'Kāpēc bildes un identitāte ir svarīga' : 'Why Images & Identity Matter',
          philosophyText: isDe
            ? 'Unser Nervensystem reagiert auf Bilder und Haltung, nicht auf endlose To-Do-Listen. Auf dem Vision Board kannst du eigene Fotos direkt mit der Handykamera aufnehmen oder hochladen, um dein Zukunfts-Ich spürbar zu machen.'
            : isLv
            ? 'Mūsu nervu sistēma reaģē uz tēliem un sajūtām. Šeit vari augšupielādēt vai nofotografēt savus personīgos vīzijas attēlus.'
            : 'Our nervous system responds to imagery and embodiment, not endless task lists. On your Vision Board, upload photos or take camera shots to make your future self tangible.',
          workflowTitle: isDe ? 'Nutzung im Alltag' : isLv ? 'Lietošana ikdienā' : 'Daily Practice',
          workflowPoints: isDe
            ? [
                {
                  label: '1. Wenige Ziele halten:',
                  desc: 'Formuliere maximal 3 echte Ziele. Wichtig ist nicht das Was, sondern das „Warum mir das wichtig ist“.',
                },
                {
                  label: '2. Visuelle Anker:',
                  desc: 'Füge jedem Ziel oder deiner Identität ein bedeutsames Foto oder Symbol hinzu.',
                },
                {
                  label: '3. Morgen-Verankerung:',
                  desc: 'Wirf morgens 10 Sekunden lang einen ruhigen Blick auf dein Board, bevor du in den Tag startest.',
                },
              ]
            : [
                {
                  label: '1. Keep few goals:',
                  desc: 'Hold at most 3 genuine goals. What matters most is "Why this matters to me".',
                },
                {
                  label: '2. Visual anchors:',
                  desc: 'Attach a meaningful photo or upload a camera snapshot for each anchor.',
                },
                {
                  label: '3. Morning alignment:',
                  desc: 'Take 10 seconds every morning to look at your anchors before the world asks for your attention.',
                },
              ],
          actionTitle: isDe ? 'Dein wichtigstes Ziel & Warum' : isLv ? 'Tavs galvenais mērķis' : 'Your Primary Goal & Why',
          actionPrompt: isDe
            ? 'Welches Ziel oder Leitbild soll deinen aktuellen Horizont erhellen?'
            : isLv
            ? 'Kāds mērķis vai vadmotīvs šobrīd ir vissvarīgākais?'
            : 'What primary goal or guiding star illuminates your current horizon?',
        };

      case 'tree':
        return {
          icon: Compass,
          badge: isDe ? 'Kompass · Identität, Ziele & Wurzel-Baum' : isLv ? 'Kompass' : 'Compass · Identity, Goals & Rooted Tree',
          title: isDe ? 'Dein innerer Kompass' : isLv ? 'Tavs iekšējais kompass' : 'Your Inner Compass',
          subtitle: isDe
            ? 'Identität, Ziele & Visionen und dein Wurzel-Baum an einem ruhigen Ort vereint.'
            : isLv
            ? 'Identitāte, mērķi un sakņu koks vienā mierīgā vietā.'
            : 'Identity, Goals & Visions, and your Rooted Tree united in one calm space.',
          philosophyTitle: isDe ? 'Von innen nach außen führen' : isLv ? 'Vadība no iekšpuses' : 'Leading from the Inside Out',
          philosophyText: isDe
            ? 'Im Kompass findest du alles, was deiner Orientierung dient – getrennt vom täglichen To-Do-Vollzug: deine Identität & Bedürfnisse, deine Ziele & Visionen sowie deinen lebendigen Wurzel-Baum.'
            : isLv
            ? 'Kompasā atradīsi visu savai orientācijai: identitāti, mērķus un vīzijas, kā arī sakņu koku.'
            : 'Your Compass holds everything that guides your direction — separate from daily task execution: your Identity & Needs, your Goals & Visions, and your living Rooted Tree.',
          workflowTitle: isDe ? 'Die 3 Bereiche im Kompass' : isLv ? 'Trīs kompasa daļas' : 'The 3 Areas of Your Compass',
          workflowPoints: isDe
            ? [
                {
                  label: '1. Identität (Werte, Bedürfnisse & Muster):',
                  desc: 'Verankere deine persönlichen Werte, Glaubenssätze, Grundbedürfnisse (Needs) und beobachte wiederkehrende Muster.',
                },
                {
                  label: '2. Ziele & Visionen:',
                  desc: 'Verbinde deine wichtigsten Ziele („Warum es zählt“) und konkreten nächsten Schritte direkt mit deinem visuellen Vision Board.',
                },
                {
                  label: '3. Wurzel-Baum:',
                  desc: 'Sieh auf einen Blick, wie deine täglichen Routinen deine Wurzeln, deinen Stamm und deine Krone nähren.',
                },
              ]
            : [
                {
                  label: '1. Identity (Values, Needs & Patterns):',
                  desc: 'Anchor your personal values, beliefs, core needs, and observe recurring patterns without judgment.',
                },
                {
                  label: '2. Goals & Visions:',
                  desc: 'Connect your meaningful goals ("Why it matters") and concrete next steps directly with your visual Vision Board.',
                },
                {
                  label: '3. Rooted Tree:',
                  desc: 'See at a glance how your daily routines nourish your Roots, Trunk, and Crown.',
                },
              ],
          actionTitle: isDe ? 'Dein Kernwert für heute' : isLv ? 'Tava pamatvērtība šodien' : 'Your Core Value Today',
          actionPrompt: isDe
            ? 'Welchen Wert möchtest du heute als deine Wurzel nähren?'
            : isLv
            ? 'Kuru vērtību tu šodien vēlies barot kā savu sakni?'
            : 'Which core value do you want to nourish today as your root?',
        };

      case 'book':
        return {
          icon: BookOpen,
          badge: isDe ? 'Lernwelt · Pfad, Wiki & Buch' : isLv ? 'Mācību pasaule' : 'Learning World · Path, Wiki & Book',
          title: isDe ? 'Willkommen in der Lernwelt' : isLv ? 'Laipni lūdzam Mācību pasaulē' : 'Welcome to the Learning World',
          subtitle: isDe
            ? '3–8-Minuten-Lektionen & Pilot Meditation, frei zugängliches Wiki & Glossar mit deinem Regal, Reset-Videos (Tag 1–10) sowie Buch & Hörbuch.'
            : isLv
            ? 'Lektiju ceļš un meditācija, brīvi pieejama vikipēdija un glosārijs ar tavu plauktu, 1.–10. dienas Reset video un grāmata ar audio.'
            : '3–8 min lessons & Pilot Meditation, freely accessible Wiki & Glossary with your personal shelf, Reset Videos (Days 1–10), plus Book & Audiobook.',
          philosophyTitle: isDe
            ? 'Lernen durch Erleben – frei zugänglich & ohne Verlustmechanik'
            : isLv
            ? 'Mācīšanās caur pieredzi — brīvi pieejama'
            : 'Learning Through Experience – Freely Accessible & Loss-Free',
          philosophyText: isDe
            ? 'In der Lernwelt findest du vier vernetzte Zugänge: 1) Den Lektionspfad mit unserem Pilot „Meditation, Atmung & Nervensystem“ (in 4 ruhigen Karten samt Übungstimer & Wenn-Dann-Alltagsbrücke), 2) Das frei zugängliche Wiki & Glossar mit deinem persönlichen Sammel-Regal („In deinem Regal“), 3) Die begleitenden Reset-Videos für Tag 1–10 und 4) Das vollständige Buch & Hörbuch „Die vergessene Beziehung“.'
            : isLv
            ? 'Mācību pasaulē atradīsi četrus savienotus ceļus: lektiju ceļu ar meditācijas pilotu, brīvi pieejamu vikipēdiju un glosāriju ar tavu plauktu, 1.–10. dienas Reset video un pilnu grāmatu ar audiogrāmatu.'
            : 'In the Learning World you have four connected paths: 1) The Lesson Path with our Pilot "Meditation, Breath & Nervous System" (4 calm cards with practice timer & When-Then daily bridge), 2) The freely accessible Wiki & Glossary with your personal shelf ("On your shelf"), 3) Reset Videos for Days 1–10, and 4) The complete Book & Audiobook.',
          workflowTitle: isDe ? 'Die 4 Säulen der Lernwelt' : isLv ? '4 Mācību pasaules pīlāri' : 'The 4 Pillars of the Learning World',
          workflowPoints: isDe
            ? [
                {
                  label: '1. Lektionspfad & Pilot Meditation (3–8 Min.):',
                  desc: 'Erkunde kompakte 4-Karten-Lektionen (Alltagseinstieg, Kernlehre, geführte Praxis mit Timer & Wenn-Dann-Übernahme für Heute oder als Routine).',
                },
                {
                  label: '2. Frei zugängliches Wiki & Glossar + Sammel-Regal:',
                  desc: 'Alle Artikel und Begriffe sind jederzeit offen nachschlagbar (Answer-first). Erkundete Themen landen dauerhaft in deinem persönlichen Regal.',
                },
                {
                  label: '3. Reset-Videos (Tag 1–10) & Buch / Hörbuch:',
                  desc: 'Schau das begleitende Tages-Video zum 10-Tage-Reset oder lies und höre die Buchkapitel – mit direkter Brücke zwischen Kapitel, Lektion und Lexikon.',
                },
              ]
            : [
                {
                  label: '1. Lesson Path & Pilot Meditation (3–8 min):',
                  desc: 'Explore compact 4-card lessons (everyday entry, core teaching, guided practice with timer & When-Then bridge to Today or Routines).',
                },
                {
                  label: '2. Open Wiki & Glossary + Personal Shelf:',
                  desc: 'Every article and term is freely accessible anytime (Answer-first). Explored topics stay permanently on your personal shelf.',
                },
                {
                  label: '3. Reset Videos (Days 1–10) & Book / Audiobook:',
                  desc: 'Watch the daily companion videos for the 10-Day Reset or read and listen to book chapters — seamlessly linked with lessons and wiki topics.',
                },
              ],
          actionTitle: isDe ? 'Deine Lese-Präferenz für das Buch' : isLv ? 'Tava lasīšanas izvēle' : 'Your Reading Preference for the Book',
          actionPrompt: isDe
            ? 'Wie möchtest du Buchkapitel im Reader standardmäßig öffnen?'
            : isLv
            ? 'Kā tu vēlētos atvērt nodaļas pēc noklusējuma?'
            : 'How would you prefer to open book chapters in the reader by default?',
        };
    }
  };

  const data = getSectionData();
  const SectionIcon = data.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-xl bg-[#FAF7F2] rounded-3xl border-2 border-[#D7CCB8] shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* MODAL HEADER */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-[#FAF7F2] via-white to-[#FAF7F2] border-b border-[#DDD6C8]/70 flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-start gap-3">
            <span className="p-2.5 rounded-2xl bg-[#2E4736] text-white shrink-0 shadow-sm mt-0.5">
              <SectionIcon className="w-5 h-5 text-emerald-200" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#2E4736] bg-[#EAF0EB] px-2.5 py-0.5 rounded-full border border-[#BFD4C3]">
                  {data.badge}
                </span>
                <span className="text-[11px] text-stone-500 font-medium">
                  {isDe
                    ? `Station ${currentStep} von 3`
                    : isLv
                    ? `${currentStep}. solis no 3`
                    : `Step ${currentStep} of 3`}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-serif font-bold text-[#1C261F] mt-1">
                {data.title}
              </h2>
              <p className="text-xs text-stone-600 mt-0.5 leading-relaxed">
                {data.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors cursor-pointer shrink-0"
            title={isDe ? 'Schließen' : isLv ? 'Aizvērt' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STEP PROGRESS INDICATOR */}
        <div className="px-6 py-2 bg-[#F3EDE2]/70 border-b border-[#DDD6C8]/50 flex items-center justify-between text-xs font-semibold text-stone-600 shrink-0">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className={`flex items-center gap-1.5 cursor-pointer ${
                currentStep === 1 ? 'text-[#2E4736] font-bold' : 'hover:text-stone-900'
              }`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${
                currentStep === 1 ? 'bg-[#2E4736] text-white' : 'bg-stone-200 text-stone-700'
              }`}>1</span>
              <span>{isDe ? 'Haltung' : isLv ? 'Turēšanās' : 'Mindset'}</span>
            </button>

            <span className="text-stone-300">/</span>

            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className={`flex items-center gap-1.5 cursor-pointer ${
                currentStep === 2 ? 'text-[#2E4736] font-bold' : 'hover:text-stone-900'
              }`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${
                currentStep === 2 ? 'bg-[#2E4736] text-white' : 'bg-stone-200 text-stone-700'
              }`}>2</span>
              <span>{isDe ? 'Alltag' : isLv ? 'Ikdiena' : 'Daily Flow'}</span>
            </button>

            <span className="text-stone-300">/</span>

            <button
              type="button"
              onClick={() => setCurrentStep(3)}
              className={`flex items-center gap-1.5 cursor-pointer ${
                currentStep === 3 ? 'text-[#2E4736] font-bold' : 'hover:text-stone-900'
              }`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${
                currentStep === 3 ? 'bg-[#2E4736] text-white' : 'bg-stone-200 text-stone-700'
              }`}>3</span>
              <span>{isDe ? 'Erster Schritt' : isLv ? 'Pirmais solis' : 'Action'}</span>
            </button>
          </div>
        </div>

        {/* MODAL BODY (SCROLLABLE) */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-[#1C261F]">
          {/* STATION 1: PHILOSOPHY */}
          {currentStep === 1 && (
            <div className="space-y-4 animate-fade-in">
              <div className="p-4 rounded-2xl bg-white border border-[#DDD6C8] shadow-xs space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#2E4736]">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>{data.philosophyTitle}</span>
                </div>
                <p className="text-sm font-serif italic text-stone-700 leading-relaxed">
                  "{data.philosophyText}"
                </p>
              </div>

              {/* Special Pre-Kickoff Box for Reset */}
              {section === 'reset' && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-1.5">
                  <div className="flex items-center gap-2 font-bold text-emerald-900">
                    <Flame className="w-4 h-4 text-emerald-700" />
                    <span>
                      {isDe
                        ? 'Offizieller Start: nächsten Sonntag'
                        : isLv
                        ? 'Oficiālais starts: nākamo svētdien'
                        : 'Official start: next Sunday'}
                    </span>
                  </div>
                  <p className="leading-relaxed">
                    {isDe
                      ? 'Nutze die verbleibenden Tage, um deine Routine-Anker auszuprobieren, dein Ziel aufzuschreiben und dich mental einzustimmen. Niemand wird allein gelassen.'
                      : isLv
                      ? 'Izmanto atlikušās dienas, lai izmēģinātu enkurus, pierakstītu nodomu un noskaņotos. Neviens nepaliek viens.'
                      : 'Use the coming days to test your anchor habits, write down your intention, and mentally tune in. We journey together as a brotherhood.'}
                  </p>
                </div>
              )}

              <div className="flex items-start gap-2 text-xs text-stone-500 pt-2">
                <Check className="w-4 h-4 text-[#2E4736] shrink-0 mt-0.5" />
                <span>
                  {isDe
                    ? 'Werbefrei. Ohne Anmeldung bleibt dein Stand auf diesem Gerät; mit Konto wird er in der EU (Frankfurt) synchronisiert. Optionale KI-Impulse/Coach (OpenRouter, OpenAI) und Whisper-Spracheingabe (Groq, OpenAI) senden Daten nur mit eigenem API-Schlüssel und Einwilligung; ohne Schlüssel bleiben Impulse lokal auf diesem Gerät und Spracheingaben nutzen die Web Speech API des Browsers.'
                    : isLv
                    ? 'Bez reklāmām. Bez konta stāvoklis paliek šajā ierīcē; ar kontu tas tiek sinhronizēts ES (Frankfurte). Izvēles AI impulsi/koučs (OpenRouter, OpenAI) un Whisper balss ievade (Groq, OpenAI) datus sūta tikai ar savu API atslēgu un piekrišanu; bez atslēgas impulsi paliek lokāli šajā ierīcē un balss ievade izmanto pārlūka Web Speech API.'
                    : 'Ad-free. Without an account your state stays on this device; with an account it syncs in the EU (Frankfurt). Optional AI impulses/coach (OpenRouter, OpenAI) and Whisper voice input (Groq, OpenAI) only send data with your own API key and consent; without a key, impulses stay local on this device and voice input uses your browser’s Web Speech API.'}
                </span>
              </div>
            </div>
          )}

          {/* STATION 2: DAILY WORKFLOW */}
          {currentStep === 2 && (
            <div className="space-y-4 animate-fade-in">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#556358]">
                {data.workflowTitle}
              </h3>

              <div className="space-y-3">
                {data.workflowPoints.map((point, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-white border border-[#DDD6C8] shadow-xs flex items-start gap-3"
                  >
                    <span className="w-6 h-6 rounded-full bg-[#EAF0EB] text-[#2E4736] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-[#1C261F]">{point.label}</p>
                      <p className="text-xs text-stone-600 leading-relaxed">{point.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STATION 3: INTERACTIVE FIRST ACTION */}
          {currentStep === 3 && (
            <div className="space-y-4 animate-fade-in">
              <div className="space-y-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#2E4736]">
                  {data.actionTitle}
                </h3>
                <p className="text-xs text-stone-600">
                  {data.actionPrompt}
                </p>
              </div>

              {/* SECTION SPECIFIC INPUT FIELDS */}
              {section === 'today' && (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-stone-700">
                    {isDe
                      ? 'Mein machbarer Kernschritt für heute:'
                      : isLv
                      ? 'Mans veicamais galvenais solis šodien:'
                      : 'My doable key step for today:'}
                  </label>
                  <input
                    type="text"
                    value={todayFocusInput}
                    onChange={(e) => setTodayFocusInput(e.target.value)}
                    placeholder={
                      isDe
                        ? 'z. B. 15 Minuten barfuß spazieren und durchatmen'
                        : isLv
                        ? 'piem., 15 minūtes klusa pastaiga'
                        : 'e.g. 15 min quiet walk in nature'
                    }
                    className="w-full px-4 py-2.5 text-sm bg-white border border-[#DDD6C8] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#2E4736]/30 text-stone-900"
                  />
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(isDe
                      ? [
                          '10 Min. bewusst ohne Handy spazieren',
                          'Die wichtigste Nachricht des Tages in Ruhe schreiben',
                          '2 Minuten tiefe Bauchatmung am offenen Fenster',
                        ]
                      : isLv
                      ? [
                          '10 min apzināta pastaiga bez telefona',
                          'Dienas svarīgāko ziņu uzrakstīt mierā',
                          '2 minūtes dziļas elpošanas pie loga',
                        ]
                      : [
                          '10 min walk without the phone',
                          'Write today’s most important message with full attention',
                          '2 minutes of deep breathing at an open window',
                        ]
                    ).map((sug, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setTodayFocusInput(sug)}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-[#EAF0EB] text-stone-700 hover:text-[#2E4736] border border-stone-200 transition-colors cursor-pointer"
                      >
                        + {sug}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {section === 'reset' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      {isDe ? 'Wähle deine Reset-Stufe:' : isLv ? 'Izvēlies reset līmeni:' : 'Choose your reset level:'}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          hapticSelection();
                          setResetLevel(1);
                        }}
                        className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                          resetLevel === 1
                            ? 'bg-[#2E4736] text-white border-[#2E4736] shadow-sm'
                            : 'bg-white text-stone-800 border-[#DDD6C8] hover:bg-stone-50'
                        }`}
                      >
                        <p className="text-xs font-bold">
                          {isDe ? 'Stufe 1: Kern' : isLv ? '1. līmenis: pamats' : 'Level 1: Core'}
                        </p>
                        <p className={`text-[11px] mt-0.5 ${resetLevel === 1 ? 'text-emerald-100' : 'text-stone-500'}`}>
                          {isDe
                            ? 'Alltagstauglich, 2–3 feste Anker, ideal für den Start.'
                            : isLv
                            ? 'Ikdienai piemēroti 2–3 enkuri, labs sākums.'
                            : 'Doable in daily life, 2–3 anchors, a good place to start.'}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          hapticSelection();
                          setResetLevel(2);
                        }}
                        className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                          resetLevel === 2
                            ? 'bg-[#2E4736] text-white border-[#2E4736] shadow-sm'
                            : 'bg-white text-stone-800 border-[#DDD6C8] hover:bg-stone-50'
                        }`}
                      >
                        <p className="text-xs font-bold">
                          {isDe ? 'Stufe 2: Vertieft' : isLv ? '2. līmenis: dziļāks' : 'Level 2: Deepened'}
                        </p>
                        <p className={`text-[11px] mt-0.5 ${resetLevel === 2 ? 'text-emerald-100' : 'text-stone-500'}`}>
                          {isDe
                            ? 'Mehr Tiefe: kaltes Wasser, weniger Bildschirm, längere Stille.'
                            : isLv
                            ? 'Vairāk dziļuma: auksts ūdens, mazāk ekrāna, ilgāks klusums.'
                            : 'More depth: cold water, fewer screens, longer stillness.'}
                        </p>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      {isDe
                        ? 'Deine persönliche Absicht für die 2 Wochen:'
                        : isLv
                        ? 'Tavs personīgais nodoms šīm 2 nedēļām:'
                        : 'Your personal intention for the 2 weeks:'}
                    </label>
                    <input
                      type="text"
                      value={resetIntentionInput}
                      onChange={(e) => setResetIntentionInput(e.target.value)}
                      placeholder={
                        isDe
                          ? 'z. B. Den Lärm drosseln und meinen Körper wieder spüren'
                          : isLv
                          ? 'piem., mazināt troksni un atkal sajust ķermeni'
                          : 'e.g. Quiet the noise and return to my body'
                      }
                      className="w-full px-4 py-2.5 text-sm bg-white border border-[#DDD6C8] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#2E4736]/30 text-stone-900"
                    />
                  </div>
                </div>
              )}

              {section === 'habits' && (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-stone-700">
                    {isDe
                      ? 'Meine erste verlässliche Gewohnheit:'
                      : isLv
                      ? 'Mans pirmais uzticamais ieradums:'
                      : 'My first reliable habit:'}
                  </label>
                  <input
                    type="text"
                    value={habitTitleInput}
                    onChange={(e) => setHabitTitleInput(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm bg-white border border-[#DDD6C8] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#2E4736]/30 text-stone-900"
                  />
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(isDe
                      ? [
                          '10 Min. Morgenstille vor dem ersten Bildschirm',
                          'Abends 60 Min. vor dem Schlafen das Handy weglegen',
                          'Täglich 20 Minuten Bewegung an frischer Luft',
                        ]
                      : isLv
                      ? [
                          '10 min rīta klusuma pirms pirmā ekrāna',
                          'Vakarā 60 min pirms miega nolikt telefonu',
                          'Katru dienu 20 minūtes kustības svaigā gaisā',
                        ]
                      : [
                          '10 min of morning stillness before the first screen',
                          'Put the phone away 60 min before sleep',
                          '20 minutes of movement outdoors each day',
                        ]
                    ).map((sug, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setHabitTitleInput(sug)}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-[#EAF0EB] text-stone-700 hover:text-[#2E4736] border border-stone-200 transition-colors cursor-pointer"
                      >
                        + {sug}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {section === 'goals' && (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-stone-700">
                    {isDe ? 'Mein vorrangiger Leitstern:' : isLv ? 'Mana galvenā vadošā zvaigzne:' : 'My primary guiding star:'}
                  </label>
                  <input
                    type="text"
                    value={goalTitleInput}
                    onChange={(e) => setGoalTitleInput(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm bg-white border border-[#DDD6C8] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#2E4736]/30 text-stone-900"
                  />
                  <p className="text-[11px] text-stone-500">
                    {isDe
                      ? 'Tipp: Du kannst danach im Vision Board direkt mit der Handykamera ein Bild dafür aufnehmen!'
                      : isLv
                      ? 'Padoms: pēc tam vīzijas dēlī vari uzņemt bildi ar telefona kameru.'
                      : 'Tip: You can take a live photo or upload an image for this goal in the Vision Board!'}
                  </p>
                </div>
              )}

              {section === 'tree' && (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-stone-700">
                    {isDe
                      ? 'Wähle deinen primären Wurzelwert:'
                      : isLv
                      ? 'Izvēlies savu galveno saknes vērtību:'
                      : 'Select your primary root value:'}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(isDe
                      ? [
                          'Präsenz & Bodenhaftung',
                          'Integrität & Eigenverantwortung',
                          'Klarheit & Wesentlichkeit',
                          'Gemeinschaft & Verbindung',
                        ]
                      : isLv
                      ? [
                          'Klātbūtne un sazemēšanās',
                          'Godīgums un atbildība',
                          'Skaidrība un būtiskais',
                          'Kopiena un saikne',
                        ]
                      : [
                          'Presence & groundedness',
                          'Integrity & ownership',
                          'Clarity & what matters',
                          'Community & connection',
                        ]
                    ).map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => {
                          hapticSelection();
                          setSelectedCoreValue(val);
                        }}
                        className={`p-2.5 rounded-xl border text-xs font-bold text-left cursor-pointer transition-colors ${
                          selectedCoreValue === val
                            ? 'bg-[#2E4736] text-white border-[#2E4736]'
                            : 'bg-white text-stone-800 border-[#DDD6C8] hover:bg-stone-50'
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {section === 'book' && (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-stone-700">
                    {isDe ? 'Standard-Leseansicht:' : isLv ? 'Noklusējuma lasīšanas skats:' : 'Default reading view:'}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        hapticSelection();
                        setPreferredBookMode('essence');
                      }}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                        preferredBookMode === 'essence'
                          ? 'bg-[#2E4736] text-white border-[#2E4736]'
                          : 'bg-white text-stone-800 border-[#DDD6C8] hover:bg-stone-50'
                      }`}
                    >
                      <p className="text-xs font-bold">
                        {isDe ? 'Essenz / Kompakt' : isLv ? 'Būtība / īsi' : 'Essence / Compact'}
                      </p>
                      <p className={`text-[11px] mt-0.5 ${preferredBookMode === 'essence' ? 'text-emerald-100' : 'text-stone-500'}`}>
                        {isDe
                          ? '2 Min. Kern-Erkenntnis und 1 Mikroschritt.'
                          : isLv
                          ? '2 min būtība un 1 mikrosolis.'
                          : '2 min takeaways and 1 micro-step.'}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        hapticSelection();
                        setPreferredBookMode('full');
                      }}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                        preferredBookMode === 'full'
                          ? 'bg-[#2E4736] text-white border-[#2E4736]'
                          : 'bg-white text-stone-800 border-[#DDD6C8] hover:bg-stone-50'
                      }`}
                    >
                      <p className="text-xs font-bold">
                        {isDe ? 'Vollständiges Buch' : isLv ? 'Pilna nodaļa' : 'Full Chapter'}
                      </p>
                      <p className={`text-[11px] mt-0.5 ${preferredBookMode === 'full' ? 'text-emerald-100' : 'text-stone-500'}`}>
                        {isDe
                          ? 'Tiefer Lesefluss, Aufgaben und Audio.'
                          : isLv
                          ? 'Dziļa lasīšana, uzdevumi un audio.'
                          : 'Deep immersion, quests and audio.'}
                      </p>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* MODAL FOOTER / ACTIONS */}
        <div className="p-4 sm:p-5 bg-[#FAF7F2] border-t border-[#DDD6C8] flex items-center justify-between gap-3 shrink-0">
          <div>
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handlePrev}
                className="px-3.5 py-2 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isDe ? 'Zurück' : isLv ? 'Atpakaļ' : 'Back'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 rounded-xl text-stone-400 hover:text-stone-600 text-xs font-medium transition-colors cursor-pointer"
              >
                {isDe ? 'Überspringen' : isLv ? 'Izlaist' : 'Skip'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {currentStep < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-2.5 rounded-xl bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-md shadow-[#2E4736]/20 transition-all hover:scale-102 active:scale-98 cursor-pointer"
              >
                <span>{isDe ? 'Weiter' : isLv ? 'Tālāk' : 'Next'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleComplete}
                className="px-5 py-2.5 rounded-xl bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-bold inline-flex items-center gap-2 shadow-lg shadow-[#2E4736]/25 transition-all hover:scale-102 active:scale-98 cursor-pointer"
              >
                <Check className="w-4 h-4 text-emerald-300" />
                <span>{isDe ? 'Übernehmen und loslegen' : isLv ? 'Saglabāt un sākt' : 'Save & Begin'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
