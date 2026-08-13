export type LandmarkCategory = 'nature' | 'heritage' | 'landmark' | 'city_coast' | 'natural' | 'city';

export interface Landmark {
  id: string;
  name: string;
  nameEn?: string;
  country: string;
  lat: number;
  lng: number;
  category: LandmarkCategory;
  description?: string;
}

export interface LandmarkWithDistance extends Landmark {
  distanceKm: number; // Distance in kilometers
  bearing: number; // Bearing angle in degrees (0-360)
  cardinalDirection: string; // e.g., 'NNE', 'SW', 'NE'
  adjustedBearing?: number; // Position after radial relaxation
  isClustered?: boolean;
}

export interface ClusteredLandmarkGroup {
  id: string;
  count: number;
  centerBearing: number;
  cardinalDirection: string;
  avgDistanceKm: number;
  landmarks: LandmarkWithDistance[];
}

export interface GPSPosition {
  latitude: number;
  longitude: number;
  altitude?: number | null;
  heading?: number | null;
  speed?: number | null;
  accuracy?: number | null;
  timestamp: number;
}

export interface Airport {
  iata: string;
  icao?: string;
  name: string;
  city: string;
  country: string;
  continent?: string;
  region?: string;
  lat: number;
  lng: number;
  tz?: string; // e.g., 'Asia/Seoul'
}

export interface FlightSchedule {
  id: string;
  flightNumber: string;
  aircraftModel?: string; // e.g., 'b787', 'a350', 'b777', etc.
  origin: Airport;
  destination: Airport;
  departureUtcMs?: number; // UTC Epoch timestamp for departure
  totalDurationMs: number;
  manualDeparture?: boolean;
}

export interface FlightPresetRoute {
  id: string;
  name: string;
  from?: string;
  to?: string;
  label?: string;
  originName?: string;
  destName?: string;
  origin?: Airport;
  destination?: Airport;
  flightNumber?: string;
  estimatedDurationMs?: number;
  lat?: number;
  lng?: number;
}

export interface Waypoint {
  lat: number;
  lng: number;
  index: number;
  progress: number;
  bearingToNext?: number;
}
