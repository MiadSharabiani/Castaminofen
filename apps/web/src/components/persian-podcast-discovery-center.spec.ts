import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PersianPodcastDiscoveryCenter } from './persian-podcast-discovery-center';

describe('PersianPodcastDiscoveryCenter', () => {
  it('renders the Persian RTL discovery center shell', () => {
    const html = renderToStaticMarkup(React.createElement(PersianPodcastDiscoveryCenter, { locale: 'fa' }));
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('مرکز کشف پادکست‌های فارسی');
    expect(html).toContain('منابع');
    expect(html).toContain('صف بررسی');
  });

  it('uses the existing responsive dark-mode admin tokens', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/app/globals.css'), 'utf8');
    expect(css).toContain('.discovery-trend-chart');
    expect(css).toContain('var(--surface-muted)');
    expect(css).toContain('@media(max-width:650px)');
  });
});
