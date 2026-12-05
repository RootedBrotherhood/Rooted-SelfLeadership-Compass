import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Plus,
  Edit2,
  Trash2,
  CalendarPlus,
  Copy,
  Check,
  Eye,
  X,
  Info,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { Language, ShadowObservation, ShadowPattern } from '../types';
import { getLocalDateString } from '../utils/date';
import { ShadowFlowStep, ShadowPatternSwipeFlow } from './ShadowPatternSwipeFlow';

interface ShadowPatternTrackerProps {
  patterns: ShadowPattern[];
  observations: ShadowObservation[];
  language: Language;
  isCloudConnected?: boolean;
  isGuestSync?: boolean;
  existingTodayTaskTitles: string[];
  onSavePattern: (pattern: ShadowPattern) => void;
  onDeletePattern: (patternId: string) => void;
  onSaveObservation: (observation: ShadowObservation) => void;
  onDeleteObservation: (observationId: string) => void;
  onTransferStepToToday?: (stepText: string, observationId: string) => boolean;
}

interface PatternCopy {
  title: string;
  subtitle: string;
  oneLineExplain: string;
  orientationLine: string;
  emptyText: string;
  addPatternBtn: string;
  viewExampleBtn: string;
  hideExampleBtn: string;
  exampleBadge: string;
  exampleNote: string;
  exampleTitle: string;
  exampleMoment: string;
  exampleFunction: string;
  exampleBelief: string;
  exampleDirection: string;
  exampleStep: string;
  exampleReview: string;
  privacyLocal: string;
  privacyCloud: string;
  privacyGuestWarn: string;
  supportNote: string;
  patternNameLabel: string;
  patternNameRequired: string;
  patternNamePlaceholder: string;
  signsLabel: string;
  signsPlaceholder: string;
  directionLabel: string;
  directionPlaceholder: string;
  deepeningToggle: string;
  situationsLabel: string;
  helpfulFunctionLabel: string;
  beliefHypothesisLabel: string;
  beliefHint: string;
  supportNeedLabel: string;
  patternReviewLabel: string;
  save: string;
  cancel: string;
  edit: string;
  delete: string;
  confirmDeletePattern: (obsCount: number) => string;
  confirmDeleteYes: string;
  addMomentBtn: string;
  momentsHeading: (count: number) => string;
  noMomentsYet: string;
  momentDateLabel: string;
  momentSituationLabel: string;
  momentExperienceLabel: string;
  momentCostLabel: string;
  momentBeliefLabel: string;
  momentNextStepLabel: string;
  momentReflectionLabel: string;
  momentEmptyError: string;
  quickPause: string;
  quickSupport: string;
  quickOpen: string;
  confirmDeleteMoment: string;
  addToTodayBtn: string;
  copyStepBtn: string;
  copiedLabel: string;
  transferHeading: string;
  transferTargetNote: (today: string) => string;
  transferPrivacyNote: string;
  transferConfirmBtn: string;
  transferDuplicateWarn: string;
  transferredBadge: (date: string) => string;
  directionPrefix: string;
  reviewPrefix: string;
}

