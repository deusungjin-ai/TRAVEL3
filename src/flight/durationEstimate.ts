import { calculateHaversineDistance } from '../navigation/haversine';

/**
 * Calculates pure Airborne Flight Duration (Takeoff to Touchdown/Landing) in milliseconds.
 * Ground taxi, gate pushback, and terminal waiting times are excluded.
 *
 * Airborne Physics & Commercial Jet Aerodynamics:
 * 1. Airway Routing Multiplier (k_route):
 *    Standard airways follow SIDs, STARs, and ATC jet routes.
 *    - Short-Haul (<1,000 km): Direct distance * 1.08 (+8%)
 *    - Medium-Haul (1,000~4,000 km): Direct distance * 1.10 (+10%)
 *    - Long-Haul (>=4,000 km): Direct distance * 1.12 (+12%)
 *
 * 2. Pure Flight Phase Speeds & Distance Breakdown:
 *    - Takeoff & Initial Approach (0~10,000ft): 80 km total @ avg 320 km/h
 *    - En-route Climb & Descent (10,000~35,000ft): 360 km total @ avg 580 km/h
 *    - High-Altitude Cruise (FL350, Mach 0.80): Cruise Distance @ avg 840 km/h
 */
export function estimateFlightDurationMs(
  originLat: number,
  originLng: number,
  destLat: number,
  destLng: number
): number {
  const directDistanceKm = calculateHaversineDistance(originLat, originLng, destLat, destLng);

  // 1. Airway distance multiplier (Pure airborne route)
  let routeMultiplier = 1.08;
  if (directDistanceKm >= 4000) {
    routeMultiplier = 1.12;
  } else if (directDistanceKm >= 1000) {
    routeMultiplier = 1.10;
  }

  const routeDistanceKm = directDistanceKm * routeMultiplier;

  // 2. Flight Phase Distances & Average Speeds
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

  const cruiseMinutes = (cruiseDistanceKm / 840) * 60;

  // Pure Airborne Duration (Takeoff to Landing)
  const airborneMinutes = terminalMinutes + climbDescentMinutes + cruiseMinutes;

  return Math.round(airborneMinutes * 60 * 1000);
}
