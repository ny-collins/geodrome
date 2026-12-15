import { LatLng } from '../types/geo';

/* ========================================================================== */
/*                          COORDINATE PARSING                                */
/* ========================================================================== */

export function normalizeLongitude(lng: number): number {
  if (lng > -180 && lng <= 180) return lng;
  const wrapped = ((((lng + 180) % 360) + 360) % 360) - 180;
  return wrapped === -180 ? 180 : wrapped;
}

function parsePlainNumber(raw: string | null): number | null {
  if (raw === null || raw.trim() === '') return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

export function parseCoordinateParams(search: string): LatLng | null {
  const params = new URLSearchParams(search);
  const lat = parsePlainNumber(params.get('lat'));
  const lng = parsePlainNumber(params.get('lng'));
  if (lat === null || lng === null) return null;
  if (lat < -90 || lat > 90) return null;
  return { lat, lng: normalizeLongitude(lng) };
}
