/**
 * Rooted 10-Day Reset Program & Milestone Framework
 *
 * Connects the 10-day curriculum with real goals, identity Leitbild,
 * halfway reflection, completion vision, and health & safety boundaries.
 * Strictly honors PDF pages 134–135:
 * - No therapy or healing promises.
 * - No abrupt substance cessation commands; gentle, self-compassionate reduction.
 * - Low-barrier, shame-free next steps and mini-versions.
 */

import { Language } from '../types';
export * from './resetCurriculum';

export interface MilestoneHealthSafetyBoundary {
  title: string;
  notice: string;
  principles: string[];
}

export interface ResetMilestone {
  dayNumber: number;
  type: 'day1_intention' | 'day5_halfway' | 'day10_completion';
  title: string;
  badge: string;
  leitbildPrompt: string;
  explanation: string;
  goalVisionDescription: string;
  defaultMicroStep: string;
  healthSafety: MilestoneHealthSafetyBoundary;
}

export const RESET_MILESTONES_DE: Record<number, ResetMilestone> = {
  1: {
    dayNumber: 1,
    type: 'day1_intention',
    title: 'Intention & erstes Leitbild',
    badge: 'Meilenstein 1 · Tag 1',
    leitbildPrompt: 'Was ist dein Leitbild und deine tiefste Intention für diese 10 Tage? Welches Ziel ruft dich?',
    explanation:
      'An Tag 1 legen wir das Fundament. Du musst nichts beweisen oder reparieren. Es geht darum, deine wahre Absicht als inneren Leitstern zu formulieren und mit einem konkreten Ziel oder einer Vision zu verknüpfen.',
    goalVisionDescription:
      'Verbinde deine 10-Tage-Reise mit einem konkreten Ziel aus deinem Kompass oder formuliere ein neues Leitbild für deine Identität.',
    defaultMicroStep: 'Schreibe einen einzigen ehrlichen Satz als Leitbild für deine 10 Tage auf und atme dreimal tief durch.',
    healthSafety: {
      title: 'Schutz- & Gesundheitsgrenze (PDF S. 134–135)',
      notice: 'Selbstführung statt Heilversprechen · Sanfte Reduktion statt Kaltentzug',
      principles: [
        'Kein Heil- oder Therapieversprechen: Rooted dient der persönlichen Selbstführung und Klärung, niemals als Ersatz für medizinische oder psychotherapeutische Behandlung.',
        'Kein abrupter Substanzentzug: Bei stofflichen Gewohnheiten oder Abhängigkeitsrisiken keinen eigenmächtigen, harten Kaltentzug erzwingen. Wähle behutsame Reduktion mit Selbstmitgefühl und konsultiere im Zweifel ärztliche Unterstützung. Verschriebene Medikamente niemals eigenmächtig absetzen.',
        'Niedrigschwellige nächste Schritte: 1 machbare Tat am Tag schlägt jeden Perfektionismus. Beginne klein (z. B. 2–5 Minuten Stille).',
      ],
    },
  },
  5: {
    dayNumber: 5,
    type: 'day5_halfway',
    title: 'Halbzeit-Spiegel: Was funktioniert, was darf einfacher sein?',
    badge: 'Meilenstein 2 · Tag 5 (Halbzeit)',
    leitbildPrompt: 'Was hat in den ersten 5 Tagen spürbar Kraft geschenkt – und wo darf die Latte freundlich gesenkt werden?',
    explanation:
      'Die Halbzeit ist kein Zensurenbuch, sondern ein ehrlicher Spiegel. Reife Führung bedeutet, Druck und Überforderung rechtzeitig zu erkennen und Routinen so anzupassen, dass sie nähren statt auszulaugen.',
    goalVisionDescription:
      'Überprüfe deine Richtung: Verstärke, was dir guttut, und vereinfache radikal, was sich nach Krampf anfühlt.',
    defaultMicroStep: 'Senke eine einzige Praxis heute bewusst auf die 2-Minuten-Version herunter und feiere das Weitermachen.',
    healthSafety: {
      title: 'Schutz- & Gesundheitsgrenze (PDF S. 134–135)',
      notice: 'Entlastung ohne Scham · Geschützter Raum',
      principles: [
        'Kein Leistungsdruck: Wenn dich eine Praxis stresst oder blockiert, pausiere oder reduziere sie ohne Schuldgefühl.',
        'Schutzgrenze Schattenarbeit: Keine unbegleiteten Traumainventare auf eigene Faust. Nutze bei Bedarf den sicheren Ausweichpfad (ruhiger Naturspaziergang, Grenzen spüren).',
        'Erlaubnis zur Mini-Version: Jeder Tag mit der 2-Minuten-Version zählt zu 100%. Kontinuität bedeutet Wiederkehr, nicht Perfektion.',
      ],
    },
  },
  10: {
    dayNumber: 10,
    type: 'day10_completion',
    title: 'Reset-Abschluss & Vision für das Weitergehen',
    badge: 'Meilenstein 3 · Tag 10 (Abschluss)',
    leitbildPrompt: 'Wer bin ich in diesen 10 Tagen geworden? Welche Identität und welchen unerschütterlichen Anker nehme ich mit?',
    explanation:
      'Du hast 10 Tage Raum für Klarheit gehalten. Jetzt verankern wir deine Haltung als gelebte Identität. Ein einziger fester Anker für die nächsten 30 Tage trägt deine Vision tragfähig in den Alltag.',
    goalVisionDescription:
      'Verankere deine neue Identität und bestimme deinen EINEN unverhandelbaren Anker (Routine oder Ziel) für die kommenden 30 Tage.',
    defaultMicroStep: 'Schreibe deinen privaten Brief an dein zukünftiges Ich und wähle dein freiwilliges Snippet für den Kreis.',
    healthSafety: {
      title: 'Schutz- & Gesundheitsgrenze (PDF S. 134–135)',
      notice: 'Nachhaltige Re-Integration · Freiwilligkeit im Kreis',
      principles: [
        'Sanftes Weitergehen statt Extremismus: Keine radikalen Folgekataloge, die neue Überforderung erzeugen. Ein einziger stabiler Anker genügt.',
        'Der Brief an dich bleibt dein Geheimnis und wird in der App nicht gespeichert. Im Kreis teilst du nur einen freiwilligen Satz.',
        'Schamfreie Rückkehr als Lebenshaltung: Auch in den nächsten Monaten wirst du straucheln. Dein wahrer Gewinn ist das Vertrauen, jederzeit in 2 Minuten schamfrei zurückzukehren.',
      ],
    },
  },
};

