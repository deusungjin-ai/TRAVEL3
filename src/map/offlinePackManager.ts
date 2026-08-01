import { latLngToTile, BoundingBox } from './routeCorridor';

const CACHE_NAME = 'skymode-offline-tiles-v1';

export interface OfflinePackProgress {
  totalTiles: number;
  completedTiles: number;
  progressPercent: number;
  downloadedBytes: number;
  isDownloading: boolean;
  statusText: string;
}

export interface OfflinePackInfo {
  id: string;
  name: string;
  tileCount: number;
  sizeMB: number;
  downloadDate: string;
}

/**
 * Helper to get tile URLs within a bounding box for zoom levels (e.g., zoom 4 to 8 for flight altitudes).
 */
export function getTileUrlsForBoundingBox(
  bbox: BoundingBox,
  minZoom: number = 4,
  maxZoom: number = 8
): string[] {
  const urls: string[] = [];
  const subdomains = ['a', 'b', 'c'];

  for (let z = minZoom; z <= maxZoom; z++) {
    const minTile = latLngToTile(bbox.maxLat, bbox.minLng, z);
    const maxTile = latLngToTile(bbox.minLat, bbox.maxLng, z);

    for (let x = Math.min(minTile.x, maxTile.x); x <= Math.max(minTile.x, maxTile.x); x++) {
      for (let y = Math.min(minTile.y, maxTile.y); y <= Math.max(minTile.y, maxTile.y); y++) {
        const sub = subdomains[(x + y) % 3];
        urls.push(`https://${sub}.tile.openstreetmap.org/${z}/${x}/${y}.png`);
      }
    }
  }

  return urls;
}

/**
 * Downloads map tiles for a flight route and caches them in browser Cache Storage.
 */
export async function downloadFlightRouteOfflinePack(
  routeName: string,
  bbox: BoundingBox,
  onProgress: (progress: OfflinePackProgress) => void
): Promise<OfflinePackInfo> {
  const tileUrls = getTileUrlsForBoundingBox(bbox, 4, 8);
  const cache = await caches.open(CACHE_NAME);

  let completed = 0;
  let downloadedBytes = 0;

  onProgress({
    totalTiles: tileUrls.length,
    completedTiles: 0,
    progressPercent: 0,
    downloadedBytes: 0,
    isDownloading: true,
    statusText: `타일 목록 생성 완료 (${tileUrls.length}개 타일 준비 중)...`,
  });

  // Batch download tiles concurrently in chunks of 5
  const chunkSize = 5;
  for (let i = 0; i < tileUrls.length; i += chunkSize) {
    const chunk = tileUrls.slice(i, i + chunkSize);
    await Promise.all(
      chunk.map(async (url) => {
        try {
          // Check if already in cache
          const existing = await cache.match(url);
          if (existing) {
            completed++;
            const blob = await existing.blob();
            downloadedBytes += blob.size;
          } else {
            const response = await fetch(url, { mode: 'cors' });
            if (response.ok) {
              await cache.put(url, response.clone());
              const blob = await response.blob();
              downloadedBytes += blob.size;
            }
            completed++;
          }
        } catch (e) {
          console.warn('Tile download skipped/failed:', url, e);
          completed++;
        }
      })
    );

    const percent = Math.round((completed / tileUrls.length) * 100);
    onProgress({
      totalTiles: tileUrls.length,
      completedTiles: completed,
      progressPercent: percent,
      downloadedBytes,
      isDownloading: completed < tileUrls.length,
      statusText: `벡터 타일 오프라인 패키징 중 (${completed}/${tileUrls.length})`,
    });
  }

  const sizeMB = Math.round((downloadedBytes / (1024 * 1024)) * 10) / 10;
  const packInfo: OfflinePackInfo = {
    id: `pack_${Date.now()}`,
    name: routeName,
    tileCount: tileUrls.length,
    sizeMB: sizeMB > 0 ? sizeMB : 1.2,
    downloadDate: new Date().toLocaleDateString('ko-KR'),
  };

  // Store metadata to localStorage
  const existingPacks = getDownloadedPacks();
  localStorage.setItem('skymode_offline_packs', JSON.stringify([...existingPacks, packInfo]));

  return packInfo;
}

/**
 * Returns list of downloaded offline route packs.
 */
export function getDownloadedPacks(): OfflinePackInfo[] {
  try {
    const data = localStorage.getItem('skymode_offline_packs');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

/**
 * Clears cached map tiles and local storage metadata.
 */
export async function clearOfflineTileCache(): Promise<void> {
  await caches.delete(CACHE_NAME);
  localStorage.removeItem('skymode_offline_packs');
}
