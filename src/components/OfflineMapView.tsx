import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { Landmark, LandmarkWithDistance, Airport } from '../types';
import landmarksData from '../data/landmarks.json';
import { generateGreatCircleWaypoints, interpolateGreatCircle } from '../navigation/greatCircle';
import { calculateBearing, get16CardinalKorean } from '../navigation/compass';
import { isLandmarkVisibleFromAircraft, calculateVisibleHorizonRadiusKm } from '../radar/visibleRadius';
import { processRadarLabels } from '../radar/labelLayout';
import { ClusterBadge } from './ClusterBadge';
import { getAirportRunwaySpec } from '../navigation/runwaySpecs';
import { CategoryFilterBar } from './CategoryFilterBar';
import { Plus, Minus, Navigation, Play, Pause, MapPin, Radio, Globe, Layers, X, Minus as WindowMinus, Square, Settings } from 'lucide-react';

interface OfflineMapViewProps {
  userLat: number;
  userLng: number;
  originAirport: Airport;
  destAirport: Airport;
  flightNumber: string;
  isSimulating: boolean;
  simSpeedMultiplier: number;
  simProgressRatio: number; // 0 to 1
  onToggleSimulation: () => void;
  onSetSimSpeed: (speed: number) => void;
  onSelectLandmark?: (landmark: LandmarkWithDistance) => void;
  selectedLandmark?: LandmarkWithDistance | null;
  categoryFilter?: string;
  onCategoryFilterChange?: (cat: string) => void;
  onOpenSetup?: () => void;
}

// Landmark Category & Name Emoji Matcher Helper
export function getLandmarkEmoji(lm: { name: string; category?: string }): string {
  const name = lm.name || '';
  if (name.includes('산') || name.includes('봉') || name.includes('후지') || name.includes('아소') || name.includes('알프스')) return '🏔️';
  if (name.includes('독도') || name.includes('섬') || name.includes('제주') || name.includes('오키나와') || name.includes('하와이')) return '🏝️';
  if (name.includes('타워') || name.includes('스카이트리') || name.includes('도쿄타워') || name.includes('에펠')) return '🗼';
  if (name.includes('성') || name.includes('궁') || name.includes('신사') || name.includes('절') || name.includes('사')) return '🏯';
  if (name.includes('다리') || name.includes('대교')) return '🌉';
  if (name.includes('공항') || name.includes('비행')) return '✈️';
  if (name.includes('호수') || name.includes('바다') || name.includes('만') || name.includes('해변') || name.includes('계곡')) return '🌊';
  if (name.includes('디즈니') || name.includes('유니버설') || name.includes('파크') || name.includes('관람차')) return '🎡';
  if (name.includes('박물관') || name.includes('유적') || name.includes('신전')) return '🏛️';

  switch (lm.category) {
    case 'nature':
    case 'natural':
      return '🌲';
    case 'heritage':
      return '🏛️';
    case 'landmark':
      return '📍';
    case 'city_coast':
    case 'city':
      return '🏙️';
    default:
      return '📍';
  }
}

