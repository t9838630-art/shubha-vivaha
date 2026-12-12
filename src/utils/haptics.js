/**
 * Micro-interaction haptic pulse on supported mobile devices.
 */
export function triggerTapHaptic() {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    navigator.vibrate(8);
  }
}
