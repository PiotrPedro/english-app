// Zbiera wszystkie materiały (baza, gramatyka, lekcje) w jeden rejestr kart.
import { WORDS_RAW } from "../data/words.js";
import { PHRASES_RAW } from "../data/phrases.js";
import { PATTERNS, IRREGULAR_RAW } from "../data/grammar.js";
import { BUILTIN_LESSONS } from "../data/lessons.js";
import { ADVANCED_RAW } from "../data/advanced.js";
import { S } from "./store.js";

export const norm = (s) => String(s || "").toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();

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
export const LEVELS = ["A2", "B1", "B2", "C1"];
export const LEVEL_NAMES = { A2: "A1–A2 · podstawy", B1: "B1 · średnio zaawansowany", B2: "B2 · wyższy średni", C1: "C1 · zaawansowany" };
export const LEVEL_TOPICS = { A2: [], B1: [], B2: [], C1: [] };
export const levelRank = (l) => Math.max(0, LEVELS.indexOf(l || "A2"));
export { PATTERNS };

export function allLessons() {
  const user = S().lessons || [];
  const ids = new Set(user.map((l) => l.id));
  return [...user, ...BUILTIN_LESSONS.filter((l) => !ids.has(l.id))];
}

// Ujednolica stary i nowy format słowa (ex/exPl → examples)
export function examplesOf(w) {
  const ex = Array.isArray(w.examples) ? w.examples.map((e) => (Array.isArray(e) ? e : [e.en, e.pl])).filter((e) => e[0]) : [];
  if (!ex.length && w.ex) ex.push([w.ex, w.exPl || ""]);
  return ex;
}
export const sentencesOf = (L) => (L.sentences || []).map((s) => (Array.isArray(s) ? { pl: s[0], en: s[1] } : s)).filter((s) => s.pl && s.en);

function add(item) {
  const prev = ITEMS.get(item.id);
  if (prev) {
    if (item.src.startsWith("L:")) {
      // Lekcja wzbogaca dane z bazy (przykłady, kolokacje), ale temat zostaje z bazy
      ITEMS.set(item.id, { ...prev, ...item, topic: prev.src.startsWith("L:") ? item.topic : prev.topic, src: prev.src, srcs: [...new Set([...prev.srcs, item.src])] });
    } else {
      if (!prev.srcs.includes(item.src)) prev.srcs.push(item.src);
      if (item.src === "adv") {
        prev.topics = [...new Set([...(prev.topics || [prev.topic]), item.topic])];
        prev.examples = [...(prev.examples || []), ...(item.examples || [])];
        if (prev.level === "A2") prev.level = item.level;
      }
    }
    return;
  }
  item.srcs = [item.src];
  ITEMS.set(item.id, item);
}

export const wordId = (en) => "w:" + norm(en);
export const sentId = (en) => "s:" + norm(en.split("||")[0]).replace(/[.!?,]/g, "");

export function build() {
  ITEMS = new Map(); ORDER = []; formIndex = null;
  WORD_TOPICS.length = 0; PHRASE_TOPICS.length = 0;
  for (const l of LEVELS) LEVEL_TOPICS[l].length = 0;

  for (const w of parseSections(WORDS_RAW)) {
    add({ id: wordId(w.en), kind: "word", en: w.en, pl: w.pl, topic: w.topic, src: "base", level: "A2", examples: [] });
    if (!WORD_TOPICS.includes(w.topic)) WORD_TOPICS.push(w.topic);
  }
  for (const p of parseSections(PHRASES_RAW)) {
    add({ id: "p:" + norm(p.en), kind: "phrase", en: p.en, pl: p.pl, topic: p.topic, src: "phrases", level: "A2", examples: [] });
    if (!PHRASE_TOPICS.includes(p.topic)) PHRASE_TOPICS.push(p.topic);
  }
  const words = [...ITEMS.values()].filter((i) => i.kind === "word").map((i) => i.id);
  const phrases = [...ITEMS.values()].filter((i) => i.kind === "phrase").map((i) => i.id);
  let pi = 0;
  words.forEach((id, i) => { ORDER.push(id); if (i % 3 === 2 && pi < phrases.length) ORDER.push(phrases[pi++]); });
  while (pi < phrases.length) ORDER.push(phrases[pi++]);
  LEVEL_TOPICS.A2.push(...WORD_TOPICS, ...PHRASE_TOPICS);

  // Słownictwo B1–C1 z przykładami
  let level = "B1", atopic = "";
  const advOrder = { B1: [], B2: [], C1: [] };
  for (const raw of ADVANCED_RAW.split("\n")) {
    const l = raw.trim();
    if (!l) continue;
    if (l.startsWith("## ")) {
      const [lv, t] = l.slice(3).split("|").map((x) => x.trim());
      level = lv; atopic = `${lv} · ${t}`;
      if (!LEVEL_TOPICS[lv].includes(atopic)) LEVEL_TOPICS[lv].push(atopic);
      continue;
    }
    const [en, pl, ex, exPl] = l.split("|").map((x) => x.trim());
    if (!en || !pl) continue;
    const id = wordId(en);
    const existed = ITEMS.has(id);
    add({ id, kind: en.split(" ").length > 3 ? "phrase" : "word", en, pl, topic: atopic, src: "adv", level, examples: ex ? [[ex, exPl || ""]] : [] });
    if (!existed) advOrder[level].push(id);
  }
  // przeplot tematów w obrębie poziomu
  for (const lv of ["B1", "B2", "C1"]) {
    const groups = new Map();
    for (const id of advOrder[lv]) { const t = ITEMS.get(id).topic; if (!groups.has(t)) groups.set(t, []); groups.get(t).push(id); }
    const lists = [...groups.values()];
    for (let k = 0; lists.some((g) => k < g.length); k++) for (const g of lists) if (k < g.length) ORDER.push(g[k]);
  }

  for (const p of PATTERNS) {
    for (const [pl, en] of p.sentences) add({ id: sentId(en), kind: "sentence", en, pl, topic: p.title, src: "g:" + p.id });
  }
  for (const line of IRREGULAR_RAW.trim().split("\n")) {
    const [base, past, pp, pl] = line.split("|").map((x) => x.trim());
    add({ id: "v:" + base, kind: "verb", en: base, past, pp, pl, topic: "Czasowniki nieregularne", src: "verbs" });
  }

  for (const L of allLessons()) {
    const src = "L:" + L.id;
    for (const w of L.words || []) {
      if (!w.en || !w.pl) continue;
      add({
        id: wordId(w.en), kind: "word", en: w.en, pl: w.pl, def: w.def || "", examples: examplesOf(w),
        coll: w.coll || [], family: w.family || "", mistake: w.mistake || "", extra: !!w.extra, topic: L.title, src,
      });
    }
    for (const p of L.phrases || []) {
      if (!p.en || !p.pl) continue;
      add({ id: "p:" + norm(p.en), kind: "phrase", en: p.en, pl: p.pl, examples: examplesOf(p), topic: L.title, src });
    }
    for (const s of sentencesOf(L)) add({ id: sentId(s.en), kind: "sentence", en: s.en, pl: s.pl, topic: L.title, src });
    for (const d of L.dialogues || []) {
      (d.lines || []).forEach(([who, en, pl], k) => {
        if (!en || !pl || en.split(" ").length > 16) return;
        const prev = d.lines[k - 1];
        add({ id: sentId(en), kind: "sentence", en, pl, who, dlg: d.title, ctx: prev ? { who: prev[0], en: prev[1] } : null, topic: L.title, src });
      });
    }
  }
}

