import { describe, expect, it } from 'vitest';
import { normalizeLongitude, parseCoordinateParams } from '../src/core/coordinates';

describe('parseCoordinateParams', () => {
  it('reads a valid latitude and longitude', () => {
    expect(parseCoordinateParams('?lat=-1.2921&lng=36.8219')).toEqual({ lat: -1.2921, lng: 36.8219 });
    expect(parseCoordinateParams('lat=0&lng=0')).toEqual({ lat: 0, lng: 0 });
  });

  it('returns null when either value is missing or empty', () => {
    expect(parseCoordinateParams('')).toBeNull();
    expect(parseCoordinateParams('?lat=10')).toBeNull();
    expect(parseCoordinateParams('?lng=10')).toBeNull();
    expect(parseCoordinateParams('?lat=&lng=10')).toBeNull();
    expect(parseCoordinateParams('?lat=%20&lng=10')).toBeNull();
  });

  it('returns null for text that is not a plain number', () => {
    expect(parseCoordinateParams('?lat=12abc&lng=10')).toBeNull();
    expect(parseCoordinateParams('?lat=Infinity&lng=10')).toBeNull();
    expect(parseCoordinateParams('?lat=NaN&lng=10')).toBeNull();
    expect(parseCoordinateParams('?lat=1,5&lng=10')).toBeNull();
  });

  it('returns null for a latitude outside -90 to 90', () => {
    expect(parseCoordinateParams('?lat=90.0001&lng=0')).toBeNull();
    expect(parseCoordinateParams('?lat=-200&lng=0')).toBeNull();
    expect(parseCoordinateParams('?lat=90&lng=0')).toEqual({ lat: 90, lng: 0 });
    expect(parseCoordinateParams('?lat=-90&lng=0')).toEqual({ lat: -90, lng: 0 });
  });

  it('wraps a longitude into -180 to 180', () => {
    expect(parseCoordinateParams('?lat=0&lng=190')?.lng).toBeCloseTo(-170, 9);
    expect(parseCoordinateParams('?lat=0&lng=-190')?.lng).toBeCloseTo(170, 9);
    expect(parseCoordinateParams('?lat=0&lng=540')?.lng).toBe(180);
  });
});

describe('normalizeLongitude', () => {
  it('keeps 180 as 180 and maps -180 to 180', () => {
    expect(normalizeLongitude(180)).toBe(180);
    expect(normalizeLongitude(-180)).toBe(180);
    expect(normalizeLongitude(0)).toBe(0);
    expect(normalizeLongitude(359)).toBeCloseTo(-1, 9);
  });
});
