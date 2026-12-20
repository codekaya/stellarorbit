import { describe, expect, it } from 'vitest';
import { sourceLabel } from './proof';
import { lessons } from './content/lessons';

describe('proof card source labels', () => {
  it('uses full, readable titles, never a cut slug', () => {
    expect(sourceLabel('https://developers.stellar.org/docs/learn/fundamentals/transactions/list-of-operations'))
      .toBe('Stellar docs: List of operations');
    expect(sourceLabel('https://developers.stellar.org/docs/build/smart-contracts/overview')).toBe('Stellar docs: Smart contracts');
    for (const lesson of Object.values(lessons)) {
      for (const url of lesson!.sources) {
        const label = sourceLabel(url);
        expect(label).not.toMatch(/\b(of|on|the|and|to)$/);
        expect(label.length).toBeGreaterThan(8);
      }
    }
  });
});
