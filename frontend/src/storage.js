// Local storage progress management
const STORAGE_KEY = 'scienceAdventure_progress';

const defaultProgress = {
  playerName: 'Explorer',
  xp: 0,
  level: 1,
  coins: 0,
  discoveries: [],
  achievements: [],
  missions: {},
  accessories: [],
  currentWorld: 'skating',
  totalPlayTime: 0,
  firstVisit: true,
  settings: {
    sfx: true,
    music: true,
    quality: 'high',
  },
};

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultProgress };
    return { ...defaultProgress, ...JSON.parse(raw) };
  } catch {
    return { ...defaultProgress };
  }
}

export function saveProgress(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

export function resetProgress() {
  localStorage.removeItem(STORAGE_KEY);
}

export function addXP(progress, amount) {
  const xp = (progress.xp || 0) + amount;
  const level = Math.floor(xp / 100) + 1;
  return { ...progress, xp, level };
}

export function addDiscovery(progress, discoveryId) {
  if (progress.discoveries.includes(discoveryId)) return progress;
  return { ...progress, discoveries: [...progress.discoveries, discoveryId] };
}

export function completeMission(progress, worldId, missionId, stars = 3) {
  const missions = { ...progress.missions };
  if (!missions[worldId]) missions[worldId] = {};
  if (!missions[worldId][missionId] || missions[worldId][missionId].stars < stars) {
    missions[worldId][missionId] = { completed: true, stars, completedAt: Date.now() };
  }
  return { ...progress, missions };
}

export function unlockAchievement(progress, achievementId) {
  if (progress.achievements.includes(achievementId)) return progress;
  return { ...progress, achievements: [...progress.achievements, achievementId] };
}

export function getMissionStatus(progress, worldId, missionId) {
  return progress.missions?.[worldId]?.[missionId] || null;
}

export function getWorldProgress(progress, worldId) {
  const missions = progress.missions?.[worldId] || {};
  const completed = Object.values(missions).filter(m => m.completed).length;
  return { completed, total: 5 };
}
