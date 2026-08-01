export interface ProgressCalculationResult {
  progressRatio: number; // 0 to 1
  elapsedMs: number;
  remainingMs: number;
  isCompleted: boolean;
}

/**
 * Calculates live flight progress using UTC epoch departure time
 */
export function calculateLiveProgress(
  departureUtcMs: number,
  totalDurationMs: number,
  nowUtcMs: number = Date.now()
): ProgressCalculationResult {
  if (totalDurationMs <= 0) {
    return { progressRatio: 0, elapsedMs: 0, remainingMs: 0, isCompleted: false };
  }

  const elapsedMs = nowUtcMs - departureUtcMs;
  const rawRatio = elapsedMs / totalDurationMs;
  const progressRatio = Math.max(0, Math.min(1, rawRatio));
  const remainingMs = Math.max(0, totalDurationMs - elapsedMs);

  return {
    progressRatio,
    elapsedMs: Math.max(0, elapsedMs),
    remainingMs,
    isCompleted: progressRatio >= 1,
  };
}

/**
 * Creates an updated departure time when the user clicks "Depart Now" (지금 이륙했음)
 */
export function createDepartNowUtcMs(): number {
  return Date.now();
}
