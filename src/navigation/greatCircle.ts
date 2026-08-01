import { calculateHaversineDistance } from './haversine';
import { calculateBearing } from './compass';
import { Waypoint } from '../types';

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}

/**
 * Interpolates a point along the Great Circle arc between two coordinates
 * @param f Fraction between 0 and 1
 */
export function interpolateGreatCircle(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
  f: number
): { lat: number; lng: number } {
  // Clamp fraction
  const fraction = Math.max(0, Math.min(1, f));

  const phi1 = toRadians(lat1);
  const lambda1 = toRadians(lon1);
  const phi2 = toRadians(lat2);
  const lambda2 = toRadians(lon2);

  // Angular distance d in radians
  const d =
    2 *
    Math.asin(
      Math.sqrt(
        Math.sin((phi2 - phi1) / 2) ** 2 +
          Math.cos(phi1) * Math.cos(phi2) * Math.sin((lambda2 - lambda1) / 2) ** 2
      )
    );

  // Fallback for nearly identical points (d < 1e-10) to prevent division by zero
  if (d < 1e-10) {
    return {
      lat: lat1 + (lat2 - lat1) * fraction,
      lng: lon1 + (lon2 - lon1) * fraction,
    };
  }

  const sinD = Math.sin(d);
  const A = Math.sin((1 - fraction) * d) / sinD;
  const B = Math.sin(fraction * d) / sinD;

  const x = A * Math.cos(phi1) * Math.cos(lambda1) + B * Math.cos(phi2) * Math.cos(lambda2);
  const y = A * Math.cos(phi1) * Math.sin(lambda1) + B * Math.cos(phi2) * Math.sin(lambda2);
  const z = A * Math.sin(phi1) + B * Math.sin(phi2);

  const latI = Math.atan2(z, Math.sqrt(x * x + y * y));
  const lonI = Math.atan2(y, x);

  return {
    lat: toDegrees(latI),
    lng: toDegrees(lonI),
  };
}

/**
 * Generates N (default 60) waypoints along the Great Circle arc for smooth curved flight path rendering
 */
export function generateGreatCircleWaypoints(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
  count: number = 60
): Waypoint[] {
  const waypoints: Waypoint[] = [];
  const numPoints = Math.max(2, count);

  let prevUnwrappedLng = lon1;

  for (let i = 0; i < numPoints; i++) {
    const f = i / (numPoints - 1);
    let { lat, lng } = interpolateGreatCircle(lat1, lon1, lat2, lon2, f);

    let unwrappedLng = lng;
    if (i === 0) {
      unwrappedLng = lon1;
      prevUnwrappedLng = lon1;
    } else {
      let diff = lng - (prevUnwrappedLng % 360);
      while (diff > 180) diff -= 360;
      while (diff < -180) diff += 360;
      unwrappedLng = prevUnwrappedLng + diff;
      prevUnwrappedLng = unwrappedLng;
    }

    waypoints.push({
      lat,
      lng: unwrappedLng,
      index: i,
      progress: f,
    });
  }

  // Calculate bearing to next waypoint for each point
  for (let i = 0; i < waypoints.length - 1; i++) {
    const curr = waypoints[i];
    const next = waypoints[i + 1];
    curr.bearingToNext = calculateBearing(curr.lat, curr.lng, next.lat, next.lng);
  }

  if (waypoints.length > 1) {
    waypoints[waypoints.length - 1].bearingToNext = waypoints[waypoints.length - 2].bearingToNext;
  }

  return waypoints;
}
