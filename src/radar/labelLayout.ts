import { LandmarkWithDistance, ClusteredLandmarkGroup } from '../types';
import { get16CardinalKorean } from '../navigation/compass';

const MIN_ANGULAR_GAP_DEG = 10; // Minimum gap between adjacent labels in degrees
const MAX_INDIVIDUAL_DISPLAY = 8; // Maximum individual labels before clustering remaining

export interface ProcessedRadarLabels {
  individualLandmarks: LandmarkWithDistance[];
  clusters: ClusteredLandmarkGroup[];
}

/**
 * Applies Radial Label Relaxation to prevent overlapping landmark labels around the aircraft radar
 * Sorts by bearing, enforces minimum angular spacing, and clusters tightly packed landmarks
 */
export function processRadarLabels(
  landmarks: LandmarkWithDistance[]
): ProcessedRadarLabels {
  if (landmarks.length === 0) {
    return { individualLandmarks: [], clusters: [] };
  }

  // 1. Sort landmarks by bearing (0° -> 360°)
  const sorted = [...landmarks].sort((a, b) => a.bearing - b.bearing);

  // 2. Separate into individual candidates and dense clusters
  const individualLandmarks: LandmarkWithDistance[] = [];
  const clusters: ClusteredLandmarkGroup[] = [];

  // Group closely packed items (bearing difference < MIN_ANGULAR_GAP_DEG)
  let currentGroup: LandmarkWithDistance[] = [];

  for (let i = 0; i < sorted.length; i++) {
    const item = sorted[i];

    if (currentGroup.length === 0) {
      currentGroup.push(item);
    } else {
      const prev = currentGroup[currentGroup.length - 1];
      const angleDiff = (item.bearing - prev.bearing + 360) % 360;

      if (angleDiff < MIN_ANGULAR_GAP_DEG) {
        currentGroup.push(item);
      } else {
        // Finalize previous group
        processGroup(currentGroup, individualLandmarks, clusters);
        currentGroup = [item];
      }
    }
  }

  if (currentGroup.length > 0) {
    processGroup(currentGroup, individualLandmarks, clusters);
  }

  // 3. If total individual labels still exceed MAX_INDIVIDUAL_DISPLAY, keep closest N and cluster the rest
  if (individualLandmarks.length > MAX_INDIVIDUAL_DISPLAY) {
    individualLandmarks.sort((a, b) => a.distanceKm - b.distanceKm);
    const kept = individualLandmarks.slice(0, MAX_INDIVIDUAL_DISPLAY);
    const overflow = individualLandmarks.slice(MAX_INDIVIDUAL_DISPLAY);

    if (overflow.length > 0) {
      const avgBearing =
        overflow.reduce((acc, curr) => acc + curr.bearing, 0) / overflow.length;
      const avgDist =
        overflow.reduce((acc, curr) => acc + curr.distanceKm, 0) / overflow.length;

      clusters.push({
        id: 'overflow-cluster',
        count: overflow.length,
        centerBearing: Math.round(avgBearing),
        cardinalDirection: get16CardinalKorean(avgBearing),
        avgDistanceKm: Math.round(avgDist),
        landmarks: overflow,
      });
    }

    return {
      individualLandmarks: kept,
      clusters,
    };
  }

  return {
    individualLandmarks,
    clusters,
  };
}

function processGroup(
  group: LandmarkWithDistance[],
  individualAcc: LandmarkWithDistance[],
  clusterAcc: ClusteredLandmarkGroup[]
) {
  if (group.length === 1) {
    individualAcc.push({
      ...group[0],
      adjustedBearing: group[0].bearing,
      isClustered: false,
    });
  } else if (group.length === 2) {
    // Slight offset for pairs
    individualAcc.push({
      ...group[0],
      adjustedBearing: (group[0].bearing - MIN_ANGULAR_GAP_DEG / 2 + 360) % 360,
      isClustered: false,
    });
    individualAcc.push({
      ...group[1],
      adjustedBearing: (group[1].bearing + MIN_ANGULAR_GAP_DEG / 2) % 360,
      isClustered: false,
    });
  } else {
    // 3 or more dense items -> convert to cluster badge
    const avgBearing =
      group.reduce((acc, curr) => acc + curr.bearing, 0) / group.length;
    const avgDist =
      group.reduce((acc, curr) => acc + curr.distanceKm, 0) / group.length;

    clusterAcc.push({
      id: `cluster-${Math.round(avgBearing)}-${group.length}`,
      count: group.length,
      centerBearing: Math.round(avgBearing),
      cardinalDirection: get16CardinalKorean(avgBearing),
      avgDistanceKm: Math.round(avgDist),
      landmarks: group,
    });
  }
}
