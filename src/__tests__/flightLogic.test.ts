import { describe, it, expect } from 'vitest';
import { calculateFlightDistanceKm, calculateGreatCircleRoute } from '../flight/greatCircle';
import { calculateFlightSpeedProfile, getFlightStatusAtElapsed } from '../flight/speedProfile';

describe('Flight Navigation Logic Tests', () => {
  it('should accurately calculate flight distance between Seoul (ICN) and Tokyo (NRT)', () => {
    const icn = { lat: 37.4604, lng: 126.4407 };
    const nrt = { lat: 35.772, lng: 140.3928 };

    const distanceKm = calculateFlightDistanceKm(icn.lat, icn.lng, nrt.lat, nrt.lng);
    expect(distanceKm).toBeGreaterThan(1200);
    expect(distanceKm).toBeLessThan(1400);
  });

  it('should generate great circle route waypoints', () => {
    const route = calculateGreatCircleRoute(37.46, 126.44, 35.77, 140.39, 10);
    expect(route.length).toBe(11);
    expect(route[0].lat).toBeCloseTo(37.46, 1);
  });

  it('should calculate speed profile and elapsed flight status', () => {
    const profile = calculateFlightSpeedProfile(1200, 0);
    expect(profile.totalDurationMs).toBeGreaterThan(0);

    const status = getFlightStatusAtElapsed(profile, 600000); // 10 mins
    expect(status.currentPhase).toBe('climb');
    expect(status.progressRatio).toBeGreaterThan(0);
    expect(status.progressRatio).toBeLessThan(1);
  });
});