function getCopy(language: Language): PatternCopy {
  if (language === 'de') {
    return {
      title: 'Shadow Pattern Tracker · Meine Muster',
      subtitle: 'Neugierige Selbstbeobachtung',
      oneLineExplain:
        'Beobachte wiederkehrende Reaktionen im Alltag ohne Bewertung und wähle in Ruhe deinen nächsten Schritt.',
      orientationLine: 'Situation → Reaktion → Möglichkeit → Schritt',
      emptyText:
        'Manche Reaktionen wiederholen sich. Hier kannst du sie neugierig beobachten und eine eigene nächste Möglichkeit wählen – ohne dich dafür zu verurteilen.',
      addPatternBtn: 'Muster hinzufügen',
      viewExampleBtn: 'Fiktives Beispiel ansehen',
      hideExampleBtn: 'Beispiel schließen',
      exampleBadge: 'Fiktives Beispiel (nicht gespeichert)',
      exampleNote: 'Dieses Beispiel ist frei erfunden und wird nicht in deinen Daten gespeichert.',
      exampleTitle: 'Ich sage schnell Ja, obwohl ich Zeit brauche.',
      exampleMoment:
        'Jemand bittet mich um eine zusätzliche Aufgabe. Ich antworte sofort Ja und merke später, dass mein Tag schon voll ist.',
      exampleFunction: 'Vielleicht will ich helfen oder die Situation vereinfachen. Ich bin mir nicht sicher.',
      exampleBelief: 'Ich muss sofort antworten. (Eigene Hypothese, keine feststehende Wahrheit)',
      exampleDirection: 'Ich möchte bewusster entscheiden, wozu ich Ja sage.',
      exampleStep: 'Bei der nächsten passenden Anfrage sage ich: Ich prüfe das kurz und melde mich.',
      exampleReview: 'Hat mir die Pause geholfen? Was war anders? Was würde ich anpassen?',
      privacyLocal:
        'Speicherhinweis: Deine Einträge bleiben lokal in diesem Browser gespeichert und werden nicht an KI, Analytics oder Community gesendet.',
      privacyCloud:
        'Cloud-Sync ist aktiv: Muster sind im synchronisierten App-Zustand enthalten. Bei geteilten Geräten vor dem Verlassen abmelden.',
      privacyGuestWarn:
        'Hinweis zum Gast-Sync: Der anonyme Gast-Sync ist nicht privat isoliert. Nutze für persönliche Muster bitte ein angemeldetes Konto oder bleibe lokal.',
      supportNote:
        'Kein Diagnose- oder Therapieersatz. Pausieren oder Unterstützung suchen ist jederzeit eine gültige Wahl.',
      patternNameLabel: 'Wie möchtest du dieses Muster nennen? *',
      patternNameRequired: 'Bitte gib diesem Muster zuerst einen kurzen Namen.',
      patternNamePlaceholder: 'z. B. Ich sage schnell Ja, obwohl ich Zeit brauche',
      signsLabel: 'Woran bemerkst du es? (optional)',
      signsPlaceholder: 'z. B. Enge im Brustkorb, schnelles Zusagen...',
      directionLabel: 'Was möchtest du stattdessen ermöglichen? (optional)',
      directionPlaceholder: 'z. B. Bewusster entscheiden, wozu ich Ja sage',
      deepeningToggle: 'Weitere Fragen (optional)',
      situationsLabel: 'In welchen Situationen fällt es dir auf?',
      helpfulFunctionLabel: 'Was könnte daran hilfreich sein?',
      beliefHypothesisLabel: 'Gibt es einen Gedanken oder Glaubenssatz, der manchmal dazugehört?',
      beliefHint: 'Eigene Hypothese, keine feststehende Wahrheit.',
      supportNeedLabel: 'Was könnte dich unterstützen?',
      patternReviewLabel: 'Rückschau: Was habe ich bemerkt? Was beibehalten, verändern, pausieren oder unterstützen lassen?',
      save: 'Speichern',
      cancel: 'Abbrechen',
      edit: 'Bearbeiten',
      delete: 'Löschen',
      confirmDeletePattern: (obsCount) =>
        obsCount > 0
          ? `Muster wirklich löschen? Dabei werden auch ${obsCount} zugehörige Moment${obsCount === 1 ? '' : 'e'} gelöscht. Bereits nach „Heute“ übernommene Aufgaben bleiben unberührt.`
          : 'Dieses Muster wirklich löschen? Bereits nach „Heute“ übernommene Aufgaben bleiben unberührt.',
      confirmDeleteYes: 'Ja, löschen',
      addMomentBtn: 'Moment festhalten',
      momentsHeading: (count) => `Festgehaltene Momente (${count})`,
      noMomentsYet: 'Noch kein Moment festgehalten. Du kannst jederzeit einen einzelnen Moment ergänzen – ohne tägliche Pflicht.',
      momentDateLabel: 'Datum',
      momentSituationLabel: 'Was ist passiert?',
      momentExperienceLabel: 'Was habe ich gedacht, gefühlt oder körperlich bemerkt?',
      momentCostLabel: 'Was hat mir die Reaktion vielleicht ermöglicht oder gekostet?',
      momentBeliefLabel: 'Möglicher Gedanke / Glaubenssatz (Hypothese)',
      momentNextStepLabel: 'Was könnte ich ausprobieren?',
      momentReflectionLabel: 'Rückschau (optional): Was habe ich bemerkt? Was beibehalten, verändern oder pausieren?',
      momentEmptyError: 'Bitte fülle mindestens ein inhaltliches Feld aus, um einen Moment zu speichern.',
      quickPause: 'Pausieren',
      quickSupport: 'Unterstützung suchen',
      quickOpen: 'Noch offen lassen',
      confirmDeleteMoment: 'Diesen Moment wirklich löschen?',
      addToTodayBtn: 'Zu Heute hinzufügen',
      copyStepBtn: 'Schritt kopieren',
      copiedLabel: 'Kopiert',
      transferHeading: 'Vorschau: Aufgabe für Heute',
      transferTargetNote: (today) => `Ziel: Aufgabe am heutigen Tag (${today}), ohne Uhrzeit und ohne Kalendereintrag.`,
      transferPrivacyNote: 'Mustername, Glaubenssätze, Notizen und Reflexionen werden nicht mitkopiert.',
      transferConfirmBtn: 'Nur diesen Schritt zu Heute hinzufügen',
      transferDuplicateWarn: 'Eine unvollendete Aufgabe mit diesem Text existiert heute bereits.',
      transferredBadge: (date) => `Nach Heute übernommen (${date})`,
      directionPrefix: 'Richtung:',
      reviewPrefix: 'Rückschau:',
    };
  }

  if (language === 'lv') {
    return {
      title: 'Shadow Pattern Tracker · Mani raksti',
      subtitle: 'Zinātkāra pašnovērošana',
      oneLineExplain:
        'Vēro atkārtotas reakcijas ikdienā bez nosodījuma un mierīgi izvēlies savu nākamo soli.',
      orientationLine: 'Situācija → Reakcija → Iespēja → Solis',
      emptyText:
        'Dažas reakcijas atkārtojas. Šeit vari tās zinātkāri vērot un izvēlēties savu nākamo iespēju – bez sevis nosodīšanas.',
      addPatternBtn: 'Pievienot rakstu',
      viewExampleBtn: 'Skatīt izdomātu piemēru',
      hideExampleBtn: 'Aizvērt piemēru',
      exampleBadge: 'Izdomāts piemērs (netiek saglabāts)',
      exampleNote: 'Šis piemērs ir izdomāts un netiek saglabāts tavos datos.',
      exampleTitle: 'Es ātri pasaku Jā, lai gan man vajag laiku.',
      exampleMoment:
        'Kāds lūdz man papildu uzdevumu. Es uzreiz piekrītu un vēlāk pamanu, ka mana diena jau ir pilna.',
      exampleFunction: 'Varbūt vēlos palīdzēt vai vienkāršot situāciju. Neesmu pārliecināts.',
      exampleBelief: 'Man jāatbild uzreiz. (Personīga hipotēze, nevis fiksēta patiesība)',
      exampleDirection: 'Vēlos apzinātāk izlemt, kam saku Jā.',
      exampleStep: 'Nākamajā piemērotajā reizē teikšu: Es īsi pārbaudīšu un došu ziņu.',
      exampleReview: 'Vai pauze man palīdzēja? Kas bija citādi? Ko es pielāgotu?',
      privacyLocal:
        'Glabāšanas piezīme: ieraksti tiek glabāti lokāli šajā pārlūkā un netiek sūtīti uz AI, analītiku vai kopienu.',
      privacyCloud:
        'Mākoņa sinhronizācija ir aktīva: raksti ir iekļauti sinhronizētajā lietotnes stāvoklī.',
      privacyGuestWarn:
        'Viesa sinhronizācijas piezīme: anonīmā viesa sinhronizācija nav privāti izolēta. Personīgiem ierakstiem izmanto kontu vai glabā lokāli.',
      supportNote:
        'Nav diagnoze vai terapija. Pauze vai atbalsta meklēšana vienmēr ir derīga izvēle.',
      patternNameLabel: 'Kā vēlies nosaukt šo rakstu? *',
      patternNameRequired: 'Lūdzu, vispirms ievadi raksta nosaukumu.',
      patternNamePlaceholder: 'piem., Es ātri pasaku Jā, lai gan man vajag laiku',
      signsLabel: 'Pēc kā tu to pamani? (neobligāti)',
      signsPlaceholder: 'piem., sasprindzinājums krūtīs, ātra piekrišana...',
      directionLabel: 'Ko tu tā vietā vēlies padarīt iespējamu? (neobligāti)',
      directionPlaceholder: 'piem., Apzinātāk izlemt, kam saku Jā',
      deepeningToggle: 'Papildu jautājumi (neobligāti)',
      situationsLabel: 'Kādās situācijās tu to pamani?',
      helpfulFunctionLabel: 'Kas tajā varētu būt palīdzošs?',
      beliefHypothesisLabel: 'Vai ir kāda doma vai pārliecība, kas reizēm nāk līdzi?',
      beliefHint: 'Personīga hipotēze, nevis fiksēta patiesība.',
      supportNeedLabel: 'Kas tevi varētu atbalstīt?',
      patternReviewLabel: 'Atskats: Ko es pamanīju? Ko saglabāt, mainīt, iepauzēt vai kur meklēt atbalstu?',
      save: 'Saglabāt',
      cancel: 'Atcelt',
      edit: 'Rediģēt',
      delete: 'Dzēst',
      confirmDeletePattern: (obsCount) =>
        obsCount > 0
          ? `Tiešām dzēst šo rakstu? Tiks dzēsti arī ${obsCount} saistītie mirkļi. Uz Šodienu jau pārnestie uzdevumi paliks neskarti.`
          : 'Tiešām dzēst šo rakstu? Uz Šodienu jau pārnestie uzdevumi paliks neskarti.',
      confirmDeleteYes: 'Jā, dzēst',
      addMomentBtn: 'Fiksēt mirkli',
      momentsHeading: (count) => `Fiksētie mirkļi (${count})`,
      noMomentsYet: 'Vēl nav fiksētu mirkļu. Vari pievienot jebkurā laikā bez ikdienas pienākuma.',
      momentDateLabel: 'Datums',
      momentSituationLabel: 'Kas notika?',
      momentExperienceLabel: 'Ko es domāju, jutu vai pamanīju ķermenī?',
      momentCostLabel: 'Ko šī reakcija man varbūt deva vai maksāja?',
      momentBeliefLabel: 'Iespējama doma / pārliecība (hipotēze)',
      momentNextStepLabel: 'Ko es varētu izmēģināt?',
      momentReflectionLabel: 'Atskats (neobligāti): Ko pamanīju? Ko saglabāt, mainīt vai iepauzēt?',
      momentEmptyError: 'Lūdzu, aizpildi vismaz vienu satura lauku, lai saglabātu mirkli.',
      quickPause: 'Iepauzēt',
      quickSupport: 'Meklēt atbalstu',
      quickOpen: 'Atstāt vēl atvērtu',
      confirmDeleteMoment: 'Tiešām dzēst šo mirkli?',
      addToTodayBtn: 'Pievienot Šodienai',
      copyStepBtn: 'Kopēt soli',
      copiedLabel: 'Nokopēts',
      transferHeading: 'Priekšskatījums: Šodienas uzdevums',
      transferTargetNote: (today) => `Mērķis: uzdevums šodien (${today}), bez laika un bez kalendāra ieraksta.`,
      transferPrivacyNote: 'Raksta nosaukums, pārliecības, piezīmes un pārdomas netiek kopētas.',
      transferConfirmBtn: 'Pievienot Šodienai tikai šo soli',
      transferDuplicateWarn: 'Šodien jau pastāv nepabeigts uzdevums ar šādu tekstu.',
      transferredBadge: (date) => `Pārnesti uz Šodienu (${date})`,
      directionPrefix: 'Virziens:',
      reviewPrefix: 'Atskats:',
    };
  }

  return {
    title: 'Shadow Pattern Tracker · My Patterns',
    subtitle: 'Curious self-observation',
    oneLineExplain:
      'Notice recurring everyday reactions without judgment and calmly choose your own next step.',
    orientationLine: 'Situation → Reaction → Possibility → Step',
    emptyText:
      'Some reactions repeat. Here you can observe them with curiosity and choose your own next possibility — without judging yourself.',
    addPatternBtn: 'Add pattern',
    viewExampleBtn: 'View fictional example',
    hideExampleBtn: 'Close example',
    exampleBadge: 'Fictional example (not saved)',
    exampleNote: 'This example is fictional and will not be saved in your data.',
    exampleTitle: 'I say Yes quickly, even though I need time.',
    exampleMoment:
      'Someone asks me for an extra task. I immediately say Yes and realize later that my day is already full.',
    exampleFunction: 'Maybe I want to help or keep things simple. I am not sure.',
    exampleBelief: 'I have to reply immediately. (Personal hypothesis, not an absolute truth)',
    exampleDirection: 'I want to decide more consciously what I say Yes to.',
    exampleStep: 'Next time a request comes in, I will say: Let me check briefly and get back to you.',
    exampleReview: 'Did the pause help? What felt different? What would I adjust?',
    privacyLocal:
      'Storage note: Your entries stay locally in this browser and are not sent to AI, analytics, or community.',
    privacyCloud:
      'Cloud sync is active: Patterns are included in your synced app state. Sign out on shared devices.',
    privacyGuestWarn:
      'Guest sync notice: Anonymous guest sync is not privately isolated. Use a signed-in account or keep sensitive reflections local.',
    supportNote:
      'Not a diagnosis or therapy replacement. Pausing or seeking support is always a valid choice.',
    patternNameLabel: 'How would you like to name this pattern? *',
    patternNameRequired: 'Please give this pattern a short name first.',
    patternNamePlaceholder: 'e.g., I say Yes quickly even when I need time',
    signsLabel: 'How do you notice it? (optional)',
    signsPlaceholder: 'e.g., tightness in chest, agreeing immediately...',
    directionLabel: 'What would you like to make possible instead? (optional)',
    directionPlaceholder: 'e.g., Decide more consciously what I say Yes to',
    deepeningToggle: 'More questions (optional)',
    situationsLabel: 'In which situations do you notice it?',
    helpfulFunctionLabel: 'What might be helpful about it?',
    beliefHypothesisLabel: 'Is there a thought or belief that sometimes comes with it?',
    beliefHint: 'Your own hypothesis, not a fixed truth.',
    supportNeedLabel: 'What could support you?',
    patternReviewLabel: 'Reflection: What did I notice? What do I want to keep, change, pause, or seek support for?',
    save: 'Save',
    cancel: 'Cancel',
    edit: 'Edit',
    delete: 'Delete',
    confirmDeletePattern: (obsCount) =>
      obsCount > 0
        ? `Delete this pattern? ${obsCount} linked moment${obsCount === 1 ? '' : 's'} will also be deleted. Tasks already copied to Today stay untouched.`
        : 'Delete this pattern? Tasks already copied to Today stay untouched.',
    confirmDeleteYes: 'Yes, delete',
    addMomentBtn: 'Capture moment',
    momentsHeading: (count) => `Captured moments (${count})`,
    noMomentsYet: 'No moments captured yet. You can add one anytime — no daily obligation.',
    momentDateLabel: 'Date',
    momentSituationLabel: 'What happened?',
    momentExperienceLabel: 'What did I think, feel, or notice physically?',
    momentCostLabel: 'What may this reaction have enabled or cost me?',
    momentBeliefLabel: 'Possible thought / belief (hypothesis)',
    momentNextStepLabel: 'What could I try?',
    momentReflectionLabel: 'Reflection (optional): What did I notice? Keep, change, or pause?',
    momentEmptyError: 'Please fill in at least one content field before saving a moment.',
    quickPause: 'Pause',
    quickSupport: 'Seek support',
    quickOpen: 'Leave undecided',
    confirmDeleteMoment: 'Really delete this moment?',
    addToTodayBtn: 'Add to Today',
    copyStepBtn: 'Copy step',
    copiedLabel: 'Copied',
    transferHeading: 'Preview: Task for Today',
    transferTargetNote: (today) => `Target: Today task (${today}), no time slot and no calendar event.`,
    transferPrivacyNote: 'Pattern name, beliefs, notes, and reflections are not copied.',
    transferConfirmBtn: 'Add only this step to Today',
    transferDuplicateWarn: 'An uncompleted task with this exact text already exists for today.',
    transferredBadge: (date) => `Added to Today (${date})`,
    directionPrefix: 'Direction:',
    reviewPrefix: 'Reflection:',
  };
}

