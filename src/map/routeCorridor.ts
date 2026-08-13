import { GPSPosition } from '../types';

export interface RoutePoint {
  lat: number;
  lng: number;
}

export interface BoundingBox {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

/**
 * Calculates points along a Great Circle route between two lat/lng points.
 * Returns an array of interpolated lat/lng coordinates along the flight corridor.
 */
export function calculateGreatCirclePath(
  startLat: number,
  startLng: number,
  endLat: number,
  endLng: number,
  samples: number = 20
): RoutePoint[] {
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

  if (d === 0) {
    return [{ lat: startLat, lng: startLng }];
  }

  const points: RoutePoint[] = [];

  for (let i = 0; i <= samples; i++) {
    const f = i / samples;
    const A = Math.sin((1 - f) * d) / Math.sin(d);
    const B = Math.sin(f * d) / Math.sin(d);

    const x = A * Math.cos(lat1) * Math.cos(lon1) + B * Math.cos(lat2) * Math.cos(lon2);
    const y = A * Math.cos(lat1) * Math.sin(lon1) + B * Math.cos(lat2) * Math.sin(lon2);
    const z = A * Math.sin(lat1) + B * Math.sin(lat2);

    const lat = Math.atan2(z, Math.sqrt(x * x + y * y));
    const lon = Math.atan2(y, x);

    points.push({
      lat: toDeg(lat),
      lng: toDeg(lon),
    });
  }

  return points;
}

/**
 * Calculates a bounding box around a flight corridor with a given buffer in kilometers.
 */
export function calculateCorridorBoundingBox(
  points: RoutePoint[],
  bufferKm: number = 150
): BoundingBox {
  let minLat = 90;
  let maxLat = -90;
  let minLng = 180;
  let maxLng = -180;

  (points || []).forEach((p) => {
    if (p.lat < minLat) minLat = p.lat;
    if (p.lat > maxLat) maxLat = p.lat;
    if (p.lng < minLng) minLng = p.lng;
    if (p.lng > maxLng) maxLng = p.lng;
  });

  // 1 degree lat is approx 111km
  const latBuffer = bufferKm / 111;
  const avgLat = (minLat + maxLat) / 2;
  const lngBuffer = bufferKm / (111 * Math.cos((avgLat * Math.PI) / 180));

  return {
    minLat: Math.max(-85, minLat - latBuffer),
    maxLat: Math.min(85, maxLat + latBuffer),
    minLng: Math.max(-180, minLng - lngBuffer),
    maxLng: Math.min(180, maxLng + lngBuffer),
  };
}

/**
 * Converts Lat/Lng coordinates to OpenStreetMap Tile X, Y coordinates at a given zoom level.
 */
export function latLngToTile(lat: number, lng: number, zoom: number) {
  const n = Math.pow(2, zoom);
  const latRad = (lat * Math.PI) / 180;
  const xtile = Math.floor(((lng + 180) / 360) * n);
  const ytile = Math.floor(
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n
  );
  return { x: xtile, y: ytile, z: zoom };
}