export function itemsOf(src) {
  return [...ITEMS.values()].filter((i) => i.srcs.includes(src));
}

export const mainEn = (item) => item.kind === "verb" ? `${item.en} – ${item.past} – ${item.pp}` : item.en.split("||")[0];

// ---------- Podpowiedzi do budowania zdań ----------
const STOP = new Set("i you he she it we they me him her us them my your his our their a an the is am are was were be been do does did not to of in on at for and or but this that these those there here what who where when why how have has had will would can could should must".split(" "));

let formIndex = null;
function buildFormIndex() {
  formIndex = new Map();
  for (const it of ITEMS.values()) {
    if (it.kind === "verb") {
      for (const f of [it.en, ...it.past.split("/"), ...it.pp.split("/")]) formIndex.set(f.toLowerCase(), { show: f, base: it.en, pl: it.pl, verb: `${it.en} – ${it.past} – ${it.pp}` });
    }
  }
}

// Zwraca podpowiedzi słówek potrzebnych w zdaniu (bez gramatycznych „klejów”)
export function hintsFor(item) {
  if (!formIndex) buildFormIndex();
  const target = mainEn(item).toLowerCase().replace(/[.,!?"]/g, " ");
  const out = []; const used = new Set();
  // 1) wyrażenia wielowyrazowe ze słownika (np. make ends meet, peer pressure)
  for (const it of ITEMS.values()) {
    if (it.kind !== "word" && it.kind !== "phrase") continue;
    const en = it.en.split(" / ")[0].replace(/\(.*?\)/g, "").replace(/^to /, "").trim().toLowerCase();
    if (en.split(" ").length < 2 || en.length > 30) continue;
    const first = en.split(" ")[0];
    const re = new RegExp(`\\b${en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/^\w+/, `${first}\\w*`)}\\b`);
    if (re.test(target) && !STOP.has(en)) { out.push({ en: it.en.split(" / ")[0], pl: it.pl }); en.split(" ").forEach((w) => used.add(w)); }
  }
  // 2) pojedyncze słowa i formy nieregularne
  for (const tok of target.split(/\s+/)) {
    if (!tok || STOP.has(tok) || used.has(tok) || /^\d/.test(tok)) continue;
    const f = formIndex.get(tok);
    if (f && f.show !== f.base) { out.push({ en: `${tok} ← ${f.base}`, pl: f.pl }); used.add(tok); continue; }
    const cands = [tok, tok.replace(/s$/, ""), tok.replace(/ed$/, ""), tok.replace(/ed$/, "e"), tok.replace(/ing$/, ""), tok.replace(/ing$/, "e"), tok.replace(/ies$/, "y")];
    for (const c of cands) {
      const it = ITEMS.get("w:" + c) || ITEMS.get("w:to " + c);
      if (it) { out.push({ en: it.en.replace(/^to /, ""), pl: it.pl.split(" / ")[0] }); used.add(tok); break; }
    }
  }
  return out.slice(0, 6);
}
