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

export const icons = { learning: learningIcons, compass: compassIcons } as const;

export type LearningIconName = keyof typeof learningIcons;
export type CompassIconName = keyof typeof compassIcons;
