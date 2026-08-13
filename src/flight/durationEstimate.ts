import { calculateHaversineDistance } from '../navigation/haversine';
import { getAircraftModel } from '../data/aircraftModels';

/**
 * Calculates pure Airborne Flight Duration (Takeoff to Touchdown/Landing) in milliseconds.
 * Ground taxi, gate pushback, and terminal waiting times are excluded.
 *
 * Takes aircraft model into account for cruising speed (e.g. B747 @ 910 km/h vs A320 @ 833 km/h).
 */
export function estimateFlightDurationMs(
  originLat: number,
  originLng: number,
  destLat: number,
  destLng: number,
  aircraftModelId?: string
): number {
  const directDistanceKm = calculateHaversineDistance(originLat, originLng, destLat, destLng);

  // Get cruise speed based on selected aircraft model (default 840 km/h if unknown)
  const aircraft = getAircraftModel(aircraftModelId);
  const cruiseSpeedKmH = aircraft?.cruiseSpeedKmH || 840;

  // 1. Airway distance multiplier (Pure airborne route)
  let routeMultiplier = 1.08;
  if (directDistanceKm >= 4000) {
    routeMultiplier = 1.12;
  } else if (directDistanceKm >= 1000) {
    routeMultiplier = 1.10;
  }

  const routeDistanceKm = directDistanceKm * routeMultiplier;

  // 2. Flight Phase Distances & Speeds
  const terminalDist = 80; // km @ 320 km/h (Initial Climb + Final Approach)
  const climbDescentDist = 360; // km @ 580 km/h (En-route Climb + Descent)
  const nonCruiseDist = terminalDist + climbDescentDist; // 440 km total

  let terminalMinutes = (terminalDist / 320) * 60; // ~15 mins
  let climbDescentMinutes = (climbDescentDist / 580) * 60; // ~37.2 mins

  let cruiseDistanceKm = Math.max(0, routeDistanceKm - nonCruiseDist);
  if (routeDistanceKm < nonCruiseDist) {
    // Short flight scaling
    const scale = routeDistanceKm / nonCruiseDist;
    terminalMinutes *= scale;
    climbDescentMinutes *= scale;
    cruiseDistanceKm = 0;
  }

  // Calculate cruise duration using the specific aircraft model speed
  const cruiseMinutes = (cruiseDistanceKm / cruiseSpeedKmH) * 60;

  // Pure Airborne Duration (Takeoff to Landing)
  const airborneMinutes = terminalMinutes + climbDescentMinutes + cruiseMinutes;

  return Math.round(airborneMinutes * 60 * 1000);
}
