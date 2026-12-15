import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  MAP_LAT_NORTH,
  MAP_LAT_SOUTH,
  MERCATOR_MAX_LAT,
  clampMercatorLat,
  inverseMercatorY,
  latitudeToCanvasY,
  mapAspectRatio,
  mercatorY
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

});

describe('2D map band', () => {
  const width = 1000;

  it('puts the northern limit at the top edge and the southern limit at the bottom edge', () => {
    expect(latitudeToCanvasY(MAP_LAT_NORTH, width)).toBeCloseTo(0, 9);
    expect(latitudeToCanvasY(MAP_LAT_SOUTH, width)).toBeCloseTo(width * mapAspectRatio(), 9);
  });

  it('places the equator at the Mercator distance of the northern limit below the top', () => {
    expect(latitudeToCanvasY(0, width)).toBeCloseTo((mercatorY(MAP_LAT_NORTH) * width) / (2 * Math.PI), 9);
  });

  it('decreases strictly as latitude increases', () => {
    let previous = Infinity;
    for (let lat = MAP_LAT_SOUTH; lat <= MAP_LAT_NORTH; lat += 1) {
      const y = latitudeToCanvasY(lat, width);
      expect(y).toBeLessThan(previous);
      previous = y;
    }
  });

  it('scales linearly with the canvas width', () => {
    expect(latitudeToCanvasY(30, 2000)).toBeCloseTo(2 * latitudeToCanvasY(30, 1000), 9);
  });

  it('keeps the aspect ratio written in the stylesheet equal to the one the projection implies', () => {
    const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8');
    const match = css.match(/#merc-wrap\s*\{[^}]*aspect-ratio:\s*1\s*\/\s*([0-9.]+)/);
    expect(match).not.toBeNull();
    expect(Number(match![1])).toBeCloseTo(mapAspectRatio(), 3);
  });
});
