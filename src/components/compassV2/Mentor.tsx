import { X } from 'lucide-react';
import { Guide } from './Avatar';
import { useView } from './useCompass';

const tips = {
  journal: ['Deine Worte vom Spiegel findest du hier wieder. Ein einziges Wort reicht für heute.', 'Your words from the mirror live here. A single word is enough today.'],
  presence: ['Stell eine Minute ein. Lass die Musik aus, wenn du lieber hörst, was um dich herum ist.', 'Set one minute. Leave the music off if you want to hear the room around you.'],
  tree: ['Wähle eine Knospe am Baum. Sie zeigt dir, welche Fähigkeit du im Alltag üben kannst.', 'Choose a bud on the tree. It shows you a skill you can practise in daily life.'],
  routines: ['Wähle eine Routine, die dir guttut. Gib ihr eine kleine Version für volle Tage.', 'Choose a routine that feels good. Give it a smaller version for busy days.'],
  today: ['Tippe auf deine Routine. Wenn die Kraft heute knapp ist, zählt auch die Mini-Version.', 'Tap your routine. When energy is low, the small version counts too.'],
  figure: ['Wähle eine Farbe, die sich nach dir anfühlt. So sitzt du später mit uns am Feuer.', 'Choose a colour that feels like you. This is how you’ll sit with us by the fire.'],
  insights: ['Schau auf die Tage, an denen die kleine Version gelang. Was hat dir den Anfang leicht gemacht?', 'Look for days when the small version worked. What made starting easier?'],
  values: ['Welcher Wert steckt hinter der Grenze, die du setzen möchtest? Gib ihm hier einen Namen.', 'What value lies behind the boundary you want to set? Give it a name here.'],
};

export function Mentor({ area }: { area: keyof typeof tips }) {
  const { extras, update, texts, guideIndex, journeyDay, companions, navigate, page, panel } = useView();
  if (journeyDay > 28 || extras.introduced?.includes(area)) return null;
  const guide = companions[guideIndex];
  const dismiss = () => update({ introduced: [...(extras.introduced || []), area] });
  return <aside className="mentor">
    <Guide index={guideIndex} stage={guide.stage} small/>
    <div><small>{guide.title} · {texts.copy.dayNumber(journeyDay)}</small>
      {tips[area][texts.lang === 'de' ? 0 : 1]}
      {!panel && page !== 3 && <button onClick={() => { dismiss(); navigate(3); }}>{texts.copy.yourJourney} →</button>}
    </div>
    <button aria-label={texts.lang === 'de' ? 'Hinweis ausblenden' : 'Dismiss hint'} onClick={dismiss}><X size={16}/></button>
  </aside>;
}