export const RESET_MILESTONES_EN: Record<number, ResetMilestone> = {
  1: {
    dayNumber: 1,
    type: 'day1_intention',
    title: 'Intention & Guiding Vision',
    badge: 'Milestone 1 · Day 1',
    leitbildPrompt: 'What is your core intention and vision for these 10 days? What goal calls you?',
    explanation:
      'On Day 1 we lay the foundation. You do not need to fix or prove anything. It is about articulating your honest intention as a guiding star linked to a real goal or vision.',
    goalVisionDescription:
      'Connect your 10-day reset with a concrete goal from your compass or define a new identity guiding star.',
    defaultMicroStep: 'Write down a single honest sentence as your reset vision and take three deep breaths.',
    healthSafety: {
      title: 'Health & Safety Boundaries (PDF pp. 134–135)',
      notice: 'Self-leadership instead of medical claims · Gentle reduction instead of abrupt withdrawal',
      principles: [
        'No medical or therapeutic claims: Rooted is a tool for personal self-leadership and reflection, not a substitute for clinical or psychological care.',
        'No abrupt unsupervised withdrawal: If dealing with chemical substance habits or dependency, do not attempt severe cold turkey alone. Choose compassionate gradual reduction and seek medical advice when needed. Never alter prescribed medication on your own.',
        'Low-barrier doable next steps: 1 doable daily action beats perfectionism. Start gently with 2–5 minutes of presence.',
      ],
    },
  },
  5: {
    dayNumber: 5,
    type: 'day5_halfway',
    title: 'Halfway Mirror: What works, what could be simpler?',
    badge: 'Milestone 2 · Day 5 (Halfway)',
    leitbildPrompt: 'What brought noticeable clarity in the first 5 days — and where can expectations be gently lowered?',
    explanation:
      'The halfway point is not a performance review, but an honest mirror. Grounded leadership means spotting overwhelm early and adapting routines so they nourish rather than deplete you.',
    goalVisionDescription:
      'Recalibrate your compass: double down on what gives you energy, and simplify what feels forced.',
    defaultMicroStep: 'Deliberately drop one routine today to its 2-minute version and celebrate staying in the game.',
    healthSafety: {
      title: 'Health & Safety Boundaries (PDF pp. 134–135)',
      notice: 'Shame-free relief · Safe container',
      principles: [
        'Zero performance shame: If a practice creates unhelpful anxiety, pause or reduce it freely.',
        'Safety boundary on shadow inquiry: No solo trauma diving. Use the safe alternative (nature walk, grounding boundaries) whenever needed.',
        'Full permission for mini-versions: 2-minute practices count 100%. Continuity means returning without drama.',
      ],
    },
  },
  10: {
    dayNumber: 10,
    type: 'day10_completion',
    title: 'Reset Completion & Vision for Moving Forward',
    badge: 'Milestone 3 · Day 10 (Completion)',
    leitbildPrompt: 'Who have I become in these 10 days? What grounded identity and single anchor do I carry forward?',
    explanation:
      'You held space for 10 days. Now we anchor your stance as lived identity. A single unshakeable anchor for the next 30 days carries your vision seamlessly into daily life.',
    goalVisionDescription:
      'Anchor your new identity and choose the ONE non-negotiable anchor habit or goal for the next 30 days.',
    defaultMicroStep: 'Complete your private letter to your future self and select your voluntary snippet for the circle.',
    healthSafety: {
      title: 'Health & Safety Boundaries (PDF pp. 134–135)',
      notice: 'Sustainable re-integration · Voluntary sharing in the circle',
      principles: [
        'Gentle progression over extremes: Avoid overwhelming new challenge lists. One solid anchor is enough.',
        'The letter to yourself stays yours and is not saved in the app. In the circle, you share only one sentence you choose.',
        'Shame-free return as a way of life: You will stumble in the future. Your real mastery is knowing you can return in 2 minutes.',
      ],
    },
  },
};

