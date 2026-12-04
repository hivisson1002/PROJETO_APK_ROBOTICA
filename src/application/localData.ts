export type GuideNavigationMode = "buttons" | "gestures";

export interface Settings {
  sound: boolean;
  captions: boolean;
  navigation: GuideNavigationMode;
}

interface ActivityStatus {
  expired: boolean;
  expiresAt: number | null;
}

export interface LocalDataRepository {
  loadSettings(): Promise<Settings>;
  saveSettings(settings: Settings): Promise<void>;
  checkActivity(now: number, recordActivity: boolean): Promise<ActivityStatus>;
}

export const defaultSettings: Settings = { sound: true, captions: true, navigation: "buttons" };
const inactivityMs = 50 * 60 * 1000;

export function evaluateLocalDataActivity(
  lastActivity: number | undefined,
  now: number,
  recordActivity: boolean,
): ActivityStatus {
  const previousExpiry = lastActivity === undefined ? null : lastActivity + inactivityMs;
  const expired = previousExpiry !== null && now >= previousExpiry;
  const expiresAt = recordActivity ? now + inactivityMs : expired ? null : previousExpiry;
  return { expired, expiresAt };
}
