/**
 * Campus presence design notes for later implementation.
 *
 * Mobile OS limits:
 * - Foreground location can support an explicit check-in while the app is open.
 * - Background location and geofencing require OS permission, and both can be denied or paused.
 * - GPS is unreliable indoors, so PeerMe must not treat coordinates as proof of a seat.
 *
 * Planned signals, combined rather than trusted alone:
 * - Manual or QR check-in at campus entry points
 * - Optional geofence around the campus boundary
 * - Optional Wi-Fi / network hints where the OS exposes them
 * - Automatic check-out after a timeout or a confirmed exit
 *
 * Phase 1 does not start background tracking.
 */
export const CAMPUS_PRESENCE_STRATEGY = {
  foregroundCheckIn: true,
  qrVerification: true,
  geofenceWhenPermitted: true,
  indoorGpsReliance: false,
  backgroundTrackingEnabled: false,
} as const;
