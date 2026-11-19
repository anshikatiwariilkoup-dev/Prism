// Utility: format time display
export function formatTime(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

// Utility: lerp
export function lerp(a, b, t) {
  return a + (b - a) * t
}

// Utility: clamp
export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val))
}

// Utility: distance 2D
export function dist2D(a, b) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.z - b.z) ** 2)
}

// Utility: random int
export function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}
