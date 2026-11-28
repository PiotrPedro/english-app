// Zbiera wszystkie materiały (baza, gramatyka, lekcje) w jeden rejestr kart.
import { WORDS_RAW } from "../data/words.js";
import { PHRASES_RAW } from "../data/phrases.js";
import { PATTERNS, IRREGULAR_RAW } from "../data/grammar.js";
import { BUILTIN_LESSONS } from "../data/lessons.js";
import { S } from "./store.js";

export const norm = (s) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();

function parseSections(raw) {
  const out = []; let topic = "Inne";
  for (const line of raw.split("\n")) {
    const l = line.trim();
    if (!l) continue;
    if (l.startsWith("## ")) { topic = l.slice(3).trim(); continue; }
    const [en, pl] = l.split("|").map((x) => x.trim());
    if (en && pl) out.push({ en, pl, topic });
  }
  return out;
}

export let ITEMS = new Map();    // id -> item
export let ORDER = [];           // kolejność wprowadzania nowych kart (baza)
export const WORD_TOPICS = [];
export const PHRASE_TOPICS = [];
export { PATTERNS };

export function allLessons() {
  const user = S().lessons || [];
  const ids = new Set(user.map((l) => l.id));
  return [...user, ...BUILTIN_LESSONS.filter((l) => !ids.has(l.id))];
}

function add(item) {
  const prev = ITEMS.get(item.id);
  if (prev) {
    // Lekcja nadpisuje dane z bazy (bogatsze), ale zachowuje źródła.
    if (item.src.startsWith("L:")) {
      ITEMS.set(item.id, { ...prev, ...item, topic: prev.src.startsWith("L:") ? item.topic : prev.topic, srcs: [...new Set([...(prev.srcs || [prev.src]), item.src])] });
    } else if (prev.src === item.src && prev.pl !== item.pl && !prev.pl.includes(item.pl)) {
      prev.pl += "; " + item.pl;
    } else if (!prev.srcs?.includes(item.src)) {
      prev.srcs = [...new Set([...(prev.srcs || [prev.src]), item.src])];
    }
    return;
  }
  item.srcs = [item.src];
  ITEMS.set(item.id, item);
}

export const wordId = (en) => "w:" + norm(en);
export const sentId = (en) => "s:" + norm(en.split("||")[0]).replace(/[.!?,]/g, "");

export function build() {
  ITEMS = new Map(); ORDER = [];
  WORD_TOPICS.length = 0; PHRASE_TOPICS.length = 0;

  // 1. Baza słówek
  for (const w of parseSections(WORDS_RAW)) {
    const id = wordId(w.en);
    add({ id, kind: "word", en: w.en, pl: w.pl, topic: w.topic, src: "base" });
    if (!WORD_TOPICS.includes(w.topic)) WORD_TOPICS.push(w.topic);
  }
  // 2. Zwroty
  for (const p of parseSections(PHRASES_RAW)) {
    add({ id: "p:" + norm(p.en), kind: "phrase", en: p.en, pl: p.pl, topic: p.topic, src: "phrases" });
    if (!PHRASE_TOPICS.includes(p.topic)) PHRASE_TOPICS.push(p.topic);
  }
  // Kolejność nowych z bazy: przeplatamy słowa i zwroty (3 słowa : 1 zwrot)
  const words = [...ITEMS.values()].filter((i) => i.kind === "word").map((i) => i.id);
  const phrases = [...ITEMS.values()].filter((i) => i.kind === "phrase").map((i) => i.id);
  let pi = 0;
  words.forEach((id, i) => { ORDER.push(id); if (i % 3 === 2 && pi < phrases.length) ORDER.push(phrases[pi++]); });
  while (pi < phrases.length) ORDER.push(phrases[pi++]);

  // 3. Gramatyka
  for (const p of PATTERNS) {
    for (const [pl, en] of p.sentences) {
      add({ id: sentId(en), kind: "sentence", en, pl, topic: p.title, src: "g:" + p.id });
    }
  }
  for (const line of IRREGULAR_RAW.trim().split("\n")) {
    const [base, past, pp, pl] = line.split("|").map((x) => x.trim());
    add({ id: "v:" + base, kind: "verb", en: base, past, pp, pl, topic: "Czasowniki nieregularne", src: "verbs" });
  }

  // 4. Lekcje
  for (const L of allLessons()) {
    const src = "L:" + L.id;
    for (const w of L.words || []) {
      if (!w.en || !w.pl) continue;
      add({ id: wordId(w.en), kind: "word", en: w.en, pl: w.pl, def: w.def, ex: w.ex, exPl: w.exPl, extra: !!w.extra, topic: L.title, src });
    }
    for (const p of L.phrases || []) {
      if (!p.en || !p.pl) continue;
      add({ id: "p:" + norm(p.en), kind: "phrase", en: p.en, pl: p.pl, ex: p.ex, exPl: p.exPl, topic: L.title, src });
    }
    for (const s of L.sentences || []) {
      const [pl, en] = Array.isArray(s) ? s : [s.pl, s.en];
      if (!pl || !en) continue;
      add({ id: sentId(en), kind: "sentence", en, pl, topic: L.title, src });
    }
  }
}

export function itemsOf(src) {
  return [...ITEMS.values()].filter((i) => i.srcs.includes(src));
}

// Pierwsza (główna) wersja odpowiedzi do wyświetlenia
export const mainEn = (item) => item.kind === "verb" ? `${item.en} – ${item.past} – ${item.pp}` : item.en.split("||")[0];
