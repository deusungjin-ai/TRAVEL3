import { Landmark, LandmarkWithDistance } from '../types';
import landmarksData from '../data/landmarks.json';
import { calculateBearing, getCardinalDirection } from './bearing';

/**
 * Calculates the great circle distance between two lat/lng points using the Haversine formula (in kilometers).
 */
export function calculateHaversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Earth's mean radius in kilometers
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10; // Rounded to 1 decimal place
}

/**
 * Given a user's latitude and longitude, calculates distance & bearing to all landmarks in dataset,
 * and returns the landmarks sorted from closest to farthest.
 */
export function findNearestLandmarks(
  userLat: number,
  userLng: number,
  limit: number = 10
): LandmarkWithDistance[] {
  const landmarks = landmarksData as Landmark[];

  const landmarksWithMeta: LandmarkWithDistance[] = landmarks.map((lm) => {
    const dist = calculateHaversineDistance(userLat, userLng, lm.lat, lm.lng);
    const bearing = calculateBearing(userLat, userLng, lm.lat, lm.lng);
    const cardinal = getCardinalDirection(bearing);

    return {
      ...lm,
      distanceKm: dist,
      bearing,
      cardinalDirection: cardinal,
    };
  });

  // Sort by distance ascending
  landmarksWithMeta.sort((a, b) => a.distanceKm - b.distanceKm);

  return landmarksWithMeta.slice(0, limit);
}

/**
 * Generate formatted result sentence as required by prompt specs.
 * Example: "현재 위치에서 가장 가까운 명소는 인천국제공항 (ICN)입니다 (12.4km, 북북동 (NNE) 방향)"
 */
export function formatLandmarkResultText(landmark: LandmarkWithDistance): string {
  return `현재 위치에서 가장 가까운 명소는 ${landmark.name}입니다 (${landmark.distanceKm.toLocaleString()}km, ${landmark.cardinalDirection} 방향)`;
}
