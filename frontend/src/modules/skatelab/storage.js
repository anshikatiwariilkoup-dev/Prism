/**
 * Skate Lab Local Storage Helper
 * Key: 'prism_skatelab_v1'
 * Manages persistence for trials, achievements, predictions, and mission completion.
 */

const STORAGE_KEY = 'prism_skatelab_v1';

export const DEFAULT_STORAGE_STATE = {
  trials: [],
  achievements: [],
  prediction: null,
  missionsCompleted: [],
  challengeAttempts: 0,
  challengeCompleted: false,
};

/**
 * Load user progress from localStorage.
 * Returns default schema if no data exists or parsing fails.
 */
export function loadProgress() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { ...DEFAULT_STORAGE_STATE };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_STORAGE_STATE };
    }
    const parsed = JSON.parse(raw);
    return {
      trials: Array.isArray(parsed.trials) ? parsed.trials : [],
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      prediction: parsed.prediction || null,
      missionsCompleted: Array.isArray(parsed.missionsCompleted) ? parsed.missionsCompleted : [],
      challengeAttempts: typeof parsed.challengeAttempts === 'number' ? parsed.challengeAttempts : 0,
      challengeCompleted: Boolean(parsed.challengeCompleted),
    };
  } catch (err) {
    console.warn('[SkateLab storage] Error loading progress:', err);
    return { ...DEFAULT_STORAGE_STATE };
  }
}

/**
 * Merge updates into existing saved data and persist to localStorage.
 * @param {Partial<typeof DEFAULT_STORAGE_STATE>} updates
 */
export function saveProgress(updates) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { ...DEFAULT_STORAGE_STATE, ...updates };
  }

  try {
    const current = loadProgress();
    const merged = {
      ...current,
      ...updates,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    return merged;
  } catch (err) {
    console.error('[SkateLab storage] Error saving progress:', err);
    return { ...DEFAULT_STORAGE_STATE, ...updates };
  }
}

/**
 * Clear Skate Lab saved data from localStorage.
 */
export function clearProgress() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error('[SkateLab storage] Error clearing progress:', err);
  }
}
