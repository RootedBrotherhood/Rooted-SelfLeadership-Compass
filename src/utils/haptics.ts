/**
 * Web Haptic Feedback Utilities for Rooted
 * 
 * Provides tactile physical feedback inspired by Things 3 and iOS native apps
 * using the standard Navigator Vibration API with graceful fallback on unsupported devices.
 */

function isVibrationSupported(): boolean {
  return typeof navigator !== 'undefined' && 'vibrate' in navigator && typeof navigator.vibrate === 'function';
}

/**
 * Trigger a lightweight crisp tap feedback (8-10ms)
 * Ideal for tab switches, mode toggles, button clicks
 */
export function hapticTap(): void {
  if (isVibrationSupported()) {
    try {
      navigator.vibrate(8);
    } catch {
      // Ignore vibration errors if blocked by browser policy
    }
  }
}

/**
 * Trigger an ultra-light selection tick (5-6ms)
 * Ideal for accordion opens, rule disclosures, filter changes
 */
export function hapticSelection(): void {
  if (isVibrationSupported()) {
    try {
      navigator.vibrate(6);
    } catch {
      // Ignore vibration errors
    }
  }
}

/**
 * Trigger a rewarding double-pulse tactile feedback
 * Ideal for marking a habit complete, checking off the daily anchor step
 */
export function hapticSuccess(): void {
  if (isVibrationSupported()) {
    try {
      navigator.vibrate([12, 45, 20]);
    } catch {
      // Ignore vibration errors
    }
  }
}

/**
 * Trigger a celebratory multi-pulse vibration pattern
 * Ideal for finishing all daily habits, leveling up in Day 0-10, or completing Day Reset
 */
export function hapticLevelUp(): void {
  if (isVibrationSupported()) {
    try {
      navigator.vibrate([20, 50, 30, 50, 45]);
    } catch {
      // Ignore vibration errors
    }
  }
}

/**
 * Trigger a subtle warning pulse pattern
 * Ideal for resets, deletes, or timer warnings
 */
export function hapticWarning(): void {
  if (isVibrationSupported()) {
    try {
      navigator.vibrate([30, 50, 30]);
    } catch {
      // Ignore vibration errors
    }
  }
}