export const OfflineMapView: React.FC<OfflineMapViewProps> = ({
  userLat,
  userLng,
  originAirport,
  destAirport,
  flightNumber,
  isSimulating,
  simSpeedMultiplier,
  simProgressRatio,
  onToggleSimulation,
  onSetSimSpeed,
  onSelectLandmark,
  selectedLandmark,
  categoryFilter = 'all',
  onCategoryFilterChange,
  onOpenSetup,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Map Tile Cache Ref to store loaded HTMLImageElements
  const tileCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());

  const [zoom, setZoom] = useState<number>(5);
  const [centerLat, setCenterLat] = useState<number>(userLat);
  const [centerLng, setCenterLng] = useState<number>(userLng);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [followPlane, setFollowPlane] = useState(true);

  // Default Map Style: 'standard' (Bright Clear Map) as requested by user
  const [mapStyle, setMapStyle] = useState<'standard' | 'satellite' | 'dark'>('standard');
  const [showClusters, setShowClusters] = useState<boolean>(true);

  // Mouse wheel zoom handler up to level 18
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (e.deltaY < 0) {
      setZoom((z) => Math.min(z + 0.5, 18));
    } else {
      setZoom((z) => Math.max(z - 0.5, 3));
    }
  };

  // Radar sweep animation angle - Use useRef to avoid 60fps React state re-render storm
  const radarAngleRef = useRef(0);
  const renderMapRef = useRef<(() => void) | null>(null);

  // Sync center with plane position when followPlane is true
  useEffect(() => {
    if (followPlane) {
      setCenterLat(userLat);
      setCenterLng(userLng);
    }
  }, [userLat, userLng, followPlane]);

  // 1. Generate 60 Waypoints along the Great Circle route
  const waypoints = useMemo(() => {
    return generateGreatCircleWaypoints(
      originAirport.lat,
      originAirport.lng,
      destAirport.lat,
      destAirport.lng,
      60
    );
  }, [originAirport, destAirport]);

  // Current aircraft bearing to next waypoint
  const planeHeadingDeg = useMemo(() => {
    const nextRatio = Math.min(1, simProgressRatio + 0.02);
    const nextPos = interpolateGreatCircle(
      originAirport.lat,
      originAirport.lng,
      destAirport.lat,
      destAirport.lng,
      nextRatio
    );
    return calculateBearing(userLat, userLng, nextPos.lat, nextPos.lng);
  }, [userLat, userLng, originAirport, destAirport, simProgressRatio]);

  // 2. Filter landmarks within visible horizon and apply category filter with fast bounding-box culling
  const visibleLandmarksWithDistance = useMemo(() => {
    const allLandmarks = (Array.isArray(landmarksData) ? landmarksData : (landmarksData as any)?.default || []) as Landmark[];
    const result: LandmarkWithDistance[] = [];

    // Pre-filtering bound box (approx 500km around user / map center) to prevent trigonometric overhead
    const latDelta = 4.5; // ~500km
    const lngDelta = 6.0;

    for (const lm of allLandmarks) {
      if (categoryFilter !== 'all') {
        if (categoryFilter === 'nature' && lm.category !== 'nature' && lm.category !== 'natural') continue;
        if (categoryFilter === 'heritage' && lm.category !== 'heritage') continue;
        if (categoryFilter === 'landmark' && lm.category !== 'landmark') continue;
        if (categoryFilter === 'city_coast' && lm.category !== 'city_coast' && lm.category !== 'city') continue;
      }

      // Fast Lat/Lng Bounding Box check first
      if (Math.abs(lm.lat - userLat) > latDelta || Math.abs(lm.lng - userLng) > lngDelta) {
        continue;
      }

      const vis = isLandmarkVisibleFromAircraft(userLat, userLng, lm.lat, lm.lng);
      if (vis.isVisible) {
        const bearing = calculateBearing(userLat, userLng, lm.lat, lm.lng);
        const cardinalDirection = get16CardinalKorean(bearing);

        result.push({
          ...lm,
          distanceKm: Math.round(vis.distanceKm),
          bearing: Math.round(bearing),
          cardinalDirection,
        });
      }
    }

    return result.sort((a, b) => a.distanceKm - b.distanceKm);
  }, [userLat, userLng, categoryFilter]);

  // 3. Process radar labels with radial relaxation & clustering
  const processedRadar = useMemo(() => {
    return processRadarLabels(visibleLandmarksWithDistance);
  }, [visibleLandmarksWithDistance]);

  // Tile mercator projection helpers
  const lonToX = useCallback(
    (lon: number, z: number) => {
      return ((lon + 180) / 360) * Math.pow(2, z) * 256;
    },
    []
  );

  const latToY = useCallback(
    (lat: number, z: number) => {
      const rad = (lat * Math.PI) / 180;
      return (
        ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) *
        Math.pow(2, z) *
        256
      );
    },
    []
  );

  // Render Canvas Map
  const renderMap = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    if (width <= 0 || height <= 0) return;

    // Bright White / Slate background for bright map
    ctx.fillStyle = mapStyle === 'standard' ? '#e2e8f0' : mapStyle === 'satellite' ? '#0b1d2e' : '#0f172a';
    ctx.fillRect(0, 0, width, height);

    const centerX = lonToX(centerLng, zoom);
    const centerY = latToY(centerLat, zoom);
    const offsetX = width / 2 - centerX;
    const offsetY = height / 2 - centerY;

    const currentZ = Math.min(18, Math.max(1, Math.floor(zoom)));
    const maxTiles = Math.pow(2, currentZ);

    const startTileX = Math.floor((centerX - width / 2) / 256);
    const endTileX = Math.floor((centerX + width / 2) / 256);
    const startTileY = Math.floor((centerY - height / 2) / 256);
    const endTileY = Math.floor((centerY + height / 2) / 256);

    // DRAW REAL GEOGRAPHIC MAP TILES
    for (let tx = startTileX; tx <= endTileX; tx++) {
      for (let ty = startTileY; ty <= endTileY; ty++) {
        const posX = tx * 256 + offsetX;
        const posY = ty * 256 + offsetY;

        // Strict screen bounds culling to prevent rendering offscreen tiles
        if (posX + 256 < -50 || posX > width + 50 || posY + 256 < -50 || posY > height + 50) continue;

        const normX = ((tx % maxTiles) + maxTiles) % maxTiles;
        const normY = ty;

        if (normY >= 0 && normY < maxTiles) {
          const sub = ['a', 'b', 'c'][Math.abs(normX + normY) % 3];
          let tileUrl = '';

          if (mapStyle === 'standard') {
            // Bright OpenStreetMap standard tile
            tileUrl = `https://${sub}.tile.openstreetmap.org/${currentZ}/${normX}/${normY}.png`;
          } else if (mapStyle === 'satellite') {
            tileUrl = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${currentZ}/${normY}/${normX}`;
          } else {
            tileUrl = `https://${sub}.basemaps.cartocdn.com/dark_all/${currentZ}/${normX}/${normY}.png`;
          }

          const cached = tileCacheRef.current.get(tileUrl);
          if (cached && cached.complete && cached.naturalWidth !== 0) {
            ctx.drawImage(cached, posX, posY, 256, 256);
          } else {
            // Placeholder tile
            ctx.fillStyle = mapStyle === 'standard' ? '#cbd5e1' : '#1e293b';
            ctx.fillRect(posX, posY, 256, 256);
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 0.5;
            ctx.strokeRect(posX, posY, 256, 256);

            if (!cached) {
              const img = new Image();
              img.crossOrigin = 'anonymous';
              img.src = tileUrl;
              img.onload = () => {
                tileCacheRef.current.set(tileUrl, img);
                renderMapRef.current?.();
              };
              img.onerror = () => {
                const fallbackUrl = `https://${sub}.tile.openstreetmap.org/${currentZ}/${normX}/${normY}.png`;
                const fbImg = new Image();
                fbImg.crossOrigin = 'anonymous';
                fbImg.src = fallbackUrl;
                fbImg.onload = () => {
                  tileCacheRef.current.set(tileUrl, fbImg);
                  renderMapRef.current?.();
                };
                tileCacheRef.current.set(tileUrl, img);
              };
              tileCacheRef.current.set(tileUrl, img);
            }
          }
        }
      }
    }

    // Helper to normalize longitude relative to centerLng without 360-degree wrapping jumps
    const normalizeLng = (lng: number, refLng: number) => {
      let diff = lng - refLng;
      while (diff > 180) diff -= 360;
      while (diff < -180) diff += 360;
      return refLng + diff;
    };

    // 1. Calculate Airplane Screen Position
    const normUserLng = normalizeLng(userLng, centerLng);
    const planeX = lonToX(normUserLng, zoom) + offsetX;
    const planeY = latToY(userLat, zoom) + offsetY;

    const horizonRadiusKm = calculateVisibleHorizonRadiusKm(10668); // 369km
    const horizonScale = (horizonRadiusKm / 40000) * Math.pow(2, zoom) * 256;
    const radarPixelRadius = Math.max(70, horizonScale);

    // Radar Horizon Circle Fill
    const radarGrad = ctx.createRadialGradient(
      planeX, planeY, 5,
      planeX, planeY, radarPixelRadius
    );
    radarGrad.addColorStop(0, 'rgba(2, 132, 199, 0.25)');
    radarGrad.addColorStop(0.7, 'rgba(2, 132, 199, 0.1)');
    radarGrad.addColorStop(1, 'rgba(2, 132, 199, 0)');

    ctx.fillStyle = radarGrad;
    ctx.beginPath();
    ctx.arc(planeX, planeY, radarPixelRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(planeX, planeY, radarPixelRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Animated Radar Sweep Line
    ctx.save();
    ctx.translate(planeX, planeY);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radarPixelRadius, radarAngleRef.current, radarAngleRef.current + 0.35);
    ctx.closePath();
    ctx.fillStyle = 'rgba(2, 132, 199, 0.25)';
    ctx.fill();
    ctx.restore();

    // 2. Pre-calculate precise route endpoint positions aligned with waypoints
    const originNormLng = normalizeLng(originAirport.lng, centerLng);
    const originPx = lonToX(originNormLng, zoom) + offsetX;
    const originPy = latToY(originAirport.lat, zoom) + offsetY;

    const waypointsShift = waypoints.length > 0 ? originNormLng - waypoints[0].lng : 0;

    let destPx = originPx;
    let destPy = originPy;
    if (waypoints.length > 0) {
      const lastWp = waypoints[waypoints.length - 1];
      destPx = lonToX(lastWp.lng + waypointsShift, zoom) + offsetX;
      destPy = latToY(lastWp.lat, zoom) + offsetY;
    }

    // Draw Great Circle Planned Route Arc in Vibrant Royal Blue
    if (waypoints.length > 1) {
      ctx.beginPath();
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 5]);

      (waypoints || []).forEach((wp, idx) => {
        const px = lonToX(wp.lng + waypointsShift, zoom) + offsetX;
        const py = latToY(wp.lat, zoom) + offsetY;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 3. Draw Traveled Route Solid Line in Vivid Red continuously connected to aircraft
    const currentWpIndex = Math.floor(simProgressRatio * (waypoints.length - 1));
    if (simProgressRatio > 0 && waypoints.length > 0) {
      ctx.beginPath();
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 4;

      ctx.moveTo(originPx, originPy);

      for (let i = 1; i <= currentWpIndex; i++) {
        const wp = waypoints[i];
        const px = lonToX(wp.lng + waypointsShift, zoom) + offsetX;
        const py = latToY(wp.lat, zoom) + offsetY;
        ctx.lineTo(px, py);
      }

      // Connect seamlessly to the plane's exact current pixel location
      ctx.lineTo(planeX, planeY);
      ctx.stroke();
    }

    // 4. Draw Precision Vector Airport Runway Layouts & Markers at EXACT Real World Headings
    const drawPrecisionRunwayOverlay = (
      apt: Airport,
      px: number,
      py: number,
      routeBearingDeg?: number
    ) => {
      if (zoom < 6) return; // Draw vector runway features when zoom >= 6
      if (px < -300 || px > width + 300 || py < -300 || py > height + 300) return; // Culling offscreen airports

      const spec = getAirportRunwaySpec(apt.iata || apt.icao || apt.name, routeBearingDeg);
      const metersPerPx = (40075017 * Math.cos((apt.lat * Math.PI) / 180)) / (Math.pow(2, zoom) * 256);

      const primaryRunway = spec.runways[0] || { headingDeg: 357, lengthMeters: 3200, widthMeters: 50 };
      const mainHeading = primaryRunway.headingDeg;

      ctx.save();
      ctx.translate(px, py);

      // Draw aerodrome perimeter ground / grass area rotated by main heading
      ctx.save();
      ctx.rotate((mainHeading * Math.PI) / 180);

      // Field dimensions based on runway length & count
      const avgLenPx = Math.max(32, primaryRunway.lengthMeters / metersPerPx);
      const fieldWidth = Math.max(28, (spec.runways.length * 300) / metersPerPx);
      const fieldLength = avgLenPx * 1.25;

      // Aerodrome grass background (Daejeodo / Gimpo field style)
      ctx.fillStyle = mapStyle === 'standard' ? 'rgba(187, 247, 208, 0.85)' : 'rgba(34, 197, 94, 0.35)';
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(-fieldWidth / 2, -fieldLength / 2, fieldWidth, fieldLength, 12);
      } else {
        ctx.rect(-fieldWidth / 2, -fieldLength / 2, fieldWidth, fieldLength);
      }
      ctx.fill();
      ctx.stroke();

      // Draw individual runways according to their specific heading and length
      (spec?.runways || []).forEach((rw) => {
        const rwLenPx = Math.max(24, rw.lengthMeters / metersPerPx);
        const rwWidthPx = Math.max(3, rw.widthMeters / metersPerPx);
        const rwOffsetX = (rw.offsetXMs || 0) / metersPerPx;
        const rwOffsetY = (rw.offsetYMs || 0) / metersPerPx;

        ctx.save();
        ctx.translate(rwOffsetX, rwOffsetY);
        const relHeading = rw.headingDeg - mainHeading;
        ctx.rotate((relHeading * Math.PI) / 180);

        // Asphalt runway strip
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.rect(-rwWidthPx / 2, -rwLenPx / 2, rwWidthPx, rwLenPx);
        ctx.fill();
        ctx.stroke();

        // Dashed centerline
        if (rwWidthPx >= 2.5) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = Math.max(1, rwWidthPx / 7);
          ctx.setLineDash([Math.max(3, rwLenPx / 18), Math.max(3, rwLenPx / 18)]);
          ctx.beginPath();
          ctx.moveTo(0, -rwLenPx / 2 + 4);
          ctx.lineTo(0, rwLenPx / 2 - 4);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Piano key threshold markings
        if (rwWidthPx >= 4) {
          ctx.fillStyle = '#ffffff';
          const stripeCount = 5;
          const stripeW = rwWidthPx / (stripeCount * 2);
          const stripeH = Math.min(8, rwLenPx * 0.05);

          for (let s = 0; s < stripeCount; s++) {
            const sx = -rwWidthPx / 2 + s * stripeW * 2 + stripeW / 2;
            ctx.fillRect(sx, -rwLenPx / 2 + 1, stripeW, stripeH);
            ctx.fillRect(sx, rwLenPx / 2 - 1 - stripeH, stripeW, stripeH);
          }
        }

        // Runway Designation Text (e.g. 18L, 36R) when zoomed in
        if (zoom >= 10 && rwWidthPx >= 8) {
          ctx.fillStyle = '#f8fafc';
          ctx.font = 'bold 9px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.fillText(rw.designation.split('/')[0] || '', 0, -rwLenPx / 2 + 8);
        }

        ctx.restore();
      });

      // Connecting Taxiways
      if (spec.runways.length > 1) {
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = Math.max(1.5, 25 / metersPerPx);
        const firstRw = spec.runways[0];
        const lastRw = spec.runways[spec.runways.length - 1];
        const x1 = (firstRw.offsetXMs || -150) / metersPerPx;
        const x2 = (lastRw.offsetXMs || 150) / metersPerPx;
        const lenPx = Math.max(24, firstRw.lengthMeters / metersPerPx);

        [-lenPx * 0.35, 0, lenPx * 0.35].forEach((ty) => {
          ctx.beginPath();
          ctx.moveTo(x1, ty);
          ctx.lineTo(x2, ty);
          ctx.stroke();
        });
      }

      // Apron & Terminal Building
      const terminalX = spec.apronSide === 'west' ? -fieldWidth / 2 - 12 : fieldWidth / 2 + 12;
      const termW = Math.max(14, 250 / metersPerPx);
      const termH = Math.max(20, 600 / metersPerPx);

      ctx.fillStyle = mapStyle === 'standard' ? '#94a3b8' : '#475569';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.rect(terminalX - termW / 2, -termH / 2, termW, termH);
      ctx.fill();
      ctx.stroke();

      ctx.restore(); // restore main heading rotation

      // Place Geographical Location Name Tag (e.g. "대저도" for PUS Gimhae)
      if (zoom >= 8) {
        const geoTag = spec.geoTag || (apt.iata === 'PUS' ? '대저도' : apt.iata === 'GMP' ? '김포' : apt.iata === 'ICN' ? '영종도' : `${apt.name.split(' ')[0]}`);
        ctx.fillStyle = mapStyle === 'standard' ? '#0f172a' : '#f8fafc';
        ctx.font = '900 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.shadowColor = mapStyle === 'standard' ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.9)';
        ctx.shadowBlur = 4;
        ctx.fillText(geoTag, 0, fieldLength / 2 + 8);
        ctx.shadowBlur = 0;
      }

      ctx.restore(); // restore origin translation
    };

    // Calculate flight bearing for fallback heading alignment
    const flightRouteBearing = calculateBearing(originAirport.lat, originAirport.lng, destAirport.lat, destAirport.lng);

    // Draw precision vector runways at exact headings
    drawPrecisionRunwayOverlay(originAirport, originPx, originPy, flightRouteBearing);
    drawPrecisionRunwayOverlay(destAirport, destPx, destPy, flightRouteBearing);

    const drawAirportMarkerAt = (apt: Airport, label: string, color: string, px: number, py: number) => {
      if (px < -150 || px > width + 150 || py < -150 || py > height + 150) return;

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(px, py, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = 'bold 11px sans-serif';
      const text = `✈️ ${apt.iata} (${label})`;
      const textWidth = ctx.measureText(text).width;

      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.fillRect(px + 10, py - 11, textWidth + 10, 20);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px + 10, py - 11, textWidth + 10, 20);

      ctx.fillStyle = '#0f172a';
      ctx.fillText(text, px + 15, py + 3);
    };

    drawAirportMarkerAt(originAirport, '출발', '#dc2626', originPx, originPy);
    drawAirportMarkerAt(destAirport, '도착', '#0284c7', destPx, destPy);

    // 5. Draw Landmarks Markers with EMOJIS!
    (visibleLandmarksWithDistance || []).forEach((lm) => {
      const normLmLng = normalizeLng(lm.lng, centerLng);
      const px = lonToX(normLmLng, zoom) + offsetX;
      const py = latToY(lm.lat, zoom) + offsetY;

      // Viewport Culling for smooth 60fps performance
      if (px < -120 || px > width + 120 || py < -120 || py > height + 120) return;

      const isSel = selectedLandmark?.id === lm.id;
      const emoji = getLandmarkEmoji(lm);

      // Marker Circle Pin
      ctx.fillStyle = isSel ? '#f59e0b' : '#0284c7';
      ctx.beginPath();
      ctx.arc(px, py, isSel ? 9 : 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, isSel ? 4 : 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Landmark Name & Emoji Tag Card
      ctx.font = isSel ? 'bold 12px sans-serif' : 'bold 11px sans-serif';
      const labelText = `${emoji} ${lm.name} (${lm.distanceKm}km)`;
      const txtWidth = ctx.measureText(labelText).width;

      // Card Background
      ctx.fillStyle = isSel ? '#f59e0b' : '#ffffff';
      ctx.fillRect(px + 10, py - 13, txtWidth + 10, 20);

      // Border
      ctx.strokeStyle = isSel ? '#b45309' : '#0284c7';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px + 10, py - 13, txtWidth + 10, 20);

      // Text color
      ctx.fillStyle = isSel ? '#ffffff' : '#0f172a';
      ctx.fillText(labelText, px + 15, py + 1);
    });

    // 6. Draw Airplane Icon with Pulse Rings & Wingtip Lights
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(planeX, planeY, 20, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(planeX, planeY, 24, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.translate(planeX, planeY);
    ctx.rotate((planeHeadingDeg * Math.PI) / 180);

    // Subtle Shadow under airplane for 3D elevation depth
    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.beginPath();
    ctx.moveTo(2, -16);
    ctx.lineTo(6, -2);
    ctx.lineTo(20, 8);
    ctx.lineTo(20, 12);
    ctx.lineTo(6, 8);
    ctx.lineTo(4, 18);
    ctx.lineTo(10, 22);
    ctx.lineTo(10, 24);
    ctx.lineTo(2, 22);
    ctx.lineTo(-6, 24);
    ctx.lineTo(-6, 22);
    ctx.lineTo(0, 18);
    ctx.lineTo(-2, 8);
    ctx.lineTo(-16, 12);
    ctx.lineTo(-16, 8);
    ctx.lineTo(-2, -2);
    ctx.closePath();
    ctx.fill();

    // White Airplane Body Shape
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(0, -18); // Nose tip
    ctx.lineTo(4, -4);  // Right nose joint
    ctx.lineTo(18, 5);  // Right wing tip front
    ctx.lineTo(18, 9);  // Right wing tip back
    ctx.lineTo(4, 5);   // Right wing root back
    ctx.lineTo(3, 15);  // Right tail joint
    ctx.lineTo(9, 18);  // Right tail tip front
    ctx.lineTo(9, 21);  // Right tail tip back
    ctx.lineTo(0, 19);  // Tail center end
    ctx.lineTo(-9, 21); // Left tail tip back
    ctx.lineTo(-9, 18); // Left tail tip front
    ctx.lineTo(-3, 15); // Left tail joint
    ctx.lineTo(-4, 5);  // Left wing root back
    ctx.lineTo(-18, 9); // Left wing tip back
    ctx.lineTo(-18, 5); // Left wing tip front
    ctx.lineTo(-4, -4); // Left nose joint
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cockpit Window (Sky Blue)
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(2.5, -9);
    ctx.lineTo(-2.5, -9);
    ctx.closePath();
    ctx.fill();

    // Wing & Fuselage Structural Lines
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-16, 7);
    ctx.lineTo(16, 7);
    ctx.moveTo(0, -8);
    ctx.lineTo(0, 15);
    ctx.stroke();

    // GLOWING WING LIGHTS (날개에 빛 효과)
    // 1. Left Wing Light (Port Navigation Light - Glowing Red Strobe)
    const leftWingX = -18;
    const leftWingY = 7;

    const leftGlow = ctx.createRadialGradient(leftWingX, leftWingY, 1, leftWingX, leftWingY, 14);
    leftGlow.addColorStop(0, 'rgba(239, 68, 68, 1)');
    leftGlow.addColorStop(0.4, 'rgba(239, 68, 68, 0.6)');
    leftGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = leftGlow;
    ctx.beginPath();
    ctx.arc(leftWingX, leftWingY, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(leftWingX, leftWingY, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // 2. Right Wing Light (Starboard Navigation Light - Glowing Green Strobe)
    const rightWingX = 18;
    const rightWingY = 7;

    const rightGlow = ctx.createRadialGradient(rightWingX, rightWingY, 1, rightWingX, rightWingY, 14);
    rightGlow.addColorStop(0, 'rgba(34, 197, 94, 1)');
    rightGlow.addColorStop(0.4, 'rgba(34, 197, 94, 0.6)');
    rightGlow.addColorStop(1, 'rgba(34, 197, 94, 0)');
    ctx.fillStyle = rightGlow;
    ctx.beginPath();
    ctx.arc(rightWingX, rightWingY, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(rightWingX, rightWingY, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // 3. Tail Strobe Beacon Light
    const tailLightX = 0;
    const tailLightY = 19;
    const tailGlow = ctx.createRadialGradient(tailLightX, tailLightY, 1, tailLightX, tailLightY, 10);
    tailGlow.addColorStop(0, 'rgba(255, 255, 255, 1)');
    tailGlow.addColorStop(0.5, 'rgba(56, 189, 248, 0.6)');
    tailGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = tailGlow;
    ctx.beginPath();
    ctx.arc(tailLightX, tailLightY, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }, [
    centerLat,
    centerLng,
    zoom,
    mapStyle,
    waypoints,
    simProgressRatio,
    originAirport,
    destAirport,
    visibleLandmarksWithDistance,
    selectedLandmark,
    userLat,
    userLng,
    planeHeadingDeg,
    lonToX,
    latToY,
  ]);

  useEffect(() => {
    renderMapRef.current = renderMap;
  }, [renderMap]);

  useEffect(() => {
    let animId: number;
    let lastTime = 0;
    const fpsInterval = 40; // ~25 FPS for smooth radar sweep without CPU starvation

    const animateRadar = (time: number) => {
      animId = requestAnimationFrame(animateRadar);
      if (time - lastTime >= fpsInterval) {
        lastTime = time;
        radarAngleRef.current = (radarAngleRef.current + 0.04) % (Math.PI * 2);
        if (renderMapRef.current) {
          renderMapRef.current();
        }
      }
    };
    animId = requestAnimationFrame(animateRadar);
    return () => cancelAnimationFrame(animId);
  }, []);

  // Canvas Resize Observer Handler
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;

    if (!container || !canvas) return;

    const updateCanvasDimensions = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.floor(rect.width) || 380;
      const h = Math.floor(rect.height) || 420;

      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      renderMap();
    };

    updateCanvasDimensions();

    const resizeObserver = new ResizeObserver(() => {
      updateCanvasDimensions();
    });

    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
    };
  }, [renderMap]);

  useEffect(() => {
    renderMap();
  }, [renderMap]);

  // Drag pan handlers for Mouse & Touch (Mobile compatible)
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    setFollowPlane(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    setDragStart({ x: e.clientX, y: e.clientY });

    const scale = Math.pow(2, zoom) * 256;
    setCenterLng((lng) => lng - (dx / scale) * 360);
    setCenterLat((lat) => lat + (dy / scale) * 180);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Mobile Touch Event Handlers for Touch Drag & Pinch Zoom
  const [touchDistance, setTouchDistance] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
      setFollowPlane(false);
      setTouchDistance(null);
    } else if (e.touches.length === 2) {
      setIsDragging(false);
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      setTouchDistance(dist);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && isDragging) {
      const dx = e.touches[0].clientX - dragStart.x;
      const dy = e.touches[0].clientY - dragStart.y;
      setDragStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });

      const scale = Math.pow(2, zoom) * 256;
      setCenterLng((lng) => lng - (dx / scale) * 360);
      setCenterLat((lat) => lat + (dy / scale) * 180);
    } else if (e.touches.length === 2 && touchDistance !== null) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const diff = dist - touchDistance;
      if (Math.abs(diff) > 15) {
        if (diff > 0) {
          setZoom((z) => Math.min(z + 0.5, 18));
        } else {
          setZoom((z) => Math.max(z - 0.5, 3));
        }
        setTouchDistance(dist);
      }
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    setTouchDistance(null);
  };

  // Nudge Pan helper for mobile quick pan buttons
  const panMap = (dxPixels: number, dyPixels: number) => {
    setFollowPlane(false);
    const scale = Math.pow(2, zoom) * 256;
    setCenterLng((lng) => lng - (dxPixels / scale) * 360);
    setCenterLat((lat) => lat + (dyPixels / scale) * 180);
  };

  return (
    <div className="relative w-full border-2 border-slate-300 rounded-none bg-white shadow-2xl overflow-hidden select-none font-sans text-slate-900">
      {/* 1. BRIGHT WINDOWS BROWSER HEADER / TITLE BAR (NO RED/YELLOW/GREEN DOTS) */}
      <div className="bg-slate-100 border-b-2 border-slate-300 p-2.5 px-3 flex items-center justify-between">
        {/* Left: Window Title & Address Bar */}
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="flex items-center gap-1.5 bg-white px-3 py-1 border border-slate-300 rounded-none text-xs font-bold text-slate-800 shadow-sm min-w-0">
            <Radio className="w-3.5 h-3.5 text-blue-600 animate-pulse shrink-0" />
            <span className="font-mono truncate">{flightNumber} RADAR MAP</span>
          </div>
        </div>

        {/* Right: Map Style Switcher & Window Control Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          {onOpenSetup && (
            <button
              onClick={onOpenSetup}
              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs border border-blue-800 flex items-center gap-1 cursor-pointer shadow-sm transition-all active:scale-95"
              title="노선 및 출발 시간 변경"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>노선/시간 수정</span>
            </button>
          )}

          <div className="flex items-center border border-slate-300 bg-white p-0.5 rounded-none text-[11px] font-extrabold">
            <button
              onClick={() => setMapStyle('standard')}
              className={`px-2 py-0.5 transition-all cursor-pointer ${
                mapStyle === 'standard'
                  ? 'bg-blue-600 text-white font-black'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              밝은 지도
            </button>

            <button
              onClick={() => setMapStyle('satellite')}
              className={`px-2 py-0.5 transition-all cursor-pointer ${
                mapStyle === 'satellite'
                  ? 'bg-blue-600 text-white font-black'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              위성지도
            </button>

            <button
              onClick={() => setMapStyle('dark')}
              className={`px-2 py-0.5 transition-all cursor-pointer ${
                mapStyle === 'dark'
                  ? 'bg-blue-600 text-white font-black'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              다크맵
            </button>
          </div>

          {/* Windows Window Action Controls (- [] X) */}
          <div className="flex items-center gap-1 text-slate-600 ml-1">
            <button className="p-1 hover:bg-slate-200 cursor-pointer" title="최소화">
              <WindowMinus className="w-3.5 h-3.5" />
            </button>
            <button className="p-1 hover:bg-slate-200 cursor-pointer" title="최대화">
              <Square className="w-3 h-3" />
            </button>
            <button className="p-1 hover:bg-red-500 hover:text-white cursor-pointer" title="닫기">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. MAIN CANVAS MAP AREA */}
      <div
        ref={containerRef}
        className="relative w-full h-[400px] sm:h-[460px] cursor-grab active:cursor-grabbing bg-slate-200 overflow-hidden touch-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        onWheel={handleWheel}
        style={{ touchAction: 'none' }}
      >
        <canvas ref={canvasRef} className="block w-full h-full" />

        {/* MAP FLOATING CONTROLS (ZOOM & LOCK TO PLANE) */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-20">
          <button
            onClick={() => setZoom((z) => Math.min(z + 1, 18))}
            className="w-10 h-10 bg-white border-2 border-slate-300 text-slate-900 hover:bg-slate-100 flex items-center justify-center shadow-md transition-all cursor-pointer font-extrabold active:scale-95"
            title="확대 (+)"
          >
            <Plus className="w-5 h-5 stroke-[3]" />
          </button>

          <button
            onClick={() => setZoom((z) => Math.max(z - 1, 3))}
            className="w-10 h-10 bg-white border-2 border-slate-300 text-slate-900 hover:bg-slate-100 flex items-center justify-center shadow-md transition-all cursor-pointer font-extrabold active:scale-95"
            title="축소 (-)"
          >
            <Minus className="w-5 h-5 stroke-[3]" />
          </button>

          {/* Current Zoom Badge */}
          <div className="bg-[#070D1B] border border-amber-500/60 text-amber-300 text-[10px] font-mono font-black py-1 px-1.5 text-center shadow-md">
            Z{zoom.toFixed(1)}
          </div>

          <button
            onClick={() => {
              setFollowPlane(true);
              setCenterLat(userLat);
              setCenterLng(userLng);
            }}
            className={`w-10 h-10 border-2 flex items-center justify-center shadow-md transition-all cursor-pointer font-extrabold active:scale-95 ${
              followPlane
                ? 'bg-blue-600 text-white border-blue-700'
                : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
            }`}
            title="비행기 위치 고정"
          >
            <Navigation className="w-5 h-5 fill-current" />
          </button>

          <button
            onClick={() => setShowClusters((prev) => !prev)}
            className={`w-10 h-10 border-2 flex items-center justify-center shadow-md transition-all cursor-pointer font-extrabold active:scale-95 ${
              showClusters
                ? 'bg-amber-400 text-slate-950 border-amber-500 font-black'
                : 'bg-white text-slate-400 border-slate-300 hover:bg-slate-100'
            }`}
            title={showClusters ? '밀집 표시 숨기기' : '밀집 표시 켜기'}
          >
            <Layers className="w-5 h-5" />
          </button>
        </div>

        {/* SELECTED LANDMARK TOOLTIP HUD WITH EMOJI */}
        {selectedLandmark && (
          <div className="absolute top-3 left-3 bg-white border-2 border-blue-600 rounded-none p-2.5 text-xs text-slate-900 flex items-center gap-2.5 shadow-2xl z-20 max-w-[260px] animate-fadeIn">
            <div className="text-xl shrink-0">
              {getLandmarkEmoji(selectedLandmark)}
            </div>
            <div className="truncate">
              <span className="font-black block truncate text-blue-700 text-xs">
                {selectedLandmark.name}
              </span>
              <span className="text-[11px] text-slate-600 font-bold block truncate">
                {selectedLandmark.distanceKm.toLocaleString()}km ({selectedLandmark.cardinalDirection})
              </span>
            </div>
          </div>
        )}

        {/* CLUSTERED BADGES DISPLAY ON MAP OVERLAY WITH HIDE/CLEAR TOGGLE */}
        {showClusters && processedRadar.clusters.length > 0 ? (
          <div className="absolute top-16 left-3 z-20 flex flex-col gap-1.5 max-w-[280px]">
            <div className="bg-[#070D1B] border border-amber-500/50 text-amber-300 p-1.5 px-2 text-[10px] font-mono font-bold flex items-center justify-between shadow-lg">
              <span>📍 밀집 대표 랜드마크 ({processedRadar.clusters.length})</span>
              <button
                onClick={() => setShowClusters(false)}
                className="p-0.5 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                title="밀집 표시 지우기"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {processedRadar.clusters.map((cluster) => (
              <ClusterBadge
                key={cluster.id}
                cluster={cluster}
                onSelectLandmark={onSelectLandmark}
              />
            ))}
          </div>
        ) : !showClusters && processedRadar.clusters.length > 0 ? (
          <button
            onClick={() => setShowClusters(true)}
            className="absolute top-16 left-3 z-20 bg-slate-900/90 text-amber-300 border border-amber-500/50 px-2.5 py-1 text-[10px] font-mono font-bold shadow-lg flex items-center gap-1.5 hover:bg-slate-800 transition-all cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            <span>밀집 표시 켜기 ({processedRadar.clusters.length})</span>
          </button>
        ) : null}

        {/* SIMULATION REAL-TIME CONTROLLER FLOATING HUD BAR */}
        <div className="absolute bottom-3 left-3 bg-white p-2 border-2 border-slate-300 text-xs text-slate-900 flex items-center gap-2 shadow-xl z-20 max-w-[calc(100%-24px)] overflow-x-auto">
          <button
            onClick={onToggleSimulation}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-black flex items-center gap-1.5 transition-all cursor-pointer text-xs shrink-0 border border-blue-800 active:scale-95 shadow-sm"
          >
            {isSimulating ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span className="whitespace-nowrap">{isSimulating ? '비행중' : '일시정지'}</span>
          </button>

          <div className="flex items-center gap-1 bg-slate-100 p-1 border border-slate-300 text-[10px] font-mono shrink-0">
            {[1, 5, 10, 30, 60, 120].map((spd) => (
              <button
                key={spd}
                onClick={() => onSetSimSpeed(spd)}
                className={`px-2 py-0.5 transition-all cursor-pointer font-black ${
                  simSpeedMultiplier === spd
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {spd === 1 ? '1x (실제속도)' : `${spd}x`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. CATEGORY FILTER TAB BAR */}
      <CategoryFilterBar
        selectedCategory={categoryFilter}
        onSelectCategory={(cat) => onCategoryFilterChange?.(cat)}
      />
    </div>
  );
};

export default OfflineMapView;
