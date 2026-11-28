// Harmonogram powtórek oparty o FSRS-4.5 (Free Spaced Repetition Scheduler).
// Oceny: 1 = Again (nie pamiętam), 2 = Hard, 3 = Good, 4 = Easy.
const W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474,
  0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
const DECAY = -0.5;
const FACTOR = 19 / 81;
const RETENTION = 0.9;
const DAY = 86400000;
const MAX_IVL = 365;

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const initD = (g) => clamp(W[4] - (g - 3) * W[5], 1, 10);
const initS = (g) => W[g - 1];
export const retrievability = (elapsedDays, s) => Math.pow(1 + FACTOR * elapsedDays / s, DECAY);
const interval = (s) => clamp(Math.round((s / FACTOR) * (Math.pow(RETENTION, 1 / DECAY) - 1)), 1, MAX_IVL);

function nextD(d, g) {
  const d1 = d - W[6] * (g - 3);
  return clamp(W[7] * initD(4) + (1 - W[7]) * d1, 1, 10);
}
function recallS(d, s, r, g) {
  const hard = g === 2 ? W[15] : 1;
  const easy = g === 4 ? W[16] : 1;
  return s * (1 + Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp((1 - r) * W[10]) - 1) * hard * easy);
}
function forgetS(d, s, r) {
  return Math.min(s, W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp((1 - r) * W[14]));
}

// card: {s, d, due, last, reps, lapses} albo undefined (nowa)
export function review(card, g, now = Date.now()) {
  const c = card ? { ...card } : null;
  let s, d;
  if (!c || !c.reps) {
    s = initS(g); d = initD(g);
  } else {
    const elapsed = Math.max(0, (now - c.last) / DAY);
    if (elapsed < 0.5) {
      // Powtórka tego samego dnia – nie zmieniamy pamięci długoterminowej mocno.
      s = g === 1 ? Math.max(0.2, c.s * 0.5) : c.s; d = nextD(c.d, g);
    } else {
      const r = retrievability(elapsed, c.s);
      d = nextD(c.d, g);
      s = g === 1 ? forgetS(c.d, c.s, r) : recallS(c.d, c.s, r, g);
    }
  }
  const out = {
    s, d,
    last: now,
    reps: (c?.reps || 0) + 1,
    lapses: (c?.lapses || 0) + (g === 1 && c?.reps ? 1 : 0),
  };
  if (g === 1) out.due = now + 10 * 60000; // wróci za 10 min
  else {
    let ivl = interval(s);
    if (g === 2) ivl = Math.max(1, Math.min(ivl, Math.round(s)));
    if (ivl > 3) ivl = Math.round(ivl * (0.95 + Math.random() * 0.1)); // lekki rozrzut
    out.due = startOfDay(now) + ivl * DAY + 4 * 3600000; // od 4:00 danego dnia
  }
  return out;
}

export function startOfDay(t = Date.now()) {
  const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime();
}

// Poziom opanowania 0–5 do wyświetlania.
export function level(card) {
  if (!card || !card.reps) return 0;
  const s = card.s;
  if (s < 1) return 1;
  if (s < 4) return 2;
  if (s < 14) return 3;
  if (s < 45) return 4;
  return 5;
}
