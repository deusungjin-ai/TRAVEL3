import { useState, useEffect, useCallback, useRef } from 'react';
import { GPSPosition, FlightPresetRoute } from '../types';
import { calculateHaversineDistance } from '../navigation/haversine';

export const PRESET_FLIGHT_ROUTES: FlightPresetRoute[] = [
  {
    id: 'icn_seoul',
    name: '인천 / 서울 상공',
    originName: '서울',
    destName: '대한민국',
    lat: 37.5665,
    lng: 126.978,
  },
  {
    id: 'jeju_air',
    name: '제주도 하늘길 상공',
    originName: '김포',
    destName: '제주',
    lat: 33.4996,
    lng: 126.5312,
  },
  {
    id: 'tokyo_route',
    name: '일본 도쿄 / 후지산 순항로',
    originName: '인천',
    destName: '도쿄',
    lat: 35.6762,
    lng: 139.6503,
  },
  {
    id: 'paris_route',
    name: '프랑스 파리 / 유럽 고고도 상공',
    originName: '인천',
    destName: '파리 CDG',
    lat: 48.8566,
    lng: 2.3522,
  },
  {
    id: 'ny_route',
    name: '미국 뉴욕 / 대서양 진입로',
    originName: '인천',
    destName: '뉴욕 JFK',
    lat: 40.7128,
    lng: -74.006,
  },
  {
    id: 'sydney_route',
    name: '호주 시드니 / 남태평양 비행로',
    originName: '인천',
    destName: '시드니',
    lat: -33.8688,
    lng: 151.2093,
  },
];

export function useLocation() {
  const [position, setPosition] = useState<GPSPosition | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isUsingPreset, setIsUsingPreset] = useState<boolean>(false);
  const [activePreset, setActivePreset] = useState<FlightPresetRoute | null>(null);
  const [customName, setCustomName] = useState<string | null>(null);

  // Calculated GPS speed state (km/h and knots)
  const [calculatedSpeedKmh, setCalculatedSpeedKmh] = useState<number | null>(null);
  const prevPositionRef = useRef<{ lat: number; lng: number; time: number } | null>(null);

  const updatePositionWithSpeed = useCallback((pos: GeolocationPosition) => {
    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;
    const now = pos.timestamp || Date.now();

    let calcKmh: number | null = null;
    if (prevPositionRef.current) {
      const prev = prevPositionRef.current;
      const dtHours = (now - prev.time) / 3600000;
      if (dtHours > 0.0001) { // At least ~0.36 seconds
        const dKm = calculateHaversineDistance(prev.lat, prev.lng, lat, lng);
        calcKmh = dKm / dtHours;
        if (calcKmh < 1200) { // Filter unrealistic spikes
          setCalculatedSpeedKmh(Math.round(calcKmh));
        }
      }
    }
    prevPositionRef.current = { lat, lng, time: now };

    setPosition({
      latitude: lat,
      longitude: lng,
      altitude: pos.coords.altitude,
      heading: pos.coords.heading,
      speed: pos.coords.speed,
      accuracy: pos.coords.accuracy,
      timestamp: now,
    });
  }, []);

  const refreshGPS = useCallback(() => {
    setLoading(true);
    setError(null);
    setIsUsingPreset(false);
    setActivePreset(null);
    setCustomName(null);

    if (!('geolocation' in navigator)) {
      setError('브라우저에서 GPS 위치 서비스를 지원하지 않습니다.');
      setLoading(false);
      return;
    }

    const highAccuracyOptions: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 8000,
      maximumAge: 0,
    };

    const lowAccuracyOptions: PositionOptions = {
      enableHighAccuracy: false,
      timeout: 10000,
      maximumAge: 60000,
    };

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        updatePositionWithSpeed(pos);
        setIsUsingPreset(false);
        setActivePreset(null);
        setCustomName(null);
        setError(null);
        setLoading(false);
      },
      (err) => {
        console.warn('High accuracy GPS failed, trying low accuracy fallback...', err);

        navigator.geolocation.getCurrentPosition(
          (pos) => {
            updatePositionWithSpeed(pos);
            setIsUsingPreset(false);
            setActivePreset(null);
            setCustomName(null);
            setError(null);
            setLoading(false);
          },
          (fallbackErr) => {
            console.warn('Fallback location error:', fallbackErr);
            let msg = '실시간 위치 정보를 탐색 중입니다 (기본 인천/서울 위치 적용 중)';
            if (fallbackErr.code === fallbackErr.PERMISSION_DENIED) {
              msg = '브라우저 GPS 접근 권한이 거부되었습니다.';
            } else if (fallbackErr.code === fallbackErr.TIMEOUT) {
              msg = 'GPS 위성 응답 시간이 초과되었습니다.';
            }

            setPosition({
              latitude: 37.4602,
              longitude: 126.4407,
              accuracy: 100,
              timestamp: Date.now(),
            });
            setError(msg);
            setIsUsingPreset(false);
            setLoading(false);
          },
          lowAccuracyOptions
        );
      },
      highAccuracyOptions
    );
  }, [updatePositionWithSpeed]);

  useEffect(() => {
    refreshGPS();

    if ('geolocation' in navigator && !isUsingPreset && !customName) {
      const watchId = navigator.geolocation.watchPosition(
        (pos) => {
          updatePositionWithSpeed(pos);
          setLoading(false);
        },
        () => {},
        { enableHighAccuracy: true, maximumAge: 5000 }
      );

      return () => {
        navigator.geolocation.clearWatch(watchId);
      };
    }
  }, [refreshGPS, isUsingPreset, customName, updatePositionWithSpeed]);

  const setPresetRoute = (route: FlightPresetRoute) => {
    setIsUsingPreset(true);
    setActivePreset(route);
    setCustomName(null);
    setPosition({
      latitude: route.lat ?? 37.5665,
      longitude: route.lng ?? 126.978,
      accuracy: 15,
      timestamp: Date.now(),
    });
    setError(null);
    setLoading(false);
  };

  const setCustomLocation = (lat: number, lng: number, name: string) => {
    setIsUsingPreset(true);
    setActivePreset(null);
    setCustomName(name);
    setPosition({
      latitude: lat,
      longitude: lng,
      accuracy: 10,
      timestamp: Date.now(),
    });
    setError(null);
    setLoading(false);
  };

  // Convert m/s from position.speed to km/h, or fallback to calculated speed
  const gpsSpeedKmh = position?.speed != null && position.speed > 0
    ? Math.round(position.speed * 3.6)
    : calculatedSpeedKmh;

  const gpsSpeedKnots = gpsSpeedKmh != null
    ? Math.round(gpsSpeedKmh / 1.852)
    : null;

  return {
    position,
    loading,
    error,
    isUsingPreset,
    activePreset,
    customName,
    gpsSpeedKmh,
    gpsSpeedKnots,
    refreshGPS,
    setPresetRoute,
    setCustomLocation,
  };
}
