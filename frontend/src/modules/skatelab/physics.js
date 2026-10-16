/**
 * Skate Lab Physics Engine
 * SRS-compliant physics calculations for friction, stopping distance, and deceleration.
 */

export const G = 9.81; // Acceleration due to gravity (m/s²)

export const SURFACES = {
  slippery: {
    mu: 0.05,
    label: 'Slippery Ice',
    color: '#A5F3FC',
    description: 'Smooth, polished ice with extremely low resistance.',
  },
  ordinary: {
    mu: 0.25,
    label: 'Ordinary Pavement',
    color: '#FDE68A',
    description: 'Standard asphalt or smooth concrete sidewalk.',
  },
  grippy: {
    mu: 0.55,
    label: 'Rough Grip Tape',
    color: '#6EE7B7',
    description: 'Coarse skateboard grip tape with high traction.',
  },
};

export const CHALLENGE = {
  targetDistance: 45, // Safety zone distance limit in metres
  initialSpeed: 12,   // Skater initial velocity in m/s
  markerLabel: 'Safety Zone',
};

/**
 * Calculate deceleration: a = μ * g (m/s²)
 * Note: Mass cancels out since normal force N = m*g and friction force f = μ*N = μ*m*g.
 * Deceleration a = f / m = μ * g.
 */
export function calcDecel(mu) {
  return mu * G;
}

/**
 * Calculate stopping distance: d = v0² / (2 * μ * g) (metres)
 */
export function calcDistance(v0, mu) {
  const decel = calcDecel(mu);
  if (decel <= 0) return Infinity;
  return (v0 * v0) / (2 * decel);
}

/**
 * Calculate stopping time: t = v0 / (μ * g) (seconds)
 */
export function calcStoppingTime(v0, mu) {
  const decel = calcDecel(mu);
  if (decel <= 0) return Infinity;
  return v0 / decel;
}

/**
 * Validate surface and initial speed inputs.
 * Speed range: 1–20 m/s.
 * @returns {{ valid: boolean, error: string | null }}
 */
export function validateInputs(surface, speed) {
  if (!surface || !SURFACES[surface]) {
    return { valid: false, error: 'Please choose a surface from the options.' };
  }
  const numSpeed = typeof speed === 'number' ? speed : parseFloat(speed);
  if (isNaN(numSpeed) || numSpeed < 1 || numSpeed > 20) {
    return { valid: false, error: 'Speed must be between 1 and 20 m/s.' };
  }
  return { valid: true, error: null };
}

/**
 * Deterministic achievement evaluation based on user evidence.
 * Rules:
 * - 'explorer': after first successful experiment (trials >= 1)
 * - 'persistent': after 3+ trials (trials >= 3)
 * - 'detective': after solving challenge (challengeCompleted === true)
 * - 'skate_master': after explorer + persistent + detective all earned
 *
 * @param {string[]} currentAchievements
 * @param {Array<object>} trials
 * @param {boolean} challengeCompleted
 * @returns {string[]} updated unique achievements list
 */
export function evaluateAchievements(currentAchievements = [], trials = [], challengeCompleted = false) {
  const set = new Set(currentAchievements);

  if (trials.length >= 1) {
    set.add('explorer');
  }
  if (trials.length >= 3) {
    set.add('persistent');
  }
  if (challengeCompleted) {
    set.add('detective');
  }
  if (set.has('explorer') && set.has('persistent') && set.has('detective')) {
    set.add('skate_master');
  }

  return Array.from(set);
}
