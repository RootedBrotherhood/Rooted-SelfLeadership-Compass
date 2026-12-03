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
      'An Tag 1 legen wir das Fundament mit dem gemeinsamen Minimum (2× 15 Min Meditation/Stille, Morning Pages, 3 Abendfragen, WhatsApp-Check-in & schlanke Stimulationsgrenze). Du musst nichts beweisen oder reparieren.',
    goalVisionDescription:
      'Verbinde deine 10-Tage-Reise mit einem konkreten Ziel aus deinem Kompass oder formuliere ein neues Leitbild für deine Identität.',
    defaultMicroStep: 'Schreibe einen einzigen ehrlichen Satz als Leitbild für deine 10 Tage auf und atme dreimal tief durch.',
    healthSafety: {
      title: 'Schutz-, Wochenend- & Gesundheitsgrenze',
      notice: 'Selbstführung statt Heilversprechen · Kein gefährlicher Kaltentzug',
      principles: [
        'Keine Heil- oder Therapieversprechen: Rooted dient der persönlichen Selbstführung und Klärung, niemals als Ersatz für medizinische oder psychotherapeutische Behandlung.',
        'Keine eigenmächtigen Medikamenten-Änderungen & kein gefährlicher Kaltentzug: Verschriebene Medikamente niemals eigenmächtig absetzen. Bei stofflichen Abhängigkeitsrisiken keinen gefährlichen Kaltentzug erzwingen, sondern ärztliche Begleitung nutzen.',
        'Täglicher Check-in in der WhatsApp-Gruppe (Tiefe und Video freiwillig, keine Skool-Pflicht) & sanfte Formen bei Stille und Morning Pages sind jederzeit erlaubt.',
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
      'Die Halbzeit vor dem ersten Wochenende ist ein ehrlicher Spiegel. Reife Führung bedeutet, Überforderung rechtzeitig zu erkennen und optionale Bausteine so anzupassen, dass sie tragen statt auszulaugen.',
    goalVisionDescription:
      'Überprüfe deine Richtung: Verstärke, was dir guttut, und vereinfache radikal, was sich nach Krampf anfühlt.',
    defaultMicroStep: 'Senke eine Praxis heute bewusst auf ihre sanfte Form herunter und blicke entspannt auf das Wochenende.',
    healthSafety: {
      title: 'Wochenend- & Schutzregeln',
      notice: 'Bewusste Lockerung am Samstag · Männerkreis am Sonntag',
      principles: [
        'Wochenend-Regel: Am Samstag darf eine persönliche oder gemeinsame Verzichtssache bewusst gelockert und in der Gruppe geteilt werden. Am Sonntag gelten die Regeln wieder, Rituale sind freiwillig, abends ist Männerkreis.',
        'Schutzgrenze Schattenarbeit: Keine unbegleiteten Traumainventare auf eigene Faust. Nutze bei Bedarf den sicheren Ausweichpfad (ruhiger Naturspaziergang, Grenzen spüren).',
        'Sanfte Form statt Dogma: Morning Pages dürfen frei und kurz sein; optionale Bausteine im persönlichen Plan sind niemals Pflicht.',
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
      'Du hast 10 aktive Tage Raum für Klarheit gehalten. Jetzt verankern wir deine Haltung als gelebte Identität. Ein einziger fester Anker für die nächsten 30 Tage trägt deine Vision tragfähig in den Alltag.',
    goalVisionDescription:
      'Verankere deine neue Identität und bestimme deinen EINEN machbaren Anker (Routine oder Ziel) für die kommenden 30 Tage.',
    defaultMicroStep: 'Schreibe deinen privaten Brief an dein zukünftiges Ich und wähle dein freiwilliges Snippet für den Kreis.',
    healthSafety: {
      title: 'Schutz- & Integrationsgrenze',
      notice: 'Nachhaltige Re-Integration · Freiwilligkeit im Kreis',
      principles: [
        'Sanftes Weitergehen statt Extremismus: Keine radikalen Folgekataloge, die neue Überforderung erzeugen. Ein einziger stabiler Anker genügt.',
        'Der Brief an dich bleibt dein Geheimnis und wird in der App nicht gespeichert. Im Kreis oder in der WhatsApp-Gruppe teilst du nur, was du freiwillig teilen möchtest.',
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
      'On Day 1 we lay the foundation with the shared minimum (2× 15 min meditation/stillness, Morning Pages, 3 evening questions, WhatsApp check-in & lean stimulus boundary). You do not need to fix or prove anything.',
    goalVisionDescription:
      'Connect your 10-day reset with a concrete goal from your compass or define a new identity guiding star.',
    defaultMicroStep: 'Write down a single honest sentence as your reset vision and take three deep breaths.',
    healthSafety: {
      title: 'Health, Weekend & Safety Boundaries',
      notice: 'Self-leadership instead of healing claims · No dangerous cold-turkey withdrawal',
      principles: [
        'No healing or therapy claims: Rooted is a tool for personal self-leadership and reflection, not a substitute for clinical or psychotherapeutic care.',
        'No independent medication changes & no dangerous cold-turkey withdrawal: Never alter prescribed medication on your own. If dealing with substance dependency risks, do not attempt dangerous cold-turkey withdrawal without medical support.',
        'Daily check-in in the WhatsApp group (depth and video voluntary, no Skool obligation) & gentle forms for stillness and Morning Pages are always welcome.',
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
      'The halfway point before the first weekend is an honest mirror. Grounded leadership means spotting overwhelm early and adapting optional modules so they support rather than deplete you.',
    goalVisionDescription:
      'Recalibrate your compass: double down on what gives you energy, and simplify what feels forced.',
    defaultMicroStep: 'Deliberately drop one routine today to its gentle form and step calmly into the weekend.',
    healthSafety: {
      title: 'Weekend & Safety Rules',
      notice: 'Conscious loosening on Saturday · Men’s Circle on Sunday',
      principles: [
        'Weekend rule: On Saturday, one personal or shared abstinence item may be consciously loosened and shared in the group. On Sunday, rules apply again, rituals are voluntary, and the Men’s Circle meets in the evening.',
        'Safety boundary on shadow inquiry: No solo trauma diving. Use the safe alternative (nature walk, grounding boundaries) whenever needed.',
        'Gentle form over dogma: Morning Pages may be free and brief; optional modules in your personal plan are never mandatory.',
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
      'You held space for 10 active days. Now we anchor your stance as lived identity. A single realistic anchor for the next 30 days carries your vision seamlessly into daily life.',
    goalVisionDescription:
      'Anchor your new identity and choose the ONE realistic anchor habit or goal for the next 30 days.',
    defaultMicroStep: 'Complete your private letter to your future self and select your voluntary snippet for the circle.',
    healthSafety: {
      title: 'Safety & Integration Boundaries',
      notice: 'Sustainable re-integration · Voluntary sharing in the circle',
      principles: [
        'Gentle progression over extremes: Avoid overwhelming new challenge lists. One solid anchor is enough.',
        'The letter to yourself stays yours and is not saved in the app. In the circle or WhatsApp group, you share only what you freely choose.',
        'Shame-free return as a way of life: You will stumble in the future. Your real mastery is knowing you can return in 2 minutes.',
      ],
    },
  },
};

export const RESET_MILESTONES_LV: Record<number, ResetMilestone> = {
  1: {
    dayNumber: 1,
    type: 'day1_intention',
    title: 'Nodoms un pirmā vīzija',
    badge: '1. atskaites punkts · 1. diena',
    leitbildPrompt: 'Kāds ir tavs galvenais nodoms un vīzija šīm 10 dienām? Kurš mērķis tevi uzrunā?',
    explanation:
      '1. dienā mēs ieliekam pamatu ar kopīgo minimumu (2× 15 min meditācija/klusums, Morning Pages, 3 vakara jautājumi, WhatsApp čekins un stimulu robeža). Tev nekas nav jāpierāda.',
    goalVisionDescription:
      'Savieno savu 10 dienu ceļu ar konkrētu mērķi no sava kompasa vai definē jaunu identitātes virzienu.',
    defaultMicroStep: 'Uzraksti vienu godīgu teikumu kā savu 10 dienu vīziju un trīs reizes dziļi ieelpo.',
    healthSafety: {
      title: 'Veselības, nedēļas nogales un drošības robežas',
      notice: 'Pašvadība bez dziedināšanas solījumiem · Nekādas bīstamas straujas atmešanas',
      principles: [
        'Nekādu dziedināšanas vai terapijas solījumu: Rooted ir pašvadības un refleksijas rīks, kas neaizstāj medicīnisko vai psihoterapeitisko palīdzību.',
        'Nemainīt izrakstītās zāles un neveikt bīstamu strauju atmešanu: izrakstītās zāles nekad neatcel pats. Atkarības risku gadījumā neveic strauju atmešanu bez ārsta atbalsta.',
        'Ikdienas čekins WhatsApp grupā (dziļums un video brīvprātīgi, bez Skool pienākuma) un saudzīgas formas klusumam un Morning Pages ir vienmēr atļautas.',
      ],
    },
  },
  5: {
    dayNumber: 5,
    type: 'day5_halfway',
    title: 'Pusceļa spogulis: Kas strādā, kas drīkst būt vienkāršāk?',
    badge: '2. atskaites punkts · 5. diena (Pusceļš)',
    leitbildPrompt: 'Kas pirmajās 5 dienās deva jūtamo skaidrību — un kur latiņu var draudzīgi pazemināt?',
    explanation:
      'Pusceļš pirms pirmās nedēļas nogales ir godīgs spogulis. Nobriedusi pašvadība nozīmē laikus pamanīt pārslodzi un pielāgot brīvprātīgos elementus tā, lai tie atbalstītu.',
    goalVisionDescription:
      'Pārskati savu virzienu: stiprini to, kas dod spēku, un vienkāršo to, kas rada saspringumu.',
    defaultMicroStep: 'Apzināti samazini vienu praksi uz tās saudzīgo formu un mierīgi ieej nedēļas nogalē.',
    healthSafety: {
      title: 'Nedēļas nogales un drošības noteikumi',
      notice: 'Apzināta atslodze sestdien · Vīru aplis svētdien',
      principles: [
        'Nedēļas nogales noteikums: Sestdien drīkst apzināti atslābināt vienu personīgo vai kopīgo atturības lietu un padalīties grupā. Svētdien noteikumi atkal ir spēkā, rituāli ir brīvprātīgi, vakarā notiek vīru aplis.',
        'Ēnu darba robeža: nekādas patstāvīgas traumu revīzijas vienatnē. Nepieciešamības gadījumā izmanto drošo alternatīvu (mierīga pastaiga dabā).',
        'Saudzīga forma bez dogmām: Morning Pages drīkst būt brīvas un īsas; personīgā plāna elementi nekad nav obligāti.',
      ],
    },
  },
  10: {
    dayNumber: 10,
    type: 'day10_completion',
    title: 'Reseta noslēgums un vīzija tālākajam ceļam',
    badge: '3. atskaites punkts · 10. diena (Noslēgums)',
    leitbildPrompt: 'Par ko es esmu kļuvis šajās 10 dienās? Kādu identitāti un vienu stabilu enkuru es ņemu līdzi?',
    explanation:
      'Tu esi noturējis telpu skaidrībai 10 aktīvas dienas. Viens reāls enkurs nākamajām 30 dienām pārnesīs tavu vīziju ikdienas dzīvē.',
    goalVisionDescription:
      'Noenkuro savu jauno identitāti un izvēlies VIENU reālu ieradumu vai mērķi nākamajām 30 dienām.',
    defaultMicroStep: 'Uzraksti savu privāto vēstuli nākotnes sev un izvēlies brīvprātīgu teikumu aplim.',
    healthSafety: {
      title: 'Drošības un integrācijas robežas',
      notice: 'Ilgtspējīga integrācija · Brīvprātīga dalīšanās aplī',
      principles: [
        'Mierīga turpināšana bez galējībām: izvairies no pārslogojošiem jauniem sarakstiem. Pietiek ar vienu stabilu enkuru.',
        'Vēstule sev paliek pie tevis un netiek saglabāta lietotnē. Aplī vai WhatsApp grupā tu dalies tikai ar vienu brīvprātīgu teikumu.',
        'Atgriešanās bez vainas sajūtas: tavs lielākais ieguvums ir spēja jebkurā brīdī 2 minūtēs mierīgi atgriezties pie sava centra.',
      ],
    },
  },
};

export const RESET_HEALTH_SAFETY_BOUNDARIES = {
  de: {
    title: 'Verbindliche Schutz-, Wochenend- & Gesundheitsrichtlinien',
    source: 'Rooted Dezember-Mischung & Schutzgrenzen',
    items: [
      {
        heading: 'Keine Heil- oder Therapieversprechen',
        text: 'Rooted ist ein Instrument zur Selbstführung und Reflexion. Es gibt keine Heilversprechen und ersetzt keine ärztliche oder psychotherapeutische Behandlung.',
      },
      {
        heading: 'Keine eigenmächtigen Medikamenten-Änderungen & kein gefährlicher Kaltentzug',
        text: 'Verschriebene Medikamente niemals eigenmächtig ändern oder absetzen. Bei möglicher Substanzabhängigkeit keinen gefährlichen Kaltentzug erzwingen, sondern sanfte Reduktion und ärztliche Begleitung wählen.',
      },
      {
        heading: 'Wochenend-Regel (Samstag Lockerung · Sonntag Männerkreis)',
        text: 'Am Samstag darf eine persönliche oder gemeinsame Verzichtssache bewusst gelockert und in der Gruppe geteilt werden. Am Sonntag gelten die Regeln wieder, Rituale sind freiwillig, und abends findet der Männerkreis statt.',
      },
      {
        heading: 'WhatsApp-Check-in, Speicher & Freiwilligkeit',
        text: 'Der tägliche Check-in erfolgt in der WhatsApp-Gruppe (Text, Sprache, Video oder Call; Tiefe und Video sind freiwillig, keine Skool-Pflicht). Ohne Anmeldung bleiben App-Daten auf diesem Gerät; mit Konto werden sie in der EU (Frankfurt) synchronisiert. Der private Brief wird nicht in der App gespeichert.',
      },
    ],
  },
  en: {
    title: 'Binding Health, Weekend & Safety Boundaries',
    source: 'Rooted December Mix & Safety Boundaries',
    items: [
      {
        heading: 'No Medical or Healing Claims',
        text: 'Rooted is a self-leadership tool with no healing promises. It does not replace clinical medical or psychotherapeutic treatment.',
      },
      {
        heading: 'No Medication Changes & No Dangerous Cold-Turkey Withdrawal',
        text: 'Never alter or stop prescribed medications independently. If dependency risks exist, never attempt dangerous cold-turkey withdrawal without medical supervision.',
      },
      {
        heading: 'Weekend Rule (Saturday Loosening · Sunday Men’s Circle)',
        text: 'On Saturday, one personal or shared abstinence rule may be consciously loosened and shared in the group. On Sunday, rules apply again, rituals are voluntary, and the Men’s Circle meets in the evening.',
      },
      {
        heading: 'WhatsApp Check-in, Storage & Voluntary Sharing',
        text: 'Daily check-ins happen in the WhatsApp group (text, voice, video, or call; depth and video are voluntary, no Skool obligation). Without an account, app data stays on this device; with an account, it syncs in the EU (Frankfurt). The private letter is never saved in the app.',
      },
    ],
  },
  lv: {
    title: 'Saistošās veselības, nedēļas nogales un drošības vadlīnijas',
    source: 'Rooted decembra modelis un drošības robežas',
    items: [
      {
        heading: 'Nekādu dziedināšanas vai terapijas solījumu',
        text: 'Rooted ir pašvadības un refleksijas rīks bez dziedināšanas solījumiem. Tas neaizstāj medicīnisko vai psihoterapeitisko palīdzību.',
      },
      {
        heading: 'Nemainīt medikamentus un neveikt bīstamu strauju atmešanu',
        text: 'Izrakstītās zāles nekad nemaini un neatcel pats. Atkarības risku gadījumā neveic bīstamu strauju atmešanu bez ārsta uzraudzības.',
      },
      {
        heading: 'Nedēļas nogales noteikums (Sestdien atslodze · Svētdien vīru aplis)',
        text: 'Sestdien drīkst apzināti atslābināt vienu personīgo vai kopīgo atturības lietu un padalīties grupā. Svētdien noteikumi atkal ir spēkā, rituāli ir brīvprātīgi, un vakarā notiek vīru aplis.',
      },
      {
        heading: 'WhatsApp čekins, datu glabāšana un brīvprātība',
        text: 'Ikdienas čekins notiek WhatsApp grupā (teksts, balss, video vai zvans; dziļums un video ir brīvprātīgi, bez Skool pienākuma). Bez konta dati paliek šajā ierīcē; ar kontu tie tiek sinhronizēti ES (Frankfurte). Privātā vēstule lietotnē netiek saglabāta.',
      },
    ],
  },
};

export function getResetMilestone(
  dayNumber: number,
  language: Language = 'de'
): ResetMilestone | null {
  const table =
    language === 'en'
      ? RESET_MILESTONES_EN
      : language === 'lv'
      ? RESET_MILESTONES_LV
      : RESET_MILESTONES_DE;
  return table[dayNumber] || null;
}

export function isResetMilestoneDay(dayNumber: number): boolean {
  return dayNumber === 1 || dayNumber === 5 || dayNumber === 10;
}

