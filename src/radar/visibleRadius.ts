import { calculateHaversineDistance } from '../navigation/haversine';

export const DEFAULT_CRUISE_ALTITUDE_METERS = 10668; // 35,000 feet

/**
 * Calculates theoretical visible horizon radius in kilometers based on flight altitude
 * Formula: visibleRadius_km ≈ 3.57 × √(altitude_m)
 */
export function calculateVisibleHorizonRadiusKm(
  altitudeMeters: number = DEFAULT_CRUISE_ALTITUDE_METERS
): number {
  const safeAlt = Math.max(0, altitudeMeters);
  return Math.round(3.57 * Math.sqrt(safeAlt));
}

/**
 * Checks if a landmark is within the theoretical visible horizon of the aircraft
 */
export function isLandmarkVisibleFromAircraft(
  aircraftLat: number,
  aircraftLng: number,
  landmarkLat: number,
  landmarkLng: number,
  altitudeMeters: number = DEFAULT_CRUISE_ALTITUDE_METERS
): { isVisible: boolean; distanceKm: number; horizonRadiusKm: number } {
  const distanceKm = calculateHaversineDistance(
    aircraftLat,
    aircraftLng,
    landmarkLat,
    landmarkLng
  );
  const horizonRadiusKm = calculateVisibleHorizonRadiusKm(altitudeMeters);

  return {
    isVisible: distanceKm <= horizonRadiusKm,
    distanceKm,
    horizonRadiusKm,
  };
}
