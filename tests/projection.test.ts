import { describe, expect, it } from 'vitest';
import {
  MERCATOR_MAX_LAT,
  clampMercatorLat,
  inverseMercatorY,
  mercatorY,
  visibleLatitudeLimit
} from '../src/core/projection';

const RAD = Math.PI / 180;

describe('Mercator projection', () => {
  it('puts the equator at zero and is odd in latitude', () => {
    expect(mercatorY(0)).toBe(0);
    for (const lat of [10, 33.3, 60, 80]) expect(mercatorY(-lat)).toBeCloseTo(-mercatorY(lat), 12);
  });

  it('matches ln(tan(45 degrees + latitude/2)) at known latitudes', () => {
    expect(mercatorY(45)).toBeCloseTo(Math.log(1 + Math.SQRT2), 12);
    expect(mercatorY(60)).toBeCloseTo(1.3169578969, 9);
  });

  it('is conformal: northward stretch equals eastward stretch, which is 1 / cos(latitude)', () => {
    for (const lat of [0, 20, 45, 60, 75]) {
      const h = 1e-4;
      const dy = (mercatorY(lat + h) - mercatorY(lat - h)) / (2 * h * RAD);
      expect(dy).toBeCloseTo(1 / Math.cos(lat * RAD), 6);
    }
  });

  it('increases strictly with latitude', () => {
    let previous = -Infinity;
    for (let lat = -85; lat <= 85; lat += 0.5) {
      const y = mercatorY(lat);
      expect(y).toBeGreaterThan(previous);
      previous = y;
    }
  });

  it('is inverted by inverseMercatorY', () => {
    for (let lat = -85; lat <= 85; lat += 2.5) expect(inverseMercatorY(mercatorY(lat))).toBeCloseTo(lat, 9);
  });

  it('stays finite at and beyond the poles by clamping to the web-Mercator limit', () => {
    expect(clampMercatorLat(90)).toBe(MERCATOR_MAX_LAT);
    expect(clampMercatorLat(-123)).toBe(-MERCATOR_MAX_LAT);
    expect(Number.isFinite(mercatorY(90))).toBe(true);
    expect(Number.isFinite(mercatorY(-90))).toBe(true);
    expect(mercatorY(90)).toBeCloseTo(Math.PI, 9);
  });

  it('shows 85.0511 degrees at a square aspect ratio and about 70 degrees at 1 : 0.5524', () => {
    expect(visibleLatitudeLimit(1000, 1000)).toBeCloseTo(MERCATOR_MAX_LAT, 6);
    expect(visibleLatitudeLimit(1000, 552.4)).toBeCloseTo(70, 1);
  });
});