function getPatternFlowSteps(language: Language): { heading: string; steps: ShadowFlowStep[] } {
  if (language === 'de') {
    return {
      heading: 'Deine Muster',
      steps: [
        { key: 'title', question: 'Was willst du hinter dir lassen?', placeholder: 'Ein kurzer Name' },
        { key: 'signs', question: 'Woran bemerkst du es?', optional: true },
        { key: 'direction', question: 'Was möchtest du stattdessen ermöglichen?', optional: true },
        { key: 'situations', question: 'In welchen Situationen taucht es auf?', optional: true, multiline: true },
        { key: 'helpfulFunction', question: 'Was könnte daran hilfreich sein?', optional: true, multiline: true },
        { key: 'beliefHypothesis', question: 'Welcher Gedanke könnte dazugehören?', optional: true, hint: 'Deine Hypothese, keine feste Wahrheit.' },
        { key: 'supportNeed', question: 'Was könnte dich unterstützen?', optional: true },
        { key: 'reviewNote', question: 'Was möchtest du bei einer Rückschau festhalten?', optional: true, multiline: true },
      ],
    };
  }
  if (language === 'lv') {
    return {
      heading: 'Tavi raksti',
      steps: [
        { key: 'title', question: 'Ko vēlies atstāt aiz sevis?', placeholder: 'Īss nosaukums' },
        { key: 'signs', question: 'Kā tu to pamani?', optional: true },
        { key: 'direction', question: 'Ko vēlies tā vietā padarīt iespējamu?', optional: true },
        { key: 'situations', question: 'Kādās situācijās tas parādās?', optional: true, multiline: true },
        { key: 'helpfulFunction', question: 'Kas tajā varētu būt palīdzošs?', optional: true, multiline: true },
        { key: 'beliefHypothesis', question: 'Kāda doma varētu būt saistīta?', optional: true, hint: 'Tava hipotēze, nevis fiksēta patiesība.' },
        { key: 'supportNeed', question: 'Kas tevi varētu atbalstīt?', optional: true },
        { key: 'reviewNote', question: 'Ko vēlies paturēt prātā atskatoties?', optional: true, multiline: true },
      ],
    };
  }
  return {
    heading: 'Your patterns',
    steps: [
      { key: 'title', question: 'What do you want to leave behind?', placeholder: 'A short name' },
      { key: 'signs', question: 'How do you notice it?', optional: true },
      { key: 'direction', question: 'What would you like to make possible instead?', optional: true },
      { key: 'situations', question: 'When does it show up?', optional: true, multiline: true },
      { key: 'helpfulFunction', question: 'What might be helpful about it?', optional: true, multiline: true },
      { key: 'beliefHypothesis', question: 'What thought might come with it?', optional: true, hint: 'Your hypothesis, not a fixed truth.' },
      { key: 'supportNeed', question: 'What could support you?', optional: true },
      { key: 'reviewNote', question: 'What would you like to remember?', optional: true, multiline: true },
    ],
  };
}

