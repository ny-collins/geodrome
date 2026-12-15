/* ========================================================================== */
/*                            MERCATOR PROJECTION                             */
/* ========================================================================== */

const RAD = Math.PI / 180;

export const MERCATOR_MAX_LAT = 85.0511287798066;

export function clampMercatorLat(lat: number): number {
  return Math.max(-MERCATOR_MAX_LAT, Math.min(MERCATOR_MAX_LAT, lat));
}

export function mercatorY(lat: number): number {
  const phi = clampMercatorLat(lat) * RAD;
  return Math.asinh(Math.tan(phi));
}

export function inverseMercatorY(y: number): number {
  return (2 * Math.atan(Math.exp(y)) - Math.PI / 2) / RAD;
}

export const MAP_LAT_NORTH = 80;
export const MAP_LAT_SOUTH = -58;

export function mapAspectRatio(): number {
  return (mercatorY(MAP_LAT_NORTH) - mercatorY(MAP_LAT_SOUTH)) / (2 * Math.PI);
}

export function latitudeToCanvasY(lat: number, width: number): number {
  return ((mercatorY(MAP_LAT_NORTH) - mercatorY(lat)) * width) / (2 * Math.PI);
}
