import { useTexts } from './texts';
import { useState } from 'react';
import { ArrowRight, Check, ChevronLeft, Compass, Flame, Mountain, Waves, Wind } from 'lucide-react';
import { Avatar, Guide } from './Avatar';
import { Campfire } from './Community';
import { Sheet } from './ui';
import { useView } from './useCompass';

const elements = [
  { Icon: Waves, land: 0 },
  { Icon: Wind, land: 3 },
  { Icon: Mountain, land: 1 },
  { Icon: Flame, fire: true },
];

export function GuideStory() {
  const { copy, words } = useTexts();
  const { companions, extras, page, back, canGoBack } = useView();
  const [scene, setScene] = useState(0);
  const last = companions.length + 1;
  const index = scene - 1;
  const guide = companions[index];
  const title = scene === 0 ? copy.fifthSeat : scene === last ? copy.yourSeat
    : index === 0 ? copy.lover : copy.article + ' ' + guide.title;
  const body = scene === 0 ? copy.welcome : scene === last ? copy.answerAtFire : guide.scene;
  const place = elements[index];
  const Element = place?.Icon ?? Compass;
  const sense = guide ? guide.element + ' · ' + guide.verb : scene === last ? words.presence : words.guideTitle;
  const finish = page === 3 && !canGoBack ? copy.returnJourney : copy.finishStory;

  return <Sheet title={title}>
    <div className="encounter prologue">
      <div key={scene} className={guide ? 'companion' : 'storyClearing'} data-land={place?.land} aria-hidden="true">
        {guide ? <>
          <Guide index={index} stage={guide.stage}/>
          {place.fire && <Campfire/>}
        </> : <>
          {companions.map((g, i) => <Guide key={g.icon} index={i} sit/>)}
          {scene === last && <Avatar figure={extras.figure} seat/>}
          <Campfire/>
        </>}
      </div>
      <div className="storyVoice">
        <div aria-live="polite" aria-atomic="true">
          <span className="sr-only">{copy.sceneNumber(scene + 1, last + 1)} · {title}</span>
          <div className="over"><Element aria-hidden="true" size={18}/>{sense}</div>
          <p key={scene}>{body}</p>
        </div>
        <div className="storySteps" aria-hidden="true">
          {Array.from({ length: last + 1 }, (_, step) => <i key={step} data-current={step === scene}/>)}
        </div>
        <div className="tools">
          {scene > 0 && <button className="circle" aria-label={copy.sceneBack} onClick={() => setScene(scene - 1)}>
            <ChevronLeft size={20}/>
          </button>}
          <button className="primary" onClick={() => scene === last ? back() : setScene(scene + 1)}>
            {scene === last ? finish : scene === 0 ? copy.sitDown : copy.continueStory}
            {scene === last ? <Check size={18}/> : <ArrowRight size={18}/>}
          </button>
        </div>
      </div>
    </div>
  </Sheet>;
}
