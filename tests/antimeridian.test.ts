import { describe, expect, it } from 'vitest';
import { unwrapRing } from '../src/core/antimeridian';

describe('unwrapRing', () => {
  it('leaves a ring that does not cross the antimeridian unchanged', () => {
    const ring = [[10, 0], [20, 0], [20, 10], [10, 0]];
    expect(unwrapRing(ring)).toEqual(ring);
  });

  it('makes longitudes continuous across the antimeridian going east', () => {
    const out = unwrapRing([[170, 65], [179, 66], [-179, 67], [-170, 66], [170, 65]]);
    expect(out.map((p) => p[0])).toEqual([170, 179, 181, 190, 170]);
  });

  it('makes longitudes continuous across the antimeridian going west', () => {
    const out = unwrapRing([[-170, 65], [-179, 66], [179, 67], [170, 66]]);
    expect(out.map((p) => p[0])).toEqual([-170, -179, -181, -190]);
  });

  it('never steps by more than 180 degrees between neighbours', () => {
    const ring = [[170, 0], [-175, 5], [-160, 8], [175, 3], [-179, 1], [160, 0]];
    const out = unwrapRing(ring);
    for (let i = 1; i < out.length; i++) {
      expect(Math.abs(out[i][0] - out[i - 1][0])).toBeLessThanOrEqual(180);
    }
  });

  it('keeps latitudes and does not modify its input', () => {
    const ring = [[179, 10], [-179, 20]];
    const copy = JSON.parse(JSON.stringify(ring));
    const out = unwrapRing(ring);
    expect(out.map((p) => p[1])).toEqual([10, 20]);
    expect(ring).toEqual(copy);
  });

  it('handles empty input', () => {
    expect(unwrapRing([])).toEqual([]);
  });
});
