/**
 * Calculates the initial bearing (forward azimuth) from point A (lat1, lng1) to point B (lat2, lng2) in degrees (0-360).
 */
export function calculateBearing(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;

  const phi1 = toRad(lat1);
  const phi2 = toRad(lat2);
  const deltaLambda = toRad(lng2 - lng1);

  const y = Math.sin(deltaLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);

  let bearing = toDeg(Math.atan2(y, x));
  bearing = (bearing + 360) % 360; // Normalize to 0-360
  return Math.round(bearing);
}

/**
 * Converts degrees (0-360) to 16-point cardinal compass direction (e.g., '북동 (NE)', '남남서 (SSW)').
 */
export function getCardinalDirection(deg: number): string {
  const directions = [
    { code: 'N', name: '북' },
    { code: 'NNE', name: '북북동' },
    { code: 'NE', name: '북동' },
    { code: 'ENE', name: '동북동' },
    { code: 'E', name: '동' },
    { code: 'ESE', name: '동남동' },
    { code: 'SE', name: '남동' },
    { code: 'SSE', name: '남남동' },
    { code: 'S', name: '남' },
    { code: 'SSW', name: '남남서' },
    { code: 'SW', name: '남서' },
    { code: 'WSW', name: '서남서' },
    { code: 'W', name: '서' },
    { code: 'WNW', name: '서북서' },
    { code: 'NW', name: '북서' },
    { code: 'NNW', name: '북북서' },
  ];

  const index = Math.round(deg / 22.5) % 16;
  const dir = directions[index];
  return `${dir.name} (${dir.code})`;
}
