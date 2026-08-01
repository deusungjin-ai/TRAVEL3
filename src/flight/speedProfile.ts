export type FlightPhase = 'takeoff' | 'climb' | 'cruise' | 'descent' | 'landing' | 'completed';

export interface DistanceFlightStatus {
  currentPhase: FlightPhase;
  phaseLabel: string;
  speedKmh: number;
  speedKnots: number;
  estimatedAltitudeFt: number;
  distanceCoveredKm: number;
  remainingDistanceKm: number;
  progressRatio: number;
  estimatedDurationMs: number;
  estimatedRemainingMs: number;
}

export interface FlightSpeedProfile {
  directDistanceKm: number;
  totalDistanceKm: number; // Actual airway route distance (directDistanceKm * routeMultiplier)
  takeoffDistanceKm: number;
  climbDistanceKm: number;
  cruiseDistanceKm: number;
  descentDistanceKm: number;
  landingDistanceKm: number;

  takeoffMinutes: number;
  climbMinutes: number;
  cruiseMinutes: number;
  descentMinutes: number;
  landingMinutes: number;

  totalDurationMs: number; // Pure Airborne Time (Takeoff to Touchdown)
  avgCruiseSpeedKmh: number;
}

/**
 * Calculates a physics-based, pure airborne flight profile (Takeoff to Landing)
 * incorporating airway route extension, climb/descent speed steps, and cruising speeds.
 */
export function calculateFlightSpeedProfile(
  directDistanceKm: number,
  overrideDurationMs?: number
): FlightSpeedProfile {
  const directD = Math.max(10, directDistanceKm);

  // 1. Airway Distance Routing Multiplier (Pure Airborne Route)
  let routeMultiplier = 1.08;
  if (directD >= 4000) {
    routeMultiplier = 1.12;
  } else if (directD >= 1000) {
    routeMultiplier = 1.10;
  }

  const routeDistanceKm = Math.round(directD * routeMultiplier);

  // 2. Flight Phase Distances
  let takeoffDist = 40; // km
  let climbDist = 180; // km
  let landingDist = 40; // km
  let descentDist = 180; // km

  const nonCruiseDist = takeoffDist + climbDist + descentDist + landingDist; // 440 km

  if (routeDistanceKm < nonCruiseDist) {
    const scale = routeDistanceKm / nonCruiseDist;
    takeoffDist = Math.round(takeoffDist * scale);
    climbDist = Math.round(climbDist * scale);
    descentDist = Math.round(descentDist * scale);
    landingDist = Math.round(landingDist * scale);
  }

  const cruiseDist = Math.max(0, routeDistanceKm - (takeoffDist + climbDist + descentDist + landingDist));

  // 3. Phase speeds (km/h)
  const avgTakeoffSpeed = 320; // 0->10,000 ft (max 250kts IAS)
  const avgClimbSpeed = 580; // 10,000->35,000 ft
  const avgCruiseSpeed = 840; // FL350 cruise (Mach 0.80)
  const avgDescentSpeed = 580; // 35,000->10,000 ft
  const avgLandingSpeed = 280; // 10,000->0 ft

  // 4. Phase durations (minutes)
  const takeoffMinutes = takeoffDist > 0 ? (takeoffDist / avgTakeoffSpeed) * 60 : 0;
  const climbMinutes = climbDist > 0 ? (climbDist / avgClimbSpeed) * 60 : 0;
  const cruiseMinutes = cruiseDist > 0 ? (cruiseDist / avgCruiseSpeed) * 60 : 0;
  const descentMinutes = descentDist > 0 ? (descentDist / avgDescentSpeed) * 60 : 0;
  const landingMinutes = landingDist > 0 ? (landingDist / avgLandingSpeed) * 60 : 0;

  const pureAirborneMinutes = takeoffMinutes + climbMinutes + cruiseMinutes + descentMinutes + landingMinutes;
  const totalDurationMs = overrideDurationMs && overrideDurationMs > 0
    ? overrideDurationMs
    : Math.round(pureAirborneMinutes * 60 * 1000);

  return {
    directDistanceKm: directD,
    totalDistanceKm: routeDistanceKm,
    takeoffDistanceKm: takeoffDist,
    climbDistanceKm: climbDist,
    cruiseDistanceKm: cruiseDist,
    descentDistanceKm: descentDist,
    landingDistanceKm: landingDist,

    takeoffMinutes,
    climbMinutes,
    cruiseMinutes,
    descentMinutes,
    landingMinutes,

    totalDurationMs,
    avgCruiseSpeedKmh: avgCruiseSpeed,
  };
}

/**
 * Computes exact instant speed, altitude, phase label, and remaining time
 * based on current airborne distance covered from takeoff airport.
 */
