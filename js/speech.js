// Wymowa (lektor) i rozpoznawanie mowy – wbudowane w przeglądarkę telefonu.
// Obejścia dla iPhone'a: odblokowanie przy pierwszym dotyku, opóźnienie po cancel(),
// trzymanie referencji do wypowiedzi (inaczej Safari potrafi ją „zgubić”), resume().
import { settings } from "./store.js";

const synth = window.speechSynthesis;
let voices = [];
let current = null;          // referencja chroni przed garbage collectorem w Safari
let unlocked = false;
let failListener = null;
let failCount = 0;

function loadVoices() { voices = synth?.getVoices?.() || []; return voices; }
if (synth) {
  loadVoices();
  synth.addEventListener?.("voiceschanged", loadVoices);
  // na iOS lista głosów pojawia się z opóźnieniem
  setTimeout(loadVoices, 500); setTimeout(loadVoices, 1500);
}

// Pierwszy dotyk ekranu „odblokowuje” mowę na iOS
function unlock() {
  if (unlocked || !synth) return;
  unlocked = true;
  try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; u.lang = "en-GB"; synth.speak(u); } catch { }
}
["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, unlock, { once: true, capture: true }));

const PREFERRED = {
  "en-GB": [/Daniel/i, /Serena/i, /Kate/i, /Arthur/i, /Martha/i, /Google UK English/i, /Libby|Sonia|Ryan/i],
  "en-US": [/Samantha/i, /Ava/i, /Allison/i, /Tom\b/i, /Google US English/i, /Aria|Jenny|Guy/i],
};

export function pickVoice(lang = settings().accent) {
  if (!voices.length) loadVoices();
  const norm = (v) => v.lang.replace("_", "-");
  const same = voices.filter((v) => norm(v) === lang);
  for (const re of PREFERRED[lang] || []) {
    const v = same.find((x) => re.test(x.name) && /enhanced|premium/i.test(x.name)) || same.find((x) => re.test(x.name));
    if (v) return v;
  }
  return same.find((v) => v.localService) || same[0] || voices.find((v) => norm(v).startsWith("en"));
}

export function voiceInfo() {
  loadVoices();
  const v = pickVoice();
  return { supported: !!synth, count: voices.filter((x) => x.lang.startsWith("en")).length, name: v ? `${v.name} (${v.lang})` : "domyślny" };
}

export function onSpeechFail(fn) { failListener = fn; }

export function speak(text, { rate, onend } = {}) {
  if (!synth || !text) return;
  unlock();
  const clean = String(text).split("||")[0].replace(/\(.*?\)/g, "").replace(/\s\/\s/g, ", ").replace(/…|\.\.\./g, ", ").replace(/\bsb\b/g, "somebody").replace(/\bsth\b/g, "something");
  const u = new SpeechSynthesisUtterance(clean);
  const lang = settings().accent;
  u.lang = lang;
  const v = pickVoice(lang);
  if (v) u.voice = v;
  u.rate = Number(rate ?? settings().rate) || 1;
  u.volume = 1;
  let started = false;
  u.onstart = () => { started = true; failCount = 0; };
  if (onend) u.onend = () => { if (current === u) onend(); };
  u.onerror = (e) => { if (e.error !== "interrupted" && e.error !== "canceled") report(); };
  current = u;
  if (synth.speaking || synth.pending) synth.cancel();
  // Safari gubi speak() wywołane tuż po cancel() – dajemy mu chwilę
  setTimeout(() => {
    if (current !== u) return;
    synth.speak(u);
    if (synth.paused) synth.resume();
  }, 60);
  setTimeout(() => { if (current === u && !started && !synth.speaking) report(); }, 2500);
}

function report() {
  failCount++;
  if (failCount <= 2) failListener?.();
}

// Odtwarza kilka zdań po kolei (np. cały dialog). onLine(i) – podświetlanie.
export function speakSequence(texts, onLine) {
  if (!synth) return;
  unlock(); synth.cancel();
  const lang = settings().accent, v = pickVoice(lang);
  const us = texts.map((t, i) => {
    const u = new SpeechSynthesisUtterance(String(t).replace(/…|\.\.\./g, ", "));
    u.lang = lang; if (v) u.voice = v; u.rate = Number(settings().rate) || 1;
    u.onstart = () => { failCount = 0; onLine?.(i); };
    if (i === texts.length - 1) u.onend = () => onLine?.(-1);
    return u;
  });
  current = us;
  setTimeout(() => { if (current === us) us.forEach((u) => synth.speak(u)); }, 60);
}

export function stopSpeaking() { current = null; synth?.cancel(); }

export const canListen = () => !!(window.SpeechRecognition || window.webkitSpeechRecognition);

export function listen() {
  return new Promise((resolve, reject) => {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) return reject(new Error("Brak rozpoznawania mowy w tej przeglądarce"));
    stopSpeaking();
    const r = new R();
    r.lang = settings().accent;
    r.interimResults = false;
    r.maxAlternatives = 3;
    let done = false;
    r.onresult = (e) => { done = true; resolve([...e.results[0]].map((a) => a.transcript)); };
    r.onerror = (e) => { done = true; reject(new Error(e.error)); };
    r.onend = () => { if (!done) resolve([]); };
    r.start();
  });
}