export const RESET_HEALTH_SAFETY_BOUNDARIES = {
  de: {
    title: 'Verbindliche Schutz- & Gesundheitsrichtlinien',
    source: 'Rooted Playbook & Curriculum (PDF S. 134–135)',
    items: [
      {
        heading: 'Keine Heil- oder Therapieversprechen',
        text: 'Rooted ist ein Instrument zur Selbstführung und Reflexion. Es ersetzt keine ärztliche oder psychotherapeutische Behandlung.',
      },
      {
        heading: 'Kein abrupter Substanzentzug',
        text: 'Bei möglicher Substanzabhängigkeit oder Entzugsrisiken kein eigenmächtiger Kaltentzug. Sanfte Reduktion mit Selbstmitgefühl; ärztliche Begleitung hinzuziehen. Verschriebene Medikamente niemals eigenmächtig absetzen.',
      },
      {
        heading: 'Niedrigschwellige nächste Schritte & Mini-Versionen',
        text: 'Der Reset unterstützt deine Würde, nicht deinen Perfektionismus. 2-Minuten-Praktiken und schamfreie Wiederkehr stehen über jedem Dogma.',
      },
      {
        heading: 'Speicher & Freiwilligkeit',
        text: 'Du meldest dich mit Google oder mit einem Link per E-Mail an. Danach werden Notizen, Check-ins und Reflexionen mit Supabase in der EU (Frankfurt) synchronisiert. „Schick mir Updates per Mail“ ist ein eigener Haken, standardmäßig nicht gesetzt, getrennt gespeichert und nie aus der Login-E-Mail abgeleitet. Der private Brief wird in der App nicht gespeichert. KI-Impuls und Coach gehen an OpenRouter oder OpenAI, Whisper an Groq oder OpenAI. Ohne Schlüssel bleibt der Impuls auf dem Gerät; die Spracheingabe kann die Web Speech API des Browsers nutzen. Das Teilen in der Brotherhood bleibt freiwillig; die App schickt nichts von selbst an Skool.',
      },
    ],
  },
  en: {
    title: 'Binding Health & Safety Boundaries',
    source: 'Rooted Playbook & Curriculum (PDF pp. 134–135)',
    items: [
      {
        heading: 'No Medical or Healing Claims',
        text: 'Rooted is a self-leadership tool. It does not replace clinical psychiatric or psychotherapeutic treatment.',
      },
      {
        heading: 'No Abrupt Substance Cessation',
        text: 'If dependency risks exist, never cease abruptly without medical supervision. Favor compassionate reduction and professional care. Never alter prescribed medications.',
      },
      {
        heading: 'Low-Barrier Doable Steps & Mini-Versions',
        text: 'The reset honors your dignity, not perfectionism. 2-minute practices and shame-free return override all dogma.',
      },
      {
        heading: 'Storage & voluntary sharing',
        text: 'You sign in with Google or with a link by email. After that, notes, check-ins, and reflections sync with Supabase in the EU (Frankfurt). “Send me updates by email” is its own checkbox, off by default, stored separately, and never taken from your login email. The private letter is not saved in the app. The impulse and the coach go to OpenRouter or OpenAI; Whisper goes to Groq or OpenAI. Without a key, the impulse stays on the device, and voice input can use the browser’s Web Speech API. Sharing in the Brotherhood stays voluntary; the app does not send anything to Skool on its own.',
      },
    ],
  },
};

export function getResetMilestone(
  dayNumber: number,
  language: Language = 'de'
): ResetMilestone | null {
  const table = language === 'en' ? RESET_MILESTONES_EN : RESET_MILESTONES_DE;
  return table[dayNumber] || null;
}

export function isResetMilestoneDay(dayNumber: number): boolean {
  return dayNumber === 1 || dayNumber === 5 || dayNumber === 10;
}
