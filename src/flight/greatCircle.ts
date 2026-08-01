import { Airport } from '../types';

export interface RouteCoord {
  lat: number;
  lng: number;
}

/**
 * Calculates a Great Circle path between origin and destination coordinates.
 */
export function calculateGreatCircleRoute(
  startLat: number,
  startLng: number,
  endLat: number,
  endLng: number,
  steps: number = 50
): RouteCoord[] {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;

  const lat1 = toRad(startLat);
  const lon1 = toRad(startLng);
  const lat2 = toRad(endLat);
  const lon2 = toRad(endLng);

  const d =
    2 *
    Math.asin(
      Math.sqrt(
        Math.pow(Math.sin((lat1 - lat2) / 2), 2) +
          Math.cos(lat1) * Math.cos(lat2) * Math.pow(Math.sin((lon1 - lon2) / 2), 2)
      )
    );

  if (d === 0) return [{ lat: startLat, lng: startLng }];

  const coords: RouteCoord[] = [];

  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const A = Math.sin((1 - f) * d) / Math.sin(d);
    const B = Math.sin(f * d) / Math.sin(d);

    const x = A * Math.cos(lat1) * Math.cos(lon1) + B * Math.cos(lat2) * Math.cos(lon2);
    const y = A * Math.cos(lat1) * Math.sin(lon1) + B * Math.cos(lat2) * Math.sin(lon2);
    const z = A * Math.sin(lat1) + B * Math.sin(lat2);

    const lat = Math.atan2(z, Math.sqrt(x * x + y * y));
    const lon = Math.atan2(y, x);

    coords.push({
      lat: toDeg(lat),
      lng: toDeg(lon),
    });
  }

  return coords;
}

/**
 * Interpolates position along Great Circle route given a progress fraction (0.0 to 1.0).
 */
export function interpolatePosition(
  startLat: number,
  startLng: number,
  endLat: number,
  endLng: number,
  progressRatio: number
): RouteCoord {
  const clampedProgress = Math.max(0, Math.min(1, progressRatio));
  const points = calculateGreatCircleRoute(startLat, startLng, endLat, endLng, 100);
  const index = Math.min(
    Math.floor(clampedProgress * (points.length - 1)),
    points.length - 1
  );
  return points[index];
}

/**
 * Calculates total flight distance in kilometers using Haversine formula.
 */
export function calculateFlightDistanceKm(
  startLat: number,
  startLng: number,
  endLat: number,
  endLng: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((endLat - startLat) * Math.PI) / 180;
  const dLng = ((endLng - startLng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((startLat * Math.PI) / 180) *
      Math.cos((endLat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}
