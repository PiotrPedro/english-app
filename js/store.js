// Stan aplikacji zapisany w pamięci telefonu (localStorage).
const KEY = "english-app.v1";

const DEFAULTS = {
  progress: {},          // id karty -> {s, d, due, last, reps, lapses}
  lessons: [],           // lekcje dodane przez użytkownika
  days: {},              // "2026-11-28" -> {new, reviews, seconds, correct, wrong}
  settings: {
    newPerDay: 20,
    goalMinutes: 30,
    accent: "en-GB",
    rate: 0.95,
    autoSpeak: true,
    apiKey: "",
    model: "claude-opus-5-5",
    chatModel: "claude-opus-5-5",
    baseEnabled: true,   // czy dokładać nowe słowa z bazy
    minLevel: "B1",      // od jakiego poziomu dokładać nowe słowa z bazy
    grammarEnabled: true,
  },
  hidden: {},            // id -> true (karty wyłączone z nauki)
};

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULTS);
    const s = JSON.parse(raw);
    return { ...structuredClone(DEFAULTS), ...s, settings: { ...DEFAULTS.settings, ...(s.settings || {}) } };
  } catch {
    return structuredClone(DEFAULTS);
  }
}

let saveTimer = null;
export function save(now = false) {
  clearTimeout(saveTimer);
  const doSave = () => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn("Nie udało się zapisać", e); }
  };
  if (now) doSave(); else saveTimer = setTimeout(doSave, 300);
}
addEventListener("pagehide", () => save(true));
document.addEventListener("visibilitychange", () => { if (document.hidden) save(true); });

export const S = () => state;
export const settings = () => state.settings;

export function todayKey(t = Date.now()) {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function today() {
  const k = todayKey();
  if (!state.days[k]) state.days[k] = { new: 0, reviews: 0, seconds: 0, correct: 0, wrong: 0, xp: 0 };
  return state.days[k];
}

export function streak() {
  let n = 0;
  const d = new Date();
  // dzisiaj liczy się, jeśli już coś zrobiono; inaczej zaczynamy od wczoraj
  if (!(state.days[todayKey(d)]?.reviews > 0)) d.setDate(d.getDate() - 1);
  while (state.days[todayKey(d)]?.reviews > 0) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function totalXp() {
  return Object.values(state.days).reduce((a, d) => a + (d.xp || 0), 0);
}

export function exportData() {
  return JSON.stringify({ app: "english-app", version: 1, exported: new Date().toISOString(), state }, null, 1);
}
export function importData(text) {
  const obj = JSON.parse(text);
  const s = obj.state || obj;
  if (!s.progress || !s.settings) throw new Error("To nie wygląda na kopię zapasową tej aplikacji.");
  state = { ...structuredClone(DEFAULTS), ...s, settings: { ...DEFAULTS.settings, ...s.settings } };
  save(true);
}
export function resetAll() {
  state = structuredClone(DEFAULTS);
  save(true);
}
