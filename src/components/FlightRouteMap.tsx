import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { Airport } from '../types';
import { generateGreatCircleWaypoints } from '../navigation/greatCircle';
import { calculateBearing, get16CardinalKorean } from '../navigation/compass';
import { calculateHaversineDistance } from '../navigation/haversine';
import { MapPin, Plus, Minus, RotateCcw, Layers, Plane } from 'lucide-react';

interface FlightRouteMapProps {
  origin: Airport;
  destination: Airport;
  flightNumber?: string;
  aircraftName?: string;
}

export const FlightRouteMap: React.FC<FlightRouteMapProps> = ({
  origin,
  destination,
  flightNumber = 'KE703',
  aircraftName,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const tileCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());

  const [mapStyle, setMapStyle] = useState<'standard' | 'satellite' | 'dark'>('standard');
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Calculate Distance & Bearing
  const distanceKm = Math.round(
    calculateHaversineDistance(origin.lat, origin.lng, destination.lat, destination.lng)
  );
  const initialBearing = Math.round(
    calculateBearing(origin.lat, origin.lng, destination.lat, destination.lng)
  );
  const cardinalDirection = get16CardinalKorean(initialBearing);

  // Auto-compute fit bounds zoom and center with anti-meridian / 180th meridian wrapping fix
  const computeFitBounds = useCallback(() => {
    let lngDiff = destination.lng - origin.lng;
    while (lngDiff > 180) lngDiff -= 360;
    while (lngDiff < -180) lngDiff += 360;

    let midLng = origin.lng + lngDiff / 2;
    while (midLng > 180) midLng -= 360;
    while (midLng < -180) midLng += 360;

    const midLat = (origin.lat + destination.lat) / 2;
    const latDiff = Math.abs(origin.lat - destination.lat);
    const maxDiff = Math.max(latDiff, Math.abs(lngDiff));

    let autoZoom = 5;
    if (maxDiff > 80) autoZoom = 2;
    else if (maxDiff > 40) autoZoom = 3;
    else if (maxDiff > 20) autoZoom = 4;
    else if (maxDiff > 8) autoZoom = 5;
    else if (maxDiff > 3) autoZoom = 6;
    else if (maxDiff > 1) autoZoom = 7;
    else autoZoom = 8;

    return { centerLat: midLat, centerLng: midLng, zoom: autoZoom };
  }, [origin.lat, origin.lng, destination.lat, destination.lng]);

  const [mapState, setMapState] = useState(() => computeFitBounds());
  const [, setRedrawTrigger] = useState(0);

  // Reset view when airports change
  useEffect(() => {
    setMapState(computeFitBounds());
  }, [computeFitBounds]);

  // Recenter handler
  const handleRecenter = () => {
    setMapState(computeFitBounds());
  };

  // Unwrapped reference center longitude to prevent wrapping discontinuities when rendering continuous routes
  const refCenterLng = useMemo(() => {
    let delta = mapState.centerLng - origin.lng;
    while (delta > 180) delta -= 360;
    while (delta < -180) delta += 360;
    return origin.lng + delta;
  }, [mapState.centerLng, origin.lng]);

  // Convert lat/lng to tile pixel coordinates
  const latLngToTileXY = (lat: number, lng: number, z: number) => {
    const n = Math.pow(2, z);
    const x = ((lng + 180) / 360) * n;
    const clampedLat = Math.max(-85, Math.min(85, lat));
    const latRad = (clampedLat * Math.PI) / 180;
    const y = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
    return { x, y };
  };

  // Convert lat/lng to screen pixel coordinates
  const latLngToScreen = useCallback(
    (lat: number, lng: number, width: number, height: number, isUnwrapped: boolean = false) => {
      let deltaLng: number;
      if (isUnwrapped) {
        deltaLng = lng - refCenterLng;
      } else {
        deltaLng = lng - mapState.centerLng;
        while (deltaLng > 180) deltaLng -= 360;
        while (deltaLng < -180) deltaLng += 360;
      }

      const n = Math.pow(2, mapState.zoom);
      const targetTileX_rel = (deltaLng / 360) * n;

      const clampedLat = Math.max(-85, Math.min(85, lat));
      const latRad = (clampedLat * Math.PI) / 180;
      const targetTileY = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;

      const clampedCenterLat = Math.max(-85, Math.min(85, mapState.centerLat));
      const centerLatRad = (clampedCenterLat * Math.PI) / 180;
      const centerTileY = ((1 - Math.log(Math.tan(centerLatRad) + 1 / Math.cos(centerLatRad)) / Math.PI) / 2) * n;

      const screenX = width / 2 + targetTileX_rel * 256;
      const screenY = height / 2 + (targetTileY - centerTileY) * 256;

      return { x: screenX, y: screenY };
    },
    [mapState.zoom, mapState.centerLat, mapState.centerLng, refCenterLng]
  );

  // Screen to lat/lng
  const screenToLatLng = (screenX: number, screenY: number, width: number, height: number) => {
    const n = Math.pow(2, mapState.zoom);
    const clampedCenterLat = Math.max(-85, Math.min(85, mapState.centerLat));
    const centerLatRad = (clampedCenterLat * Math.PI) / 180;
    const centerTileY = ((1 - Math.log(Math.tan(centerLatRad) + 1 / Math.cos(centerLatRad)) / Math.PI) / 2) * n;

    const targetTileX_rel = (screenX - width / 2) / 256;
    const targetTileY = centerTileY + (screenY - height / 2) / 256;

    let deltaLng = (targetTileX_rel / n) * 360;
    let newLng = mapState.centerLng + deltaLng;
    while (newLng > 180) newLng -= 360;
    while (newLng < -180) newLng += 360;

    const latRad = Math.atan(Math.sinh(Math.PI * (1 - (2 * targetTileY) / n)));
    const newLat = Math.max(-85, Math.min(85, (latRad * 180) / Math.PI));

    return { lat: newLat, lng: newLng };
  };

  // Great Circle Route points (continuously unwrapped)
  const routeWaypoints = useMemo(() => {
    return generateGreatCircleWaypoints(
      origin.lat,
      origin.lng,
      destination.lat,
      destination.lng,
      60
    );
  }, [origin.lat, origin.lng, destination.lat, destination.lng]);

  // Render Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Background color
    ctx.fillStyle = mapStyle === 'standard' ? '#e2e8f0' : mapStyle === 'satellite' ? '#0b1d2e' : '#0f172a';
    ctx.fillRect(0, 0, width, height);

    // Render Map Tiles
    const currentZ = Math.floor(mapState.zoom);
    const n = Math.pow(2, currentZ);
    const { x: centerTileX, y: centerTileY } = latLngToTileXY(
      mapState.centerLat,
      mapState.centerLng,
      currentZ
    );

    const tilesAcross = Math.ceil(width / 256) + 2;
    const tilesDown = Math.ceil(height / 256) + 2;

    const startTileX = Math.floor(centerTileX - tilesAcross / 2);
    const startTileY = Math.floor(centerTileY - tilesDown / 2);

    for (let tx = startTileX; tx < startTileX + tilesAcross; tx++) {
      for (let ty = startTileY; ty < startTileY + tilesDown; ty++) {
        const normX = ((tx % n) + n) % n;
        if (ty < 0 || ty >= n) continue;

        let sub = ['a', 'b', 'c'][(normX + ty) % 3];
        let tileUrl = `https://${sub}.tile.openstreetmap.org/${currentZ}/${normX}/${ty}.png`;
        if (mapStyle === 'satellite') {
          tileUrl = `https://${sub}.basemaps.cartocdn.com/rastertiles/voyager/${currentZ}/${normX}/${ty}.png`;
        } else if (mapStyle === 'dark') {
          tileUrl = `https://${sub}.basemaps.cartocdn.com/dark_all/${currentZ}/${normX}/${ty}.png`;
        }

        const screenX = width / 2 + (tx - centerTileX) * 256;
        const screenY = height / 2 + (ty - centerTileY) * 256;

        let cachedImg = tileCacheRef.current.get(tileUrl);
        if (cachedImg && cachedImg.complete && cachedImg.naturalWidth !== 0) {
          ctx.drawImage(cachedImg, screenX, screenY, 256, 256);
        } else {
          // Placeholder grid box
          ctx.strokeStyle = mapStyle === 'standard' ? '#cbd5e1' : '#1e293b';
          ctx.lineWidth = 1;
          ctx.strokeRect(screenX, screenY, 256, 256);

          if (!cachedImg) {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.src = tileUrl;
            img.onload = () => {
              tileCacheRef.current.set(tileUrl, img);
              requestAnimationFrame(() => {
                if (canvasRef.current) {
                  // Trigger smooth canvas redraw request without heavy React state updates
                  setRedrawTrigger((prev) => prev + 1);
                }
              });
            };
          }
        }
      }
    }

    // Draw Great Circle Flight Line
    if (routeWaypoints.length > 1) {
      ctx.save();

      // Outer glow line
      ctx.beginPath();
      const firstPt = latLngToScreen(routeWaypoints[0].lat, routeWaypoints[0].lng, width, height, true);
      ctx.moveTo(firstPt.x, firstPt.y);

      for (let i = 1; i < routeWaypoints.length; i++) {
        const pt = latLngToScreen(routeWaypoints[i].lat, routeWaypoints[i].lng, width, height, true);
        ctx.lineTo(pt.x, pt.y);
      }

      ctx.strokeStyle = mapStyle === 'dark' ? '#3b82f6' : '#2563eb';
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.shadowColor = 'rgba(37, 99, 235, 0.6)';
      ctx.shadowBlur = 10;
      ctx.stroke();

      // Inner solid thin core
      ctx.beginPath();
      ctx.moveTo(firstPt.x, firstPt.y);
      for (let i = 1; i < routeWaypoints.length; i++) {
        const pt = latLngToScreen(routeWaypoints[i].lat, routeWaypoints[i].lng, width, height, true);
        ctx.lineTo(pt.x, pt.y);
      }
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([]);
      ctx.shadowBlur = 0;
      ctx.stroke();

      ctx.restore();
    }

    // Draw Midpoint Airplane Icon
    const midIdx = Math.floor(routeWaypoints.length / 2);
    if (routeWaypoints[midIdx]) {
      const planePt = latLngToScreen(
        routeWaypoints[midIdx].lat,
        routeWaypoints[midIdx].lng,
        width,
        height,
        true
      );

      const planeBearing = routeWaypoints[midIdx].bearingToNext ?? initialBearing;

      ctx.save();
      ctx.translate(planePt.x, planePt.y);
      // Convert bearing to radians (-90deg offset for standard SVG top-pointing icon)
      const bearingRad = ((planeBearing - 90) * Math.PI) / 180;
      ctx.rotate(bearingRad);

      // Airplane Circle Container
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Simple Plane shape
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(-4, -6);
      ctx.lineTo(-1, 0);
      ctx.lineTo(-4, 6);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    // Function to draw Airport Marker Badges
    const drawAirportMarker = (
      lat: number,
      lng: number,
      iata: string,
      cityName: string,
      type: 'ORIGIN' | 'DEST'
    ) => {
      const isOrigin = type === 'ORIGIN';
      const unwrappedLng = isOrigin
        ? routeWaypoints[0].lng
        : routeWaypoints[routeWaypoints.length - 1].lng;

      const pt = latLngToScreen(lat, unwrappedLng, width, height, true);

      ctx.save();

      // Pin Dot
      ctx.fillStyle = isOrigin ? '#16a34a' : '#dc2626';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Pulse ring
      ctx.strokeStyle = isOrigin ? 'rgba(22, 163, 74, 0.5)' : 'rgba(220, 38, 38, 0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 12, 0, Math.PI * 2);
      ctx.stroke();

      // Label Box
      ctx.font = '900 11px monospace';
      const iataWidth = ctx.measureText(iata).width;
      ctx.font = '700 9px sans-serif';
      const cityWidth = ctx.measureText(cityName).width;

      const badgeWidth = Math.max(iataWidth, cityWidth) + 16;
      const badgeHeight = 28;

      const badgeX = pt.x - badgeWidth / 2;
      const badgeY = pt.y - 42;

      // Drop Shadow
      ctx.shadowColor = 'rgba(0,0,0,0.3)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 2;

      // Badge BG
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(badgeX, badgeY, badgeWidth, badgeHeight, 6);
      ctx.fill();

      ctx.strokeStyle = isOrigin ? '#22c55e' : '#ef4444';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Text inside Badge
      ctx.shadowColor = 'transparent';

      // Type label tag
      ctx.fillStyle = isOrigin ? '#4ade80' : '#f87171';
      ctx.font = '900 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(iata, pt.x, badgeY + 12);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 8px sans-serif';
      ctx.fillText(cityName, pt.x, badgeY + 22);

      ctx.restore();
    };

    // Draw Origin & Destination Markers
    drawAirportMarker(origin.lat, origin.lng, origin.iata, origin.city, 'ORIGIN');
    drawAirportMarker(
      destination.lat,
      destination.lng,
      destination.iata,
      destination.city,
      'DEST'
    );
  }, [
    mapState,
    mapStyle,
    origin,
    destination,
    routeWaypoints,
    initialBearing,
    latLngToScreen,
  ]);

  // Drag pan handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !containerRef.current) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    setDragStart({ x: e.clientX, y: e.clientY });

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const newCenter = screenToLatLng(width / 2 - dx, height / 2 - dy, width, height);
    setMapState((prev) => ({
      ...prev,
      centerLat: newCenter.lat,
      centerLng: newCenter.lng,
    }));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch drag handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1 || !containerRef.current) return;
    const touch = e.touches[0];
    const dx = touch.clientX - dragStart.x;
    const dy = touch.clientY - dragStart.y;
    setDragStart({ x: touch.clientX, y: touch.clientY });

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const newCenter = screenToLatLng(width / 2 - dx, height / 2 - dy, width, height);
    setMapState((prev) => ({
      ...prev,
      centerLat: newCenter.lat,
      centerLng: newCenter.lng,
    }));
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  return (
    <div className="bg-zinc-950 border-2 border-zinc-800 rounded-3xl overflow-hidden shadow-xl relative text-white">
      {/* Map Canvas Stage */}
      <div
        ref={containerRef}
        className="w-full h-64 sm:h-80 md:h-96 relative cursor-grab active:cursor-grabbing overflow-hidden touch-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <canvas ref={canvasRef} className="w-full h-full block" />

        {/* Floating Overlay Controls & Route Badge Bottom Right */}
        <div className="absolute bottom-3 right-3 flex flex-col items-end gap-1.5 z-10">
          {/* Map Controls */}
          <div className="flex items-center gap-1 bg-zinc-950/90 backdrop-blur-md p-1 rounded-xl border border-zinc-700/80 shadow-lg text-white">
            <button
              type="button"
              onClick={() =>
                setMapStyle((s) => (s === 'standard' ? 'satellite' : s === 'satellite' ? 'dark' : 'standard'))
              }
              title="지도 스타일 변경"
              className="p-1.5 bg-zinc-800 hover:bg-zinc-700 active:scale-95 text-zinc-200 rounded-lg transition-all cursor-pointer border border-zinc-700 flex items-center gap-1"
            >
              <Layers className="w-4 h-4 text-amber-400" />
            </button>

            <div className="flex items-center bg-zinc-800 rounded-lg border border-zinc-700 p-0.5">
              <button
                type="button"
                onClick={() => setMapState((p) => ({ ...p, zoom: Math.max(p.zoom - 1, 2) }))}
                className="p-1.5 text-zinc-300 hover:text-white rounded hover:bg-zinc-700 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono font-bold px-1.5 text-zinc-300">
                z{Math.floor(mapState.zoom)}
              </span>
              <button
                type="button"
                onClick={() => setMapState((p) => ({ ...p, zoom: Math.min(p.zoom + 1, 10) }))}
                className="p-1.5 text-zinc-300 hover:text-white rounded hover:bg-zinc-700 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Route Badge */}
          <div className="bg-black/85 backdrop-blur-md px-3 py-1 rounded-lg border border-zinc-700 text-xs font-mono text-zinc-300 shadow-lg tracking-wider font-semibold">
            FLIGHT PATH ROUTE
          </div>
        </div>
      </div>
    </div>
  );
};
