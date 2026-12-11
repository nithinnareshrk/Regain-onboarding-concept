const HEARTBEAT_PATTERN = [40, 80, 40, 400, 40, 80, 40];
const LOCK_TAP_PULSE = [14];
const RELIEF_CALM_PULSE = [24];

function vibrateSafely(pattern: number | number[]): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore on unsupported browsers
  }
}

/** Single heartbeat pattern once at Screen 8 (never for under3). */
export function triggerConcernHeartbeat(): void {
  vibrateSafely(HEARTBEAT_PATTERN);
}

/** Light tap haptic on each app lock at Screen 14. */
export function triggerLockTapHaptic(): void {
  vibrateSafely(LOCK_TAP_PULSE);
}

/** Single calming pulse haptic when shield activates at Screen 15. */
export function triggerReliefPulse(): void {
  vibrateSafely(RELIEF_CALM_PULSE);
}
