import { describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PodcastArtwork } from '@/components/podcast-artwork';
import { resolveArtworkUrl } from './podcast-artwork';

describe('resolveArtworkUrl', () => {
  it('keeps valid absolute HTTPS URLs', () => {
    expect(resolveArtworkUrl('https://assets.pippa.io/shows/test/show-cover.jpg'))
      .toBe('https://assets.pippa.io/shows/test/show-cover.jpg');
  });

  it('resolves relative server artwork URLs against the API host', () => {
    expect(resolveArtworkUrl('/api/v1/catalog/episodes/test/cover')).toContain('/api/v1/catalog/episodes/test/cover');
  });

  it.each(['', '   ', 'javascript:alert(1)', 'data:image/png;base64,abc', 'https://'])(
    'rejects invalid or unsafe artwork URL: %s',
    (url) => {
      expect(resolveArtworkUrl(url)).toBeNull();
    }
  );

  it('renders a stable placeholder for an invalid artwork URL', () => {
    const html = renderToStaticMarkup(React.createElement(PodcastArtwork, {
      src: 'javascript:alert(1)',
      source: 'podcast'
    }));
    expect(html).toContain('podcast-artwork-fallback');
    expect(html).not.toContain('<img');
  });
});