function getMomentFlowSteps(language: Language, requireSituation: boolean): { heading: string; steps: ShadowFlowStep[] } {
  if (language === 'de') {
    return {
      heading: 'Ein Moment',
      steps: [
        { key: 'date', question: 'Wann war dieser Moment?', inputType: 'date' },
        { key: 'situation', question: 'Was ist passiert?', optional: !requireSituation, multiline: true },
        { key: 'noticedExperience', question: 'Was hast du gedacht, gefühlt oder bemerkt?', optional: true, multiline: true },
        { key: 'helpfulFunctionOrCost', question: 'Was hat die Reaktion ermöglicht oder gekostet?', optional: true, multiline: true },
        { key: 'beliefHypothesis', question: 'Welcher Gedanke könnte dazugehören?', optional: true, hint: 'Deine Hypothese, keine feste Wahrheit.' },
        { key: 'nextStep', question: 'Was könntest du ausprobieren?', optional: true },
        { key: 'reflection', question: 'Was möchtest du festhalten?', optional: true, multiline: true },
      ],
    };
  }
  if (language === 'lv') {
    return {
      heading: 'Mirkļa pieraksts',
      steps: [
        { key: 'date', question: 'Kad bija šis mirklis?', inputType: 'date' },
        { key: 'situation', question: 'Kas notika?', optional: !requireSituation, multiline: true },
        { key: 'noticedExperience', question: 'Ko tu domāji, juti vai pamanīji?', optional: true, multiline: true },
        { key: 'helpfulFunctionOrCost', question: 'Ko šī reakcija deva vai maksāja?', optional: true, multiline: true },
        { key: 'beliefHypothesis', question: 'Kāda doma varētu būt saistīta?', optional: true, hint: 'Tava hipotēze, nevis fiksēta patiesība.' },
        { key: 'nextStep', question: 'Ko tu varētu izmēģināt?', optional: true },
        { key: 'reflection', question: 'Ko vēlies paturēt prātā?', optional: true, multiline: true },
      ],
    };
  }
  return {
    heading: 'A moment',
    steps: [
      { key: 'date', question: 'When did this happen?', inputType: 'date' },
      { key: 'situation', question: 'What happened?', optional: !requireSituation, multiline: true },
      { key: 'noticedExperience', question: 'What did you think, feel, or notice?', optional: true, multiline: true },
      { key: 'helpfulFunctionOrCost', question: 'What did the reaction enable or cost?', optional: true, multiline: true },
      { key: 'beliefHypothesis', question: 'What thought might come with it?', optional: true, hint: 'Your hypothesis, not a fixed truth.' },
      { key: 'nextStep', question: 'What could you try?', optional: true },
      { key: 'reflection', question: 'What would you like to remember?', optional: true, multiline: true },
    ],
  };
}

