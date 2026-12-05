import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { YouTubeEmbed, extractYouTubeId, isYouTubeUrl } from './YouTubeEmbed';

const ID = 'AAAAAAAAAAA';

describe('extractYouTubeId', () => {
  it.each([
    `https://www.youtube.com/watch?v=${ID}`,
    `https://youtube.com/watch?v=${ID}&t=5s`,
    `https://m.youtube.com/watch?v=${ID}`,
    `https://youtu.be/${ID}`,
    `https://youtu.be/${ID}?si=abc`,
    `https://www.youtube.com/embed/${ID}`,
  ])('extracts the id from %s', (url) => {
    expect(extractYouTubeId(url)).toBe(ID);
  });

  it.each([
    'https://www.youtube.com/watch?v=short',
    `https://www.youtube.com/watch?v=${ID}x`,
    'https://www.youtube.com/watch?v=abc$defghij',
    'https://www.youtube.com/watch',
    'https://www.youtube.com/',
    `https://www.youtube.com/embed/${ID}/extra`,
    `http://www.youtube.com/watch?v=${ID}`,
    `https://example.com/watch?v=${ID}`,
    `https://youtube.com.evil.test/watch?v=${ID}`,
    'not a url',
    '',
    null,
    undefined,
  ])('rejects %s', (url) => {
    expect(extractYouTubeId(url)).toBeNull();
  });
});

describe('isYouTubeUrl', () => {
  it('allows only https YouTube hosts', () => {
    expect(isYouTubeUrl(`https://youtu.be/${ID}`)).toBe(true);
    expect(isYouTubeUrl('https://www.youtube.com/anything')).toBe(true);
    expect(isYouTubeUrl('https://example.com/video.mp4')).toBe(false);
    expect(isYouTubeUrl('https://notyoutube.com/x')).toBe(false);
    expect(isYouTubeUrl(`http://youtu.be/${ID}`)).toBe(false);
    expect(isYouTubeUrl(undefined)).toBe(false);
  });
});

describe('YouTubeEmbed', () => {
  it('renders a privacy-friendly iframe', () => {
    const html = renderToStaticMarkup(
      createElement(YouTubeEmbed, { url: `https://youtu.be/${ID}`, title: 'Demo' })
    );
    expect(html).toContain(`src="https://www.youtube-nocookie.com/embed/${ID}"`);
    expect(html).toContain('title="Demo"');
    expect(html).toContain('allow="encrypted-media; picture-in-picture"');
    expect(html.toLowerCase()).toContain('referrerpolicy="strict-origin-when-cross-origin"');
    expect(html).toContain('aspect-video');
  });

  it('renders nothing for invalid links so the card falls back', () => {
    const html = renderToStaticMarkup(
      createElement(YouTubeEmbed, { url: 'https://www.youtube.com/watch?v=bad', title: 'x' })
    );
    expect(html).toBe('');
  });
});
