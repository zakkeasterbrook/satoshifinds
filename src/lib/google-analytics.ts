import { createGoogleAnalytics, validMeasurementId, type GoogleAnalyticsClient, type GrowthMeasurement } from "./google-analytics-core.mjs";

const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "";
let client: GoogleAnalyticsClient | null = null;

/** One client across route transitions and React effect remounts. No tag loads before consent. */
export function getGoogleAnalytics(): GoogleAnalyticsClient | null {
  if (process.env.NODE_ENV !== "production" || !validMeasurementId(measurementId) || typeof window === "undefined") return null;
  // Preview deployments and local builds must never contribute visits to the live property.
  if (!["www.satoshifinds.org", "satoshifinds.org"].includes(window.location.hostname)) return null;
  client ??= createGoogleAnalytics(measurementId, window);
  return client;
}

export function trackGoogleInteraction(measurement: GrowthMeasurement, pathname: string) {
  try {
    getGoogleAnalytics()?.track(measurement, pathname);
  } catch {
    // Analytics must never block a link or form.
  }
}