export function getDistanceBasedFlightStatus(
  profile: FlightSpeedProfile,
  distanceCoveredKm: number
): DistanceFlightStatus {
  const totalD = profile.totalDistanceKm;
  const coveredD = Math.max(0, Math.min(totalD, distanceCoveredKm));
  const remainingD = Math.max(0, totalD - coveredD);
  const progressRatio = totalD > 0 ? coveredD / totalD : 1;

  const d1 = profile.takeoffDistanceKm;
  const d2 = d1 + profile.climbDistanceKm;
  const d3 = d2 + profile.cruiseDistanceKm;
  const d4 = d3 + profile.descentDistanceKm;

  let currentPhase: FlightPhase = 'takeoff';
  let phaseLabel = '🛫 이륙 및 초기 상승 (TAKEOFF & INITIAL CLIMB)';
  let speedKmh = 320;
  let estimatedAltitudeFt = 0;

  if (coveredD < d1) {
    // 1. Takeoff / Initial Climb
    currentPhase = 'takeoff';
    phaseLabel = '🛫 이륙 및 초기 상승 (TAKEOFF & INITIAL CLIMB)';
    const ratio = d1 > 0 ? coveredD / d1 : 1;
    speedKmh = Math.round(220 + ratio * (420 - 220)); // 220 -> 420 km/h
    estimatedAltitudeFt = Math.round(ratio * 10000); // 0 -> 10,000 ft
  } else if (coveredD < d2) {
    // 2. En-route Climb
    currentPhase = 'climb';
    phaseLabel = '🚀 고고도 상승 중 (EN-ROUTE CLIMB)';
    const ratio = (coveredD - d1) / (profile.climbDistanceKm || 1);
    speedKmh = Math.round(420 + ratio * (profile.avgCruiseSpeedKmh - 420));
    estimatedAltitudeFt = Math.round(10000 + ratio * 25000); // 10,000 -> 35,000 ft
  } else if (coveredD < d3) {
    // 3. Cruise / Normal Altitude
    currentPhase = 'cruise';
    phaseLabel = '✈️ 정상 고도 순항 (CRUISE AT FL350)';
    speedKmh = Math.round(profile.avgCruiseSpeedKmh);
    estimatedAltitudeFt = 35000;
  } else if (coveredD < d4) {
    // 4. En-route Descent
    currentPhase = 'descent';
    phaseLabel = '🛬 고고도 강하 중 (EN-ROUTE DESCENT)';
    const ratio = (coveredD - d3) / (profile.descentDistanceKm || 1);
    speedKmh = Math.round(profile.avgCruiseSpeedKmh - ratio * (profile.avgCruiseSpeedKmh - 420));
    estimatedAltitudeFt = Math.round(35000 - ratio * 25000); // 35,000 -> 10,000 ft
  } else if (coveredD < totalD) {
    // 5. Final Approach / Landing
    currentPhase = 'landing';
    phaseLabel = '🛬 최종 접근 및 착륙 (FINAL APPROACH & LANDING)';
    const ratio = (coveredD - d4) / (profile.landingDistanceKm || 1);
    speedKmh = Math.round(420 - ratio * (420 - 180)); // 420 -> 180 km/h
    estimatedAltitudeFt = Math.round(10000 - ratio * 10000); // 10,000 -> 0 ft
  } else {
    // Completed
    currentPhase = 'completed';
    phaseLabel = '🏁 착륙 완료 (TOUCHDOWN COMPLETED)';
    speedKmh = 0;
    estimatedAltitudeFt = 0;
  }

  const remainingRatio = Math.max(0, 1 - progressRatio);
  const estimatedRemainingMs = Math.round(remainingRatio * profile.totalDurationMs);

  return {
    currentPhase,
    phaseLabel,
    speedKmh,
    speedKnots: Math.round(speedKmh / 1.852),
    estimatedAltitudeFt,
    distanceCoveredKm: Math.round(coveredD),
    remainingDistanceKm: Math.round(remainingD),
    progressRatio,
    estimatedDurationMs: profile.totalDurationMs,
    estimatedRemainingMs,
  };
}

/**
 * Helper compatibility function for elapsed time based lookup
 */
export function getFlightStatusAtElapsed(
  profile: FlightSpeedProfile,
  elapsedMs: number
) {
  const totalMs = Math.max(1000, profile.totalDurationMs);
  const clampedElapsed = Math.max(0, Math.min(totalMs, elapsedMs));
  const progressRatio = clampedElapsed / totalMs;

  const distanceCoveredKm = progressRatio * profile.totalDistanceKm;
  const status = getDistanceBasedFlightStatus(profile, distanceCoveredKm);

  return {
    progressRatio: status.progressRatio,
    distanceCoveredKm: status.distanceCoveredKm,
    currentPhase: status.currentPhase === 'completed' ? 'completed' : status.currentPhase === 'takeoff' || status.currentPhase === 'climb' ? 'climb' : status.currentPhase === 'cruise' ? 'cruise' : 'descent',
    currentSpeedKmh: status.speedKmh,
    statusDetail: status,
  };
}
