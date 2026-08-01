function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}

export const COMPASS_16_LABELS = [
  'N', 'NNE', 'NE', 'ENE', 
  'E', 'ESE', 'SE', 'SSE', 
  'S', 'SSW', 'SW', 'WSW', 
  'W', 'WNW', 'NW', 'NNW'
] as const;

export const COMPASS_16_KOREAN = [
  '북', '북북동', '북동', '동북동',
  '동', '동남동', '남동', '남남동',
  '남', '남남서', '남서', '서남서',
  '서', '서북서', '북서', '북북서'
] as const;

/**
 * Calculates initial bearing from point 1 to point 2 in degrees (0-360)
 */
export function calculateBearing(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const radLat1 = toRadians(lat1);
  const radLat2 = toRadians(lat2);
  const dLon = toRadians(lon2 - lon1);

  const y = Math.sin(dLon) * Math.cos(radLat2);
  const x =
    Math.cos(radLat1) * Math.sin(radLat2) -
    Math.sin(radLat1) * Math.cos(radLat2) * Math.cos(dLon);

  const thetaRad = Math.atan2(y, x);
  const bearingDeg = (toDegrees(thetaRad) + 360) % 360;

  return bearingDeg;
}

/**
 * Converts bearing angle in degrees (0-360) into 16-cardinal direction code (e.g. 'NE', 'WSW')
 */
export function get16CardinalDirection(bearingDeg: number): string {
  const normalized = (bearingDeg % 360 + 360) % 360;
  const index = Math.round(normalized / 22.5) % 16;
  return COMPASS_16_LABELS[index];
}

/**
 * Converts bearing angle into Korean cardinal text (e.g. '북동', '서남서')
 */
export function get16CardinalKorean(bearingDeg: number): string {
  const normalized = (bearingDeg % 360 + 360) % 360;
  const index = Math.round(normalized / 22.5) % 16;
  return COMPASS_16_KOREAN[index];
}
