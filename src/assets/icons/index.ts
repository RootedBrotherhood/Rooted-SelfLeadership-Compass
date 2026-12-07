import learningStartHere from './learning/start-here.svg?raw';
import learningPhysiology from './learning/physiology.svg?raw';
import learningPsychology from './learning/psychology.svg?raw';
import learningPhilosophy from './learning/philosophy.svg?raw';
import learningBrotherhood from './learning/brotherhood.svg?raw';
import learningLesson from './learning/lesson.svg?raw';
import learningExercise from './learning/exercise.svg?raw';
import learningVideo from './learning/video.svg?raw';
import compassReflectionRoots from './compass/reflection-roots.svg?raw';
import compassTrunk from './compass/trunk.svg?raw';
import compassBranches from './compass/branches.svg?raw';
import compassCrown from './compass/crown.svg?raw';
import compassPatterns from './compass/patterns.svg?raw';
import compassFruits from './compass/fruits.svg?raw';
import valueTruth from './values/truth.svg?raw';
import valuePresence from './values/presence.svg?raw';
import valueCare from './values/care.svg?raw';
import valueFreedom from './values/freedom.svg?raw';
import valueAuthenticity from './values/authenticity.svg?raw';
import valueResponsibility from './values/responsibility.svg?raw';
import valueClarity from './values/clarity.svg?raw';
import valueCourage from './values/courage.svg?raw';
import valueIntegrity from './values/integrity.svg?raw';
import valueConnection from './values/connection.svg?raw';

export const learningIcons = {
  'start-here': learningStartHere,
  physiology: learningPhysiology,
  psychology: learningPsychology,
  philosophy: learningPhilosophy,
  brotherhood: learningBrotherhood,
  lesson: learningLesson,
  exercise: learningExercise,
  video: learningVideo,
} as const;

export const compassIcons = {
  'reflection-roots': compassReflectionRoots,
  trunk: compassTrunk,
  branches: compassBranches,
  crown: compassCrown,
  patterns: compassPatterns,
  fruits: compassFruits,
} as const;

export const valuesIcons = {
  truth: valueTruth,
  presence: valuePresence,
  care: valueCare,
  freedom: valueFreedom,
  authenticity: valueAuthenticity,
  responsibility: valueResponsibility,
  clarity: valueClarity,
  courage: valueCourage,
  integrity: valueIntegrity,
  connection: valueConnection,
} as const;

export const icons = { learning: learningIcons, compass: compassIcons, values: valuesIcons } as const;

export function valueIconSvg(name: string): string | undefined {
  const n = name.toLowerCase();
  if (n.includes('wahr') || n.includes('truth')) return valuesIcons.truth;
  if (n.includes('präs') || n.includes('präse') || n.includes('pras') || n.includes('presence')) return valuesIcons.presence;
  if (n.includes('fürsorg') || n.includes('fursor') || n.includes('care')) return valuesIcons.care;
  if (n.includes('frei') || n.includes('freedom')) return valuesIcons.freedom;
  if (n.includes('auth')) return valuesIcons.authenticity;
  if (n.includes('verant') || n.includes('respons')) return valuesIcons.responsibility;
  if (n.includes('klar') || n.includes('clarit')) return valuesIcons.clarity;
  if (/(^|[\s&])mut($|[\s&])/.test(n) || n.includes('cour')) return valuesIcons.courage;
  if (n.includes('integr')) return valuesIcons.integrity;
  if (n.includes('verbund') || n.includes('connect')) return valuesIcons.connection;
  return undefined;
}

export type LearningIconName = keyof typeof learningIcons;
export type CompassIconName = keyof typeof compassIcons;
