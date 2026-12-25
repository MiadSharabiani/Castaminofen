import { describe, expect, it } from 'vitest';
import { classifyPersian, normalizePersianText } from './classification';

describe('Persian classification', () => {
  it('normalizes Persian and Arabic character variants', () => {
    expect(normalizePersianText('كی‌بوُرد ي')).toBe('کیبورد ی');
  });

  it('classifies Persian descriptions even when the title is English', () => {
    const result = classifyPersian({
      title: 'Daily science',
      description: 'پادکست فارسی درباره علم و تکنولوژی',
      episodeSamples: [{ title: 'موضوع امروز' }]
    });
    expect(result.score).toBeGreaterThanOrEqual(30);
    expect(result.classification).toBe('UNCERTAIN');
  });

  it('does not classify a single incidental Persian word as definite', () => {
    const result = classifyPersian({ title: 'A پادکست', description: 'English only' });
    expect(result.score).toBeLessThan(85);
  });

  it('uses configurable thresholds', () => {
    const result = classifyPersian({
      language: 'fa',
      title: 'English title',
      description: 'English description'
    }, { definiteThreshold: 30, likelyThreshold: 20, uncertainThreshold: 10 });
    expect(result.classification).toBe('DEFINITE_PERSIAN');
  });
});
