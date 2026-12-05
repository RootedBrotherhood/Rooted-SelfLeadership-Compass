import { describe, expect, it } from 'vitest';
import {
  advanceShadowFlow,
  createShadowFlowState,
  getSavedShadowFlowAnswers,
  getShadowSwipeDirection,
  retreatShadowFlow,
  ShadowFlowStep,
  updateShadowFlowAnswer,
} from './ShadowPatternSwipeFlow';

const steps: ShadowFlowStep[] = [
  { key: 'title', question: 'Name it' },
  { key: 'signs', question: 'Notice it', optional: true },
  { key: 'direction', question: 'Choose a direction', optional: true },
];

describe('shadow pattern swipe flow', () => {
  it('moves through questions and keeps saved answers when moving back', () => {
    const first = updateShadowFlowAnswer(createShadowFlowState({}), 'title', 'A pattern');
    const second = advanceShadowFlow(first, steps);
    const third = updateShadowFlowAnswer(second, 'signs', 'A sign');
    const fourth = advanceShadowFlow(third, steps);

    expect(second.index).toBe(1);
    expect(fourth.index).toBe(2);
    expect(retreatShadowFlow(fourth).index).toBe(1);
    expect(fourth.savedAnswers).toEqual({ title: 'A pattern', signs: 'A sign' });
  });

  it('requires the named field but allows optional questions to be skipped', () => {
    const empty = createShadowFlowState({});
    expect(advanceShadowFlow(empty, steps)).toBe(empty);

    const named = updateShadowFlowAnswer(createShadowFlowState({}), 'title', 'A pattern');
    const skipped = advanceShadowFlow(advanceShadowFlow(named, steps), steps, true);

    expect(skipped.index).toBe(2);
    expect(skipped.answers.signs).toBe('');
    expect(skipped.savedAnswers.signs).toBe('');
  });

  it('keeps previously saved answers separate from the current draft', () => {
    const started = updateShadowFlowAnswer(createShadowFlowState({}), 'title', 'Saved pattern');
    const saved = advanceShadowFlow(started, steps);
    const unsaved = updateShadowFlowAnswer(saved, 'signs', 'Not saved yet');

    expect(getSavedShadowFlowAnswers(unsaved)).toEqual({ title: 'Saved pattern' });
    expect(unsaved.answers.signs).toBe('Not saved yet');
  });

  it('keeps swipe navigation horizontal and above the threshold', () => {
    expect(getShadowSwipeDirection(-80, 10)).toBe('forward');
    expect(getShadowSwipeDirection(80, 10)).toBe('back');
    expect(getShadowSwipeDirection(-20, 70)).toBeNull();
    expect(getShadowSwipeDirection(-40, 0)).toBeNull();
  });
});
