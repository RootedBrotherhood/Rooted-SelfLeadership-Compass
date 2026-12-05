import { describe, expect, it } from 'vitest';
import {
  advanceShadowFlow,
  createShadowFlowState,
  getShadowSwipeDirection,
  retreatShadowFlow,
  ShadowFlowStep,
} from './ShadowPatternSwipeFlow';

const steps: ShadowFlowStep[] = [
  { key: 'title', question: 'Name it' },
  { key: 'signs', question: 'Notice it', optional: true },
  { key: 'direction', question: 'Choose a direction', optional: true },
];

describe('shadow pattern swipe flow', () => {
  it('moves through questions and keeps saved answers when moving back', () => {
    const first = createShadowFlowState({ title: 'A pattern' });
    const second = advanceShadowFlow(first, steps);
    const third = advanceShadowFlow(
      { ...second, answers: { ...second.answers, signs: 'A sign' } },
      steps
    );

    expect(second.index).toBe(1);
    expect(third.index).toBe(2);
    expect(retreatShadowFlow(third)).toEqual({ ...third, index: 1 });
    expect(third.answers).toEqual({ title: 'A pattern', signs: 'A sign' });
  });

  it('requires the named field but allows optional questions to be skipped', () => {
    const empty = createShadowFlowState({});
    expect(advanceShadowFlow(empty, steps)).toBe(empty);

    const named = createShadowFlowState({ title: 'A pattern' });
    const skipped = advanceShadowFlow(advanceShadowFlow(named, steps), steps, true);

    expect(skipped.index).toBe(2);
    expect(skipped.answers.signs).toBe('');
  });

  it('keeps swipe navigation horizontal and above the threshold', () => {
    expect(getShadowSwipeDirection(-80, 10)).toBe('forward');
    expect(getShadowSwipeDirection(80, 10)).toBe('back');
    expect(getShadowSwipeDirection(-20, 70)).toBeNull();
    expect(getShadowSwipeDirection(-40, 0)).toBeNull();
  });
});
