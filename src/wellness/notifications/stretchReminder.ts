/**
 * Local Stretch Reminder Interval Scheduler
 * Sends local web notification / in-app alert prompt every configured interval (e.g., 60m, 120m)
 */

const REMINDER_STORAGE_KEY = 'skymode_stretch_reminder_interval';
let activeIntervalTimer: ReturnType<typeof setInterval> | null = null;

export interface StretchReminderConfig {
  intervalMinutes: number; // 0 = off, 60 = 1 hr, 120 = 2 hr
  liveOnly: boolean;
}

export function getSavedReminderConfig(): StretchReminderConfig {
  try {
    const saved = localStorage.getItem(REMINDER_STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
    // default
  }
  return { intervalMinutes: 0, liveOnly: false };
}

export function saveReminderConfig(config: StretchReminderConfig) {
  try {
    localStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore
  }
}

export function requestNotificationPermission(): Promise<boolean> {
  if (typeof window !== 'undefined' && 'Notification' in window) {
    return Notification.requestPermission().then((perm) => perm === 'granted');
  }
  return Promise.resolve(false);
}

export function startStretchReminder(
  config: StretchReminderConfig,
  onTriggerPrompt: (msg: string) => void
) {
  if (activeIntervalTimer) {
    clearInterval(activeIntervalTimer);
    activeIntervalTimer = null;
  }

  saveReminderConfig(config);

  if (config.intervalMinutes <= 0) return;

  const ms = config.intervalMinutes * 60 * 1000;

  activeIntervalTimer = setInterval(() => {
    const msg = '✈️ 기내 가벼운 몸풀기 시간입니다! 장시간 착석 피로를 풀기 위해 1분 좌석 스트레칭을 시작해보세요.';

    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification('스카이모드 좌석 스트레칭 알림', {
          body: msg,
          icon: '/favicon.ico',
        });
      } catch {
        // fallback
      }
    }

    onTriggerPrompt(msg);
  }, ms);
}

export function stopStretchReminder() {
  if (activeIntervalTimer) {
    clearInterval(activeIntervalTimer);
    activeIntervalTimer = null;
  }
  saveReminderConfig({ intervalMinutes: 0, liveOnly: false });
}
