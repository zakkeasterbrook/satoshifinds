export type AnalyticsConsent = "granted" | "denied" | null;
export type GrowthMeasurement = { name: string; properties: Record<string, string> };
export type GoogleAnalyticsClient = {
  getConsent(): AnalyticsConsent;
  isBlocked(): boolean;
  setConsent(choice: Exclude<AnalyticsConsent, null>): AnalyticsConsent;
  syncConsent(): AnalyticsConsent;
  pageView(pathname: string): boolean;
  track(measurement: GrowthMeasurement, pathname: string): boolean;
};
export const ANALYTICS_CONSENT_KEY: string;
export function validMeasurementId(value: unknown): boolean;
export function analyticsUrl(value: string, base?: string): string;
export function googleEventForMeasurement(measurement: GrowthMeasurement): GrowthMeasurement | null;
export function createGoogleAnalytics(measurementId: string, browser: Window): GoogleAnalyticsClient;
