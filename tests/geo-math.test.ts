import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import {
  calculateAntipode,
  calculateDistanceKm,
  generateGreatCirclePoints,
  vector3ToLatLng
} from '../src/core/geo-math';

const RAD = Math.PI / 180;

function initialBearing(from: { lat: number; lng: number }, to: { lat: number; lng: number }): number {
  const f1 = from.lat * RAD;
  const f2 = to.lat * RAD;
  const dl = (to.lng - from.lng) * RAD;
  const y = Math.sin(dl) * Math.cos(f2);
  const x = Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dl);
  return ((Math.atan2(y, x) / RAD) + 360) % 360;
}

function angleBetween(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return Math.min(d, 360 - d);
}

const STARTS = [
  { name: 'Nairobi', lat: -1.2921, lng: 36.8219 },
  { name: 'Tokyo', lat: 35.6762, lng: 139.6503 },
  { name: 'London', lat: 51.5074, lng: -0.1278 },
  { name: 'Sydney', lat: -33.8688, lng: 151.2093 },
  { name: 'Reykjavik', lat: 64.1466, lng: -21.9426 },
  { name: 'Null Island', lat: 0, lng: 0 }
];
const HEADINGS = [0, 45, 90, 135, 180, 225, 270, 315];

describe('great circle heading', () => {
  for (const start of STARTS) {
    for (const heading of HEADINGS) {
      it(`leaves ${start.name} on a bearing of ${heading} degrees`, () => {
        const points = generateGreatCirclePoints(start.lat, start.lng, heading, 360);
        const oneDegreeOn = vector3ToLatLng(points[1]);
        expect(angleBetween(initialBearing(start, oneDegreeOn), heading)).toBeLessThan(0.5);
      });
    }
  }
});

describe('great circle shape', () => {
  for (const start of STARTS) {
    for (const heading of HEADINGS) {
      it(`from ${start.name} at ${heading} degrees lies in one plane through the centre and returns to its start`, () => {
        const points = generateGreatCirclePoints(start.lat, start.lng, heading, 360);
        const normal = new THREE.Vector3().crossVectors(points[0], points[90]).normalize();
        for (const p of points) {
          expect(Math.abs(p.clone().normalize().dot(normal))).toBeLessThan(1e-9);
        }
        expect(points[0].distanceTo(points[360])).toBeLessThan(1e-9);
        expect(points[0].clone().add(points[180]).length()).toBeLessThan(1e-9);
      });
    }
  }

  for (const lat of [90, -90]) {
    for (const heading of HEADINGS) {
      it(`is defined at latitude ${lat} for heading ${heading}`, () => {
        const points = generateGreatCirclePoints(lat, 10, heading, 360);
        for (const p of points) {
          expect(Number.isFinite(p.x + p.y + p.z)).toBe(true);
          expect(p.length()).toBeCloseTo(1.016, 9);
        }
      });
    }
  }
});

describe('antipode', () => {
  const grid: Array<[number, number]> = [];
  for (const lat of [-90, -45.5, -1.29, 0, 12.3, 60, 90]) {
    for (const lng of [-180, -179.9, -90, -0.1, 0, 36.82, 90, 179.9, 180]) grid.push([lat, lng]);
  }

  it('is the point on the opposite side: latitude negated, longitude 180 degrees away', () => {
    for (const [lat, lng] of grid) {
      const a = calculateAntipode(lat, lng);
      expect(a.lat).toBeCloseTo(-lat, 12);
      expect(angleBetween(a.lng, lng)).toBeCloseTo(180, 9);
      expect(a.lng).toBeGreaterThanOrEqual(-180);
      expect(a.lng).toBeLessThanOrEqual(180);
    }
  });

  it('is its own inverse', () => {
    for (const [lat, lng] of grid) {
      const back = calculateAntipode(calculateAntipode(lat, lng).lat, calculateAntipode(lat, lng).lng);
      expect(back.lat).toBeCloseTo(lat, 12);
      expect(angleBetween(back.lng, lng)).toBeLessThan(1e-9);
    }
  });

  it('is half the circumference away', () => {
    const half = Math.PI * 6371;
    for (const [lat, lng] of grid) {
      const a = calculateAntipode(lat, lng);
      expect(calculateDistanceKm(lat, lng, a.lat, a.lng)).toBeCloseTo(half, 3);
    }
  });
});

describe('distance', () => {
  it('is zero from a point to itself and symmetric', () => {
    expect(calculateDistanceKm(-1.2921, 36.8219, -1.2921, 36.8219)).toBe(0);
    const ab = calculateDistanceKm(-1.2921, 36.8219, 51.5074, -0.1278);
    const ba = calculateDistanceKm(51.5074, -0.1278, -1.2921, 36.8219);
    expect(ab).toBeCloseTo(ba, 9);
  });

  it('matches published great-circle distances to within 1 percent', () => {
    const nairobiLondon = calculateDistanceKm(-1.2921, 36.8219, 51.5074, -0.1278);
    expect(Math.abs(nairobiLondon - 6820) / 6820).toBeLessThan(0.01);
    const newYorkLondon = calculateDistanceKm(40.7128, -74.006, 51.5074, -0.1278);
    expect(Math.abs(newYorkLondon - 5570) / 5570).toBeLessThan(0.01);
  });

  it('does not depend on how a longitude is written', () => {
    const a = calculateDistanceKm(10, 170, 10, -170);
    const b = calculateDistanceKm(10, 170, 10, 190);
    expect(a).toBeCloseTo(b, 9);
  });
});
