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

export function visibleLatitudeLimit(width: number, height: number): number {
  return inverseMercatorY((Math.PI * height) / width);
}
