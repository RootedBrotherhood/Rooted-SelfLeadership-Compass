// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ResetCoursePage } from './ResetCoursePage';
import type { ResetVideoLoad } from '../utils/resetVideos';

const ready: ResetVideoLoad = {
  status: 'ready',
  videos: [{ day: 1, title: 'Example day', url: 'https://youtu.be/AAAAAAAAAAA' }],
};

describe('reset day lesson completion', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('marks the day’s lesson complete from Lektion abschließen', () => {
    const onCompleteLesson = vi.fn();
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    act(() => {
      root.render(
        <ResetCoursePage language="de" requestedDay={1} videoLoad={ready} onCompleteLesson={onCompleteLesson} />
      );
    });

    const openLesson = Array.from(document.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Lektion öffnen')
    );
    act(() => openLesson?.click());

    const finish = Array.from(document.querySelectorAll('button')).find((button) =>
      button.textContent?.includes('Lektion abschließen')
    );
    act(() => finish?.click());

    expect(onCompleteLesson).toHaveBeenCalledWith('reset-video-day-1', 1);
    act(() => root.unmount());
    container.remove();
  });
});