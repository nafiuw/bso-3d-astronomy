/* Copyright Nafiuw Ebna Nebir */
/* Local browser storage for student progress, quiz scores, badges, and accessibility settings. */

const STORAGE_KEY = "bso_s4_astro_3d_state_v1";

const DEFAULT_STATE = {
  visitedLabs: [],
  quizScores: {},
  badges: [],
  challengeBestScore: 0,
  settings: {
    reducedMotion: false,
    lowPerformance: false,
    vrReferenceSpace: "local-floor"
  },
  tour: {
    active: false,
    stepIndex: 0
  }
};

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const state = structuredClone(DEFAULT_STATE);
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        state.settings.reducedMotion = true;
      }
      return state;
    }
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) },
      tour: { ...DEFAULT_STATE.tour, ...(parsed.tour || {}) }
    };
  } catch (err) {
    console.warn("Local storage unavailable, using session defaults.", err);
    return structuredClone(DEFAULT_STATE);
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn("Unable to persist state to localStorage.", err);
  }
}

export function markLabVisited(labId) {
  const state = loadState();
  if (!state.visitedLabs.includes(labId)) {
    state.visitedLabs.push(labId);
    saveState(state);
  }
  return state;
}

export function recordLabQuizResult(labId, correctCount, totalCount) {
  const state = loadState();
  const pct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  const prev = state.quizScores[labId] || { bestPct: 0, attempts: 0 };
  state.quizScores[labId] = {
    bestPct: Math.max(prev.bestPct, pct),
    lastPct: pct,
    attempts: prev.attempts + 1
  };

  const badgeMap = {
    spectrum: "spectrum-explorer",
    spectroscopy: "spectroscopy-analyst",
    "disk-gravity": "gravity-architect",
    "earth-vr": "earth-vr-commander"
  };

  if (pct >= 75 && badgeMap[labId] && !state.badges.includes(badgeMap[labId])) {
    state.badges.push(badgeMap[labId]);
  }

  const allFour = ["spectrum-explorer", "spectroscopy-analyst", "gravity-architect", "earth-vr-commander"];
  if (
    allFour.every((b) => state.badges.includes(b)) &&
    state.challengeBestScore >= 75 &&
    !state.badges.includes("bso-finalist")
  ) {
    state.badges.push("bso-finalist");
  }

  saveState(state);
  return state;
}

export function recordChallengeScore(pct) {
  const state = loadState();
  state.challengeBestScore = Math.max(state.challengeBestScore || 0, pct);
  const allFour = ["spectrum-explorer", "spectroscopy-analyst", "gravity-architect", "earth-vr-commander"];
  if (
    allFour.every((b) => state.badges.includes(b)) &&
    state.challengeBestScore >= 75 &&
    !state.badges.includes("bso-finalist")
  ) {
    state.badges.push("bso-finalist");
  }
  saveState(state);
  return state;
}

export function updateSettings(partial) {
  const state = loadState();
  state.settings = { ...state.settings, ...partial };
  saveState(state);
  return state;
}

export function updateTour(partial) {
  const state = loadState();
  state.tour = { ...state.tour, ...partial };
  saveState(state);
  return state;
}

export function resetProgress() {
  const state = loadState();
  const fresh = structuredClone(DEFAULT_STATE);
  fresh.settings = state.settings;
  saveState(fresh);
  return fresh;
}