export const ShadowPatternTracker: React.FC<ShadowPatternTrackerProps> = ({
  patterns,
  observations,
  language,
  isCloudConnected = false,
  isGuestSync = false,
  existingTodayTaskTitles,
  onSavePattern,
  onDeletePattern,
  onSaveObservation,
  onDeleteObservation,
  onTransferStepToToday,
}) => {
  const copy = useMemo(() => getCopy(language), [language]);
  const today = getLocalDateString();

  const [isSectionOpen, setIsSectionOpen] = useState(patterns.length > 0);
  const [showExample, setShowExample] = useState(false);

  // Pattern form state
  const [isPatternFormOpen, setIsPatternFormOpen] = useState(false);
  const [editingPatternId, setEditingPatternId] = useState<string | null>(null);
  const [isNewPattern, setIsNewPattern] = useState(false);
  const [originalPattern, setOriginalPattern] = useState<ShadowPattern | null>(null);
  const [patternTitle, setPatternTitle] = useState('');
  const [patternSigns, setPatternSigns] = useState('');
  const [patternDirection, setPatternDirection] = useState('');
  const [patternSituations, setPatternSituations] = useState('');
  const [patternHelpful, setPatternHelpful] = useState('');
  const [patternBelief, setPatternBelief] = useState('');
  const [patternSupport, setPatternSupport] = useState('');
  const [patternReview, setPatternReview] = useState('');
  const [showDeepening, setShowDeepening] = useState(false);
  const [patternError, setPatternError] = useState('');

  // Expanded pattern + delete confirmation
  const [expandedPatternIds, setExpandedPatternIds] = useState<Record<string, boolean>>({});
  const [confirmDeletePatternId, setConfirmDeletePatternId] = useState<string | null>(null);

  // Observation (Moment) form state
  const [momentFormPatternId, setMomentFormPatternId] = useState<string | null>(null);
  const [editingMomentId, setEditingMomentId] = useState<string | null>(null);
  const [momentDraftId, setMomentDraftId] = useState<string | null>(null);
  const [originalObservation, setOriginalObservation] = useState<ShadowObservation | null>(null);
  const [momentDate, setMomentDate] = useState(today);
  const [momentSituation, setMomentSituation] = useState('');
  const [momentExperience, setMomentExperience] = useState('');
  const [momentCost, setMomentCost] = useState('');
  const [momentBelief, setMomentBelief] = useState('');
  const [momentNextStep, setMomentNextStep] = useState('');
  const [momentReflection, setMomentReflection] = useState('');
  const [momentError, setMomentError] = useState('');
  const [confirmDeleteMomentId, setConfirmDeleteMomentId] = useState<string | null>(null);

  // Transfer to Today preview state
  const [transferObservationId, setTransferObservationId] = useState<string | null>(null);
  const [transferText, setTransferText] = useState('');
  const [isTransferring, setIsTransferring] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const resetPatternForm = () => {
    setIsPatternFormOpen(false);
    setEditingPatternId(null);
    setIsNewPattern(false);
    setOriginalPattern(null);
    setPatternTitle('');
    setPatternSigns('');
    setPatternDirection('');
    setPatternSituations('');
    setPatternHelpful('');
    setPatternBelief('');
    setPatternSupport('');
    setPatternReview('');
    setShowDeepening(false);
    setPatternError('');
  };

  const openNewPatternForm = () => {
    resetPatternForm();
    setIsSectionOpen(true);
    setEditingPatternId(`pattern-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
    setIsNewPattern(true);
    setIsPatternFormOpen(true);
  };

  const openEditPatternForm = (p: ShadowPattern) => {
    setEditingPatternId(p.id);
    setOriginalPattern(p);
    setIsNewPattern(false);
    setPatternTitle(p.title);
    setPatternSigns(p.signs || '');
    setPatternDirection(p.direction || '');
    setPatternSituations(p.situations || '');
    setPatternHelpful(p.helpfulFunction || '');
    setPatternBelief(p.beliefHypothesis || '');
    setPatternSupport(p.supportNeed || '');
    setPatternReview(p.reviewNote || '');
    setShowDeepening(
      Boolean(p.situations || p.helpfulFunction || p.beliefHypothesis || p.supportNeed || p.reviewNote)
    );
    setPatternError('');
    setIsPatternFormOpen(true);
  };

  const handleSavePatternSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = patternTitle.trim();
    if (!trimmed) {
      setPatternError(copy.patternNameRequired);
      return;
    }

    const now = new Date().toISOString();
    const existing = editingPatternId ? patterns.find((p) => p.id === editingPatternId) : undefined;
    const savedId = existing?.id || `pattern-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    onSavePattern({
      id: savedId,
      title: trimmed,
      signs: patternSigns.trim() || undefined,
      direction: patternDirection.trim() || undefined,
      situations: patternSituations.trim() || undefined,
      helpfulFunction: patternHelpful.trim() || undefined,
      beliefHypothesis: patternBelief.trim() || undefined,
      supportNeed: patternSupport.trim() || undefined,
      reviewNote: patternReview.trim() || undefined,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    });

    setExpandedPatternIds((prev) => ({ ...prev, [savedId]: true }));
    resetPatternForm();
  };

  const resetMomentForm = () => {
    setMomentFormPatternId(null);
    setEditingMomentId(null);
    setMomentDraftId(null);
    setOriginalObservation(null);
    setMomentDate(today);
    setMomentSituation('');
    setMomentExperience('');
    setMomentCost('');
    setMomentBelief('');
    setMomentNextStep('');
    setMomentReflection('');
    setMomentError('');
  };

  const openNewMomentForm = (patternId: string) => {
    resetMomentForm();
    setMomentFormPatternId(patternId);
    setMomentDraftId(`obs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
    setMomentDate(today);
    setExpandedPatternIds((prev) => ({ ...prev, [patternId]: true }));
  };

  const openEditMomentForm = (obs: ShadowObservation) => {
    setMomentFormPatternId(obs.patternId);
    setEditingMomentId(obs.id);
    setMomentDraftId(null);
    setOriginalObservation(obs);
    setMomentDate(obs.date || today);
    setMomentSituation(obs.situation || '');
    setMomentExperience(obs.noticedExperience || '');
    setMomentCost(obs.helpfulFunctionOrCost || '');
    setMomentBelief(obs.beliefHypothesis || '');
    setMomentNextStep(obs.nextStep || '');
    setMomentReflection(obs.reflection || '');
    setMomentError('');
  };

  const handleSaveMomentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!momentFormPatternId) return;

    const hasContent = Boolean(
      momentSituation.trim() ||
        momentExperience.trim() ||
        momentCost.trim() ||
        momentBelief.trim() ||
        momentNextStep.trim() ||
        momentReflection.trim()
    );

    if (!hasContent) {
      setMomentError(copy.momentEmptyError);
      return;
    }

    const now = new Date().toISOString();
    const existing = editingMomentId ? observations.find((o) => o.id === editingMomentId) : undefined;

    onSaveObservation({
      id: existing?.id || `obs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      patternId: momentFormPatternId,
      date: momentDate || today,
      situation: momentSituation.trim() || undefined,
      noticedExperience: momentExperience.trim() || undefined,
      helpfulFunctionOrCost: momentCost.trim() || undefined,
      beliefHypothesis: momentBelief.trim() || undefined,
      nextStep: momentNextStep.trim() || undefined,
      reflection: momentReflection.trim() || undefined,
      transferredToTodayDate: existing?.transferredToTodayDate,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    });

    resetMomentForm();
  };

  const savePatternFlow = (answers: Record<string, string>) => {
    if (!editingPatternId) return;
    const now = new Date().toISOString();
    const existing = patterns.find((pattern) => pattern.id === editingPatternId) || originalPattern;
    const title = answers.title?.trim();
    if (!title) return;

    onSavePattern({
      id: editingPatternId,
      title,
      signs: answers.signs?.trim() || undefined,
      direction: answers.direction?.trim() || undefined,
      situations: answers.situations?.trim() || undefined,
      helpfulFunction: answers.helpfulFunction?.trim() || undefined,
      beliefHypothesis: answers.beliefHypothesis?.trim() || undefined,
      supportNeed: answers.supportNeed?.trim() || undefined,
      reviewNote: answers.reviewNote?.trim() || undefined,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    });
    setExpandedPatternIds((prev) => ({ ...prev, [editingPatternId]: true }));
  };

  const discardPatternFlow = () => {
    if (editingPatternId && isNewPattern) onDeletePattern(editingPatternId);
    else if (originalPattern) onSavePattern(originalPattern);
    resetPatternForm();
  };

  const saveMomentFlow = (answers: Record<string, string>) => {
    if (!momentFormPatternId) return;
    const id = editingMomentId || momentDraftId;
    if (!id) return;
    const now = new Date().toISOString();
    const existing =
      observations.find((observation) => observation.id === id) || originalObservation;

    onSaveObservation({
      id,
      patternId: momentFormPatternId,
      date: answers.date || today,
      situation: answers.situation?.trim() || undefined,
      noticedExperience: answers.noticedExperience?.trim() || undefined,
      helpfulFunctionOrCost: answers.helpfulFunctionOrCost?.trim() || undefined,
      beliefHypothesis: answers.beliefHypothesis?.trim() || undefined,
      nextStep: answers.nextStep?.trim() || undefined,
      reflection: answers.reflection?.trim() || undefined,
      transferredToTodayDate: existing?.transferredToTodayDate,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    });
  };

  const discardMomentFlow = () => {
    if (momentDraftId) onDeleteObservation(momentDraftId);
    else if (originalObservation) onSaveObservation(originalObservation);
    resetMomentForm();
  };

  const normalizedTodayTitles = useMemo(
    () => new Set(existingTodayTaskTitles.map((t) => t.trim().toLowerCase())),
    [existingTodayTaskTitles]
  );

  const isDuplicateTransfer =
    transferText.trim().length > 0 && normalizedTodayTitles.has(transferText.trim().toLowerCase());

  const handleConfirmTransfer = () => {
    if (!transferObservationId || !onTransferStepToToday || isTransferring) return;
    const clean = transferText.trim();
    if (!clean || normalizedTodayTitles.has(clean.toLowerCase())) return;

    setIsTransferring(true);
    try {
      const ok = onTransferStepToToday(clean, transferObservationId);
      if (ok) {
        setTransferObservationId(null);
        setTransferText('');
      }
    } finally {
      setIsTransferring(false);
    }
  };

  const handleCopyStep = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    } catch {
      // Clipboard API may be unavailable; silently ignore
    }
  };

  const activePattern =
    (editingPatternId && patterns.find((pattern) => pattern.id === editingPatternId)) || originalPattern;
  const patternFlow = getPatternFlowSteps(language);
  const activeObservation =
    (editingMomentId && observations.find((observation) => observation.id === editingMomentId)) ||
    originalObservation;
  const momentFlow = getMomentFlowSteps(
    language,
    !activeObservation || Boolean(activeObservation.situation)
  );

  return (
    <section
      aria-labelledby="shadow-pattern-tracker-heading"
      className="p-5 bg-white rounded-2xl border border-[#DDD6C8] space-y-4"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h4
              id="shadow-pattern-tracker-heading"
              className="text-xs font-bold uppercase tracking-wider text-[#1C261F]"
            >
              {copy.title}
            </h4>
            {patterns.length > 0 && (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-[#DDD6C8] text-[#556358]">
                {patterns.length}
              </span>
            )}
          </div>
          <p className="text-xs text-[#556358] leading-relaxed">{copy.oneLineExplain}</p>
        </div>

        <button
          type="button"
          onClick={() => setIsSectionOpen((prev) => !prev)}
          aria-expanded={isSectionOpen}
          aria-controls="shadow-pattern-tracker-body"
          className="px-3 py-1.5 rounded-xl border border-[#DDD6C8] bg-[#FAF7F2] hover:bg-[#EDE8DE] text-[#1C261F] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer self-start sm:self-auto shrink-0"
        >
          {isSectionOpen ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-[#2E4736]" />
              <span>{language === 'de' ? 'Einklappen' : language === 'lv' ? 'Sakļaut' : 'Collapse'}</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-[#2E4736]" />
              <span>{language === 'de' ? 'Öffnen' : language === 'lv' ? 'Atvērt' : 'Open'}</span>
            </>
          )}
        </button>
      </div>

      {isSectionOpen && (
        <div id="shadow-pattern-tracker-body" className="space-y-4 pt-2 border-t border-[#EDE8DE]">
          {/* Orientation line (HTML text, not image) */}
          <div className="text-[11px] font-medium text-[#556358] bg-[#FAF7F2] px-3 py-1.5 rounded-xl border border-[#EDE8DE] inline-block">
            {copy.orientationLine}
          </div>

          {/* Empty state */}
          {patterns.length === 0 && !isPatternFormOpen && (
            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#DDD6C8] space-y-3">
              <p className="text-xs text-[#1C261F] leading-relaxed">{copy.emptyText}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={openNewPatternForm}
                  className="px-3.5 py-2 rounded-xl bg-[#2E4736] hover:bg-[#23382a] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{copy.addPatternBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowExample((prev) => !prev)}
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#EDE8DE] border border-[#DDD6C8] text-[#1C261F] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-[#556358]" />
                  <span>{showExample ? copy.hideExampleBtn : copy.viewExampleBtn}</span>
                </button>
              </div>
            </div>
          )}

          {/* Optional Fictional Example (never saved) */}
          {showExample && (
            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-dashed border-[#C7BEAE] space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-[#DDD6C8] text-[11px] font-semibold text-[#556358]">
                  <BookOpen className="w-3 h-3" />
                  {copy.exampleBadge}
                </span>
                <button
                  type="button"
                  onClick={() => setShowExample(false)}
                  aria-label={copy.hideExampleBtn}
                  className="p-1 rounded-lg hover:bg-[#EDE8DE] text-[#556358] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[11px] text-[#556358] italic">{copy.exampleNote}</p>
              <div className="space-y-1.5 text-[#1C261F]">
                <p><strong>{copy.exampleTitle}</strong></p>
                <p>{copy.exampleMoment}</p>
                <p className="text-[#556358]">{copy.exampleFunction}</p>
                <p className="text-[#556358]">{copy.exampleBelief}</p>
                <p><span className="font-semibold">{copy.directionPrefix}</span> {copy.exampleDirection}</p>
                <p><span className="font-semibold">→</span> {copy.exampleStep}</p>
                <p className="text-[#556358]"><span className="font-semibold">{copy.reviewPrefix}</span> {copy.exampleReview}</p>
              </div>
            </div>
          )}

          {/* Action bar when patterns already exist */}
          {patterns.length > 0 && !isPatternFormOpen && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={openNewPatternForm}
                className="px-3.5 py-2 rounded-xl bg-[#2E4736] hover:bg-[#23382a] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{copy.addPatternBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowExample((prev) => !prev)}
                className="px-3 py-1.5 rounded-xl bg-[#FAF7F2] hover:bg-[#EDE8DE] border border-[#DDD6C8] text-[#556358] text-[11px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Eye className="w-3 h-3" />
                <span>{showExample ? copy.hideExampleBtn : copy.viewExampleBtn}</span>
              </button>
            </div>
          )}

          {isPatternFormOpen && (
            <ShadowPatternSwipeFlow
              heading={patternFlow.heading}
              steps={patternFlow.steps}
              initialValues={{
                title: activePattern?.title || '',
                signs: activePattern?.signs || '',
                direction: activePattern?.direction || '',
                situations: activePattern?.situations || '',
                helpfulFunction: activePattern?.helpfulFunction || '',
                beliefHypothesis: activePattern?.beliefHypothesis || '',
                supportNeed: activePattern?.supportNeed || '',
                reviewNote: activePattern?.reviewNote || '',
              }}
              language={language}
              onSave={savePatternFlow}
              onClose={resetPatternForm}
              onDiscard={discardPatternFlow}
            />
          )}
          {isPatternFormOpen && false && (
            <form
              onSubmit={handleSavePatternSubmit}
              className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#DDD6C8] space-y-3"
            >
              <div>
                <label htmlFor="sp-title" className="block text-xs font-semibold text-[#1C261F] mb-1">
                  {copy.patternNameLabel}
                </label>
                <input
                  id="sp-title"
                  type="text"
                  value={patternTitle}
                  onChange={(e) => {
                    setPatternTitle(e.target.value);
                    if (patternError) setPatternError('');
                  }}
                  placeholder={copy.patternNamePlaceholder}
                  className="w-full text-xs px-3 py-2 bg-white border border-[#DDD6C8] rounded-xl text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                />
                {patternError && (
                  <p role="alert" className="mt-1 text-[11px] text-amber-800 font-medium">
                    {patternError}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sp-signs" className="block text-xs font-medium text-[#1C261F] mb-1">
                    {copy.signsLabel}
                  </label>
                  <input
                    id="sp-signs"
                    type="text"
                    value={patternSigns}
                    onChange={(e) => setPatternSigns(e.target.value)}
                    placeholder={copy.signsPlaceholder}
                    className="w-full text-xs px-3 py-2 bg-white border border-[#DDD6C8] rounded-xl text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                  />
                </div>
                <div>
                  <label htmlFor="sp-direction" className="block text-xs font-medium text-[#1C261F] mb-1">
                    {copy.directionLabel}
                  </label>
                  <input
                    id="sp-direction"
                    type="text"
                    value={patternDirection}
                    onChange={(e) => setPatternDirection(e.target.value)}
                    placeholder={copy.directionPlaceholder}
                    className="w-full text-xs px-3 py-2 bg-white border border-[#DDD6C8] rounded-xl text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                  />
                </div>
              </div>

              {/* Collapsible Deepening */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowDeepening((prev) => !prev)}
                  aria-expanded={showDeepening}
                  className="text-xs font-semibold text-[#2E4736] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  {showDeepening ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  <span>{copy.deepeningToggle}</span>
                </button>

                {showDeepening && (
                  <div className="mt-3 space-y-3 pt-3 border-t border-[#DDD6C8]">
                    <div>
                      <label htmlFor="sp-situations" className="block text-xs font-medium text-[#1C261F] mb-1">
                        {copy.situationsLabel}
                      </label>
                      <textarea
                        id="sp-situations"
                        rows={2}
                        value={patternSituations}
                        onChange={(e) => setPatternSituations(e.target.value)}
                        className="w-full text-xs px-3 py-2 bg-white border border-[#DDD6C8] rounded-xl text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                      />
                    </div>
                    <div>
                      <label htmlFor="sp-helpful" className="block text-xs font-medium text-[#1C261F] mb-1">
                        {copy.helpfulFunctionLabel}
                      </label>
                      <textarea
                        id="sp-helpful"
                        rows={2}
                        value={patternHelpful}
                        onChange={(e) => setPatternHelpful(e.target.value)}
                        className="w-full text-xs px-3 py-2 bg-white border border-[#DDD6C8] rounded-xl text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                      />
                    </div>
                    <div>
                      <label htmlFor="sp-belief" className="block text-xs font-medium text-[#1C261F] mb-1">
                        {copy.beliefHypothesisLabel}
                      </label>
                      <input
                        id="sp-belief"
                        type="text"
                        value={patternBelief}
                        onChange={(e) => setPatternBelief(e.target.value)}
                        className="w-full text-xs px-3 py-2 bg-white border border-[#DDD6C8] rounded-xl text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                      />
                      <p className="text-[11px] text-[#556358] mt-0.5">{copy.beliefHint}</p>
                    </div>
                    <div>
                      <label htmlFor="sp-support" className="block text-xs font-medium text-[#1C261F] mb-1">
                        {copy.supportNeedLabel}
                      </label>
                      <input
                        id="sp-support"
                        type="text"
                        value={patternSupport}
                        onChange={(e) => setPatternSupport(e.target.value)}
                        className="w-full text-xs px-3 py-2 bg-white border border-[#DDD6C8] rounded-xl text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                      />
                    </div>
                    <div>
                      <label htmlFor="sp-review" className="block text-xs font-medium text-[#1C261F] mb-1">
                        {copy.patternReviewLabel}
                      </label>
                      <textarea
                        id="sp-review"
                        rows={2}
                        value={patternReview}
                        onChange={(e) => setPatternReview(e.target.value)}
                        className="w-full text-xs px-3 py-2 bg-white border border-[#DDD6C8] rounded-xl text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={resetPatternForm}
                  className="px-3 py-1.5 rounded-xl border border-[#DDD6C8] bg-white hover:bg-[#EDE8DE] text-xs font-semibold text-[#1C261F] cursor-pointer"
                >
                  {copy.cancel}
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-[#2E4736] hover:bg-[#23382a] text-xs font-semibold text-white cursor-pointer"
                >
                  {copy.save}
                </button>
              </div>
            </form>
          )}

          {/* Pattern List */}
          {patterns.length > 0 && (
            <div className="space-y-3">
              {patterns.map((pattern) => {
                const patternObs = observations
                  .filter((o) => o.patternId === pattern.id)
                  .sort((a, b) => (b.date + b.createdAt).localeCompare(a.date + a.createdAt));
                const isExpanded = Boolean(expandedPatternIds[pattern.id]);

                return (
                  <div
                    key={pattern.id}
                    className="rounded-2xl border border-[#DDD6C8] bg-[#FAF7F2]/70 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedPatternIds((prev) => ({ ...prev, [pattern.id]: !prev[pattern.id] }))
                        }
                        aria-expanded={isExpanded}
                        className="text-left flex-1 space-y-1 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[#1C261F]">{pattern.title}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-[#556358] shrink-0" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-[#556358] shrink-0" />
                          )}
                        </div>
                        {pattern.direction && (
                          <p className="text-xs text-[#2E4736]">
                            <span className="font-medium">{copy.directionPrefix}</span> {pattern.direction}
                          </p>
                        )}
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditPatternForm(pattern)}
                          aria-label={`${copy.edit}: ${pattern.title}`}
                          className="p-1.5 rounded-lg hover:bg-white text-[#556358] hover:text-[#1C261F] cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeletePatternId(pattern.id)}
                          aria-label={`${copy.delete}: ${pattern.title}`}
                          className="p-1.5 rounded-lg hover:bg-white text-[#556358] hover:text-amber-800 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Delete Pattern Confirmation */}
                    {confirmDeletePatternId === pattern.id && (
                      <div
                        role="alertdialog"
                        aria-label={copy.delete}
                        className="p-3 rounded-xl bg-white border border-amber-300 space-y-2 text-xs"
                      >
                        <p className="text-[#1C261F]">{copy.confirmDeletePattern(patternObs.length)}</p>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmDeletePatternId(null)}
                            className="px-3 py-1 rounded-lg border border-[#DDD6C8] text-[#1C261F] font-medium cursor-pointer"
                          >
                            {copy.cancel}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDeletePattern(pattern.id);
                              setConfirmDeletePatternId(null);
                            }}
                            className="px-3 py-1 rounded-lg bg-amber-800 text-white font-semibold cursor-pointer"
                          >
                            {copy.confirmDeleteYes}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Expanded Pattern Details + Moments */}
                    {isExpanded && (
                      <div className="space-y-3 pt-2 border-t border-[#DDD6C8]/80">
                        {(pattern.signs ||
                          pattern.situations ||
                          pattern.helpfulFunction ||
                          pattern.beliefHypothesis ||
                          pattern.supportNeed ||
                          pattern.reviewNote) && (
                          <div className="p-3 rounded-xl bg-white border border-[#EDE8DE] space-y-1.5 text-xs text-[#556358]">
                            {pattern.signs && (
                              <p>
                                <strong className="text-[#1C261F]">{copy.signsLabel.replace(' (optional)', '').replace(' (neobligāti)', '')}:</strong>{' '}
                                {pattern.signs}
                              </p>
                            )}
                            {pattern.situations && (
                              <p>
                                <strong className="text-[#1C261F]">{copy.situationsLabel}</strong> {pattern.situations}
                              </p>
                            )}
                            {pattern.helpfulFunction && (
                              <p>
                                <strong className="text-[#1C261F]">{copy.helpfulFunctionLabel}</strong>{' '}
                                {pattern.helpfulFunction}
                              </p>
                            )}
                            {pattern.beliefHypothesis && (
                              <p>
                                <strong className="text-[#1C261F]">{copy.beliefHypothesisLabel}</strong>{' '}
                                {pattern.beliefHypothesis}
                              </p>
                            )}
                            {pattern.supportNeed && (
                              <p>
                                <strong className="text-[#1C261F]">{copy.supportNeedLabel}</strong>{' '}
                                {pattern.supportNeed}
                              </p>
                            )}
                            {pattern.reviewNote && (
                              <p>
                                <strong className="text-[#1C261F]">{copy.reviewPrefix}</strong> {pattern.reviewNote}
                              </p>
                            )}
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-2">
                          <h5 className="text-xs font-bold uppercase tracking-wider text-[#556358]">
                            {copy.momentsHeading(patternObs.length)}
                          </h5>
                          <button
                            type="button"
                            onClick={() => openNewMomentForm(pattern.id)}
                            className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#EDE8DE] border border-[#DDD6C8] text-[#1C261F] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5 text-[#2E4736]" />
                            <span>{copy.addMomentBtn}</span>
                          </button>
                        </div>

                        {momentFormPatternId === pattern.id && (
                          <ShadowPatternSwipeFlow
                            heading={momentFlow.heading}
                            steps={momentFlow.steps}
                            initialValues={{
                              date: activeObservation?.date || today,
                              situation: activeObservation?.situation || '',
                              noticedExperience: activeObservation?.noticedExperience || '',
                              helpfulFunctionOrCost: activeObservation?.helpfulFunctionOrCost || '',
                              beliefHypothesis: activeObservation?.beliefHypothesis || '',
                              nextStep: activeObservation?.nextStep || '',
                              reflection: activeObservation?.reflection || '',
                            }}
                            language={language}
                            onSave={saveMomentFlow}
                            onClose={resetMomentForm}
                            onDiscard={discardMomentFlow}
                          />
                        )}
                        {/* Moment Form */}
                        {momentFormPatternId === pattern.id && false && (
                          <form
                            onSubmit={handleSaveMomentSubmit}
                            className="p-3.5 rounded-xl bg-white border border-[#2E4736]/30 space-y-3"
                          >
                            <div>
                              <label htmlFor="obs-date" className="block text-xs font-medium text-[#1C261F] mb-1">
                                {copy.momentDateLabel}
                              </label>
                              <input
                                id="obs-date"
                                type="date"
                                value={momentDate}
                                onChange={(e) => setMomentDate(e.target.value)}
                                className="text-xs px-3 py-1.5 bg-[#FAF7F2] border border-[#DDD6C8] rounded-xl text-[#1C261F]"
                              />
                            </div>

                            <div>
                              <label htmlFor="obs-situation" className="block text-xs font-medium text-[#1C261F] mb-1">
                                {copy.momentSituationLabel}
                              </label>
                              <textarea
                                id="obs-situation"
                                rows={2}
                                value={momentSituation}
                                onChange={(e) => {
                                  setMomentSituation(e.target.value);
                                  if (momentError) setMomentError('');
                                }}
                                className="w-full text-xs px-3 py-2 bg-[#FAF7F2] border border-[#DDD6C8] rounded-xl text-[#1C261F]"
                              />
                            </div>

                            <div>
                              <label htmlFor="obs-experience" className="block text-xs font-medium text-[#1C261F] mb-1">
                                {copy.momentExperienceLabel}
                              </label>
                              <textarea
                                id="obs-experience"
                                rows={2}
                                value={momentExperience}
                                onChange={(e) => {
                                  setMomentExperience(e.target.value);
                                  if (momentError) setMomentError('');
                                }}
                                className="w-full text-xs px-3 py-2 bg-[#FAF7F2] border border-[#DDD6C8] rounded-xl text-[#1C261F]"
                              />
                            </div>

                            <div>
                              <label htmlFor="obs-cost" className="block text-xs font-medium text-[#1C261F] mb-1">
                                {copy.momentCostLabel}
                              </label>
                              <textarea
                                id="obs-cost"
                                rows={2}
                                value={momentCost}
                                onChange={(e) => {
                                  setMomentCost(e.target.value);
                                  if (momentError) setMomentError('');
                                }}
                                className="w-full text-xs px-3 py-2 bg-[#FAF7F2] border border-[#DDD6C8] rounded-xl text-[#1C261F]"
                              />
                            </div>

                            <div>
                              <label htmlFor="obs-belief" className="block text-xs font-medium text-[#1C261F] mb-1">
                                {copy.momentBeliefLabel}
                              </label>
                              <input
                                id="obs-belief"
                                type="text"
                                value={momentBelief}
                                onChange={(e) => {
                                  setMomentBelief(e.target.value);
                                  if (momentError) setMomentError('');
                                }}
                                className="w-full text-xs px-3 py-2 bg-[#FAF7F2] border border-[#DDD6C8] rounded-xl text-[#1C261F]"
                              />
                              <p className="text-[11px] text-[#556358] mt-0.5">{copy.beliefHint}</p>
                            </div>

                            <div>
                              <label htmlFor="obs-step" className="block text-xs font-medium text-[#1C261F] mb-1">
                                {copy.momentNextStepLabel}
                              </label>
                              <input
                                id="obs-step"
                                type="text"
                                value={momentNextStep}
                                onChange={(e) => {
                                  setMomentNextStep(e.target.value);
                                  if (momentError) setMomentError('');
                                }}
                                className="w-full text-xs px-3 py-2 bg-[#FAF7F2] border border-[#DDD6C8] rounded-xl text-[#1C261F]"
                              />
                              <div className="flex flex-wrap gap-1.5 mt-1.5">
                                {[copy.quickPause, copy.quickSupport, copy.quickOpen].map((chip) => (
                                  <button
                                    key={chip}
                                    type="button"
                                    onClick={() => {
                                      setMomentNextStep(chip);
                                      if (momentError) setMomentError('');
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] hover:bg-[#EDE8DE] border border-[#DDD6C8] text-[11px] text-[#556358] cursor-pointer"
                                  >
                                    {chip}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div>
                              <label htmlFor="obs-reflection" className="block text-xs font-medium text-[#1C261F] mb-1">
                                {copy.momentReflectionLabel}
                              </label>
                              <textarea
                                id="obs-reflection"
                                rows={2}
                                value={momentReflection}
                                onChange={(e) => {
                                  setMomentReflection(e.target.value);
                                  if (momentError) setMomentError('');
                                }}
                                className="w-full text-xs px-3 py-2 bg-[#FAF7F2] border border-[#DDD6C8] rounded-xl text-[#1C261F]"
                              />
                            </div>

                            {momentError && (
                              <p role="alert" className="text-[11px] text-amber-800 font-medium">
                                {momentError}
                              </p>
                            )}

                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={resetMomentForm}
                                className="px-3 py-1.5 rounded-xl border border-[#DDD6C8] bg-white text-xs font-semibold text-[#1C261F] cursor-pointer"
                              >
                                {copy.cancel}
                              </button>
                              <button
                                type="submit"
                                className="px-4 py-1.5 rounded-xl bg-[#2E4736] text-xs font-semibold text-white cursor-pointer"
                              >
                                {copy.save}
                              </button>
                            </div>
                          </form>
                        )}

                        {/* Moments List */}
                        {patternObs.length === 0 ? (
                          <p className="text-xs text-[#556358] italic">{copy.noMomentsYet}</p>
                        ) : (
                          <div className="space-y-2.5">
                            {patternObs.map((obs) => (
                              <div
                                key={obs.id}
                                className="p-3.5 rounded-xl bg-white border border-[#DDD6C8] space-y-2 text-xs"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-semibold text-[#2E4736]">{obs.date}</span>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => openEditMomentForm(obs)}
                                      aria-label={`${copy.edit} (${obs.date})`}
                                      className="p-1 rounded-lg hover:bg-[#FAF7F2] text-[#556358] cursor-pointer"
                                    >
                                      <Edit2 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteMomentId(obs.id)}
                                      aria-label={`${copy.delete} (${obs.date})`}
                                      className="p-1 rounded-lg hover:bg-[#FAF7F2] text-[#556358] hover:text-amber-800 cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>

                                {confirmDeleteMomentId === obs.id && (
                                  <div
                                    role="alertdialog"
                                    aria-label={copy.confirmDeleteMoment}
                                    className="p-2.5 rounded-xl bg-[#FAF7F2] border border-amber-300 flex items-center justify-between gap-2"
                                  >
                                    <span>{copy.confirmDeleteMoment}</span>
                                    <div className="flex gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteMomentId(null)}
                                        className="px-2.5 py-1 rounded-lg border border-[#DDD6C8] bg-white font-medium cursor-pointer"
                                      >
                                        {copy.cancel}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          onDeleteObservation(obs.id);
                                          setConfirmDeleteMomentId(null);
                                        }}
                                        className="px-2.5 py-1 rounded-lg bg-amber-800 text-white font-semibold cursor-pointer"
                                      >
                                        {copy.confirmDeleteYes}
                                      </button>
                                    </div>
                                  </div>
                                )}

                                {obs.situation && <p className="text-[#1C261F]">{obs.situation}</p>}
                                {obs.noticedExperience && (
                                  <p className="text-[#556358]">{obs.noticedExperience}</p>
                                )}
                                {obs.helpfulFunctionOrCost && (
                                  <p className="text-[#556358]">{obs.helpfulFunctionOrCost}</p>
                                )}
                                {obs.beliefHypothesis && (
                                  <p className="text-[#556358] italic">{obs.beliefHypothesis}</p>
                                )}

                                {obs.nextStep && (
                                  <div className="pt-2 border-t border-[#EDE8DE] space-y-2">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <p className="text-[#1C261F] font-medium inline-flex items-center gap-1.5">
                                        <Sparkles className="w-3.5 h-3.5 text-[#2E4736]" />
                                        <span>{obs.nextStep}</span>
                                      </p>
                                      <div className="flex flex-wrap items-center gap-1.5">
                                        {obs.transferredToTodayDate && (
                                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#EAF0EB] text-[#2E4736] font-medium">
                                            {copy.transferredBadge(obs.transferredToTodayDate)}
                                          </span>
                                        )}
                                        <button
                                          type="button"
                                          onClick={() => handleCopyStep(obs.id, obs.nextStep!)}
                                          className="px-2.5 py-1 rounded-lg border border-[#DDD6C8] bg-[#FAF7F2] hover:bg-[#EDE8DE] text-[11px] font-medium text-[#1C261F] inline-flex items-center gap-1 cursor-pointer"
                                        >
                                          {copiedId === obs.id ? (
                                            <>
                                              <Check className="w-3 h-3 text-[#2E4736]" />
                                              <span>{copy.copiedLabel}</span>
                                            </>
                                          ) : (
                                            <>
                                              <Copy className="w-3 h-3" />
                                              <span>{copy.copyStepBtn}</span>
                                            </>
                                          )}
                                        </button>
                                        {onTransferStepToToday && (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setTransferObservationId(obs.id);
                                              setTransferText(obs.nextStep || '');
                                            }}
                                            className="px-2.5 py-1 rounded-lg bg-[#2E4736] hover:bg-[#23382a] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                                          >
                                            <CalendarPlus className="w-3 h-3" />
                                            <span>{copy.addToTodayBtn}</span>
                                          </button>
                                        )}
                                      </div>
                                    </div>

                                    {/* Explicit Transfer Preview */}
                                    {transferObservationId === obs.id && (
                                      <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#2E4736]/30 space-y-2">
                                        <p className="text-xs font-semibold text-[#1C261F]">{copy.transferHeading}</p>
                                        <input
                                          type="text"
                                          value={transferText}
                                          onChange={(e) => setTransferText(e.target.value)}
                                          aria-label={copy.transferHeading}
                                          className="w-full text-xs px-3 py-1.5 bg-white border border-[#DDD6C8] rounded-lg text-[#1C261F]"
                                        />
                                        <p className="text-[11px] text-[#556358]">{copy.transferTargetNote(today)}</p>
                                        <p className="text-[11px] text-[#2E4736] font-medium">{copy.transferPrivacyNote}</p>
                                        {isDuplicateTransfer && (
                                          <p role="status" className="text-[11px] text-amber-800 font-medium">
                                            {copy.transferDuplicateWarn}
                                          </p>
                                        )}
                                        <div className="flex justify-end gap-2">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setTransferObservationId(null);
                                              setTransferText('');
                                            }}
                                            className="px-3 py-1 rounded-lg border border-[#DDD6C8] bg-white text-[11px] font-semibold text-[#1C261F] cursor-pointer"
                                          >
                                            {copy.cancel}
                                          </button>
                                          <button
                                            type="button"
                                            disabled={!transferText.trim() || isDuplicateTransfer || isTransferring}
                                            onClick={handleConfirmTransfer}
                                            className="px-3 py-1 rounded-lg bg-[#2E4736] disabled:opacity-50 text-white text-[11px] font-semibold cursor-pointer"
                                          >
                                            {copy.transferConfirmBtn}
                                          </button>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                )}

                                {obs.reflection && (
                                  <p className="text-[#556358] pt-1 border-t border-[#EDE8DE]">
                                    <strong className="text-[#1C261F]">{copy.reviewPrefix}</strong> {obs.reflection}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Honest Storage & Support Footer */}
          <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#EDE8DE] space-y-1 text-[11px] text-[#556358]">
            <p className="flex items-start gap-1.5">
              <Info className="w-3.5 h-3.5 text-[#2E4736] shrink-0 mt-0.5" />
              <span>{copy.privacyLocal}</span>
            </p>
            {isCloudConnected && !isGuestSync && <p className="pl-5">{copy.privacyCloud}</p>}
            {isGuestSync && <p className="pl-5 text-amber-800 font-medium">{copy.privacyGuestWarn}</p>}
            <p className="pl-5">{copy.supportNote}</p>
          </div>
        </div>
      )}
    </section>
  );
};
