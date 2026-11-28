// Wymowa (lektor) i rozpoznawanie mowy – wbudowane w przeglądarkę telefonu.
import { settings } from "./store.js";

let voices = [];
function loadVoices() { voices = speechSynthesis?.getVoices?.() || []; }
if ("speechSynthesis" in window) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

function pickVoice(lang) {
  const exact = voices.filter((v) => v.lang.replace("_", "-") === lang);
  const pref = exact.find((v) => /google|natural|enhanced|premium|siri/i.test(v.name)) || exact[0];
  return pref || voices.find((v) => v.lang.startsWith("en"));
}

export function speak(text, { rate } = {}) {
  if (!("speechSynthesis" in window) || !text) return;
  speechSynthesis.cancel();
  const clean = text.split("||")[0].replace(/\(.*?\)/g, "").replace(/\s\/\s/g, ", ").replace(/\.\.\./g, " … ");
  const u = new SpeechSynthesisUtterance(clean);
  const lang = settings().accent;
  u.lang = lang;
  const v = pickVoice(lang);
  if (v) u.voice = v;
  u.rate = Number(rate ?? settings().rate) || 1;
  speechSynthesis.speak(u);
}

export const canListen = () => !!(window.SpeechRecognition || window.webkitSpeechRecognition);

export function listen() {
  return new Promise((resolve, reject) => {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) return reject(new Error("Brak rozpoznawania mowy w tej przeglądarce"));
    const r = new R();
    r.lang = settings().accent;
    r.interimResults = false;
    r.maxAlternatives = 3;
    r.onresult = (e) => resolve([...e.results[0]].map((a) => a.transcript));
    r.onerror = (e) => reject(new Error(e.error));
    r.onend = () => resolve([]);
    r.start();
  });
}
