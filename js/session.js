// Sesja nauki: układanie kolejki i ćwiczenia.
import { ITEMS, ORDER, allLessons, itemsOf, mainEn, PATTERNS, hintsFor, sentencesOf, levelRank } from "./content.js";
import { S, settings, today, save } from "./store.js";
import { review } from "./srs.js";
import { check, variants, canon } from "./check.js";
import { speak, canListen, listen, stopSpeaking } from "./speech.js";
import { h, shuffle, pick, speakerIcon, micIcon, safeHtml, icon } from "./ui.js";

const now = () => Date.now();
const prog = (id) => S().progress[id];
const isHidden = (id) => !!S().hidden[id];

// ---------- Kolejka ----------
export function scopeItems(scope) {
  switch (scope.type) {
    case "lesson": return itemsOf("L:" + scope.id);
    case "pattern": return itemsOf("g:" + scope.id);
    case "verbs": return itemsOf("verbs");
    case "topic": return [...ITEMS.values()].filter((i) => (i.topic === scope.topic || i.topics?.includes(scope.topic)) && i.srcs.some((s) => s === "base" || s === "phrases" || s === "adv"));
    case "mistakes": return [...ITEMS.values()].filter((i) => prog(i.id)?.lapses > 0 || prog(i.id)?.lastG === 1);
    default: return [...ITEMS.values()];
  }
}

export function dueItems(scope = { type: "daily" }) {
  const t = now();
  return scopeItems(scope).filter((i) => !isHidden(i.id) && prog(i.id)?.reps && prog(i.id).due <= t)
    .sort((a, b) => prog(a.id).due - prog(b.id).due);
}

export function newCandidates(scope = { type: "daily" }) {
  const fresh = (i) => !isHidden(i.id) && !prog(i.id)?.reps;
  if (scope.type !== "daily") {
    const items = scopeItems(scope).filter(fresh);
    const rank = (i) => (i.kind === "word" ? (i.extra ? 1 : 0) : i.kind === "phrase" ? 2 : i.dlg ? 4 : 3);
    const L = scope.type === "lesson" ? allLessons().find((l) => l.id === scope.id) : null;
    const pos = new Map();
    if (L) {
      [...(L.words || []), ...(L.phrases || [])].forEach((w, n) => pos.set(w.en.toLowerCase(), n));
      sentencesOf(L).forEach((s, n) => pos.set(s.en.toLowerCase(), n));
    }
    const ix = (i) => pos.get(i.en.toLowerCase()) ?? 999;
    return items.sort((a, b) => rank(a) - rank(b) || ix(a) - ix(b));
  }
  const out = []; const seen = new Set();
  const push = (i) => { if (i && fresh(i) && !seen.has(i.id)) { seen.add(i.id); out.push(i); } };
  const lessons = [...allLessons()].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  for (const L of lessons) newCandidates({ type: "lesson", id: L.id }).forEach(push);
  const minL = levelRank(settings().minLevel || "B1");
  const base = settings().baseEnabled ? ORDER.map((id) => ITEMS.get(id)).filter((i) => i && levelRank(i.level) >= minL) : [];
  const gram = settings().grammarEnabled ? PATTERNS.flatMap((p) => itemsOf("g:" + p.id)) : [];
  let gi = 0;
  base.forEach((it, i) => { push(it); if (i % 3 === 2 && gi < gram.length) push(gram[gi++]); });
  while (gi < gram.length) push(gram[gi++]);
  return out;
}

export const newLeftToday = () => Math.max(0, settings().newPerDay - today().new);

export function buildQueue(scope = { type: "daily" }, { extraNew = 0 } = {}) {
  const due = dueItems(scope).slice(0, 200).map((i) => i.id);
  let limit = newLeftToday() + extraNew;
  if (scope.type !== "daily") limit = Math.min(Math.max(10, limit), 15);
  if (scope.type === "mistakes") limit = 0;
  const fresh = newCandidates(scope).slice(0, limit).map((i) => i.id);
  const q = []; let di = 0, ni = 0;
  while (di < due.length || ni < fresh.length) {
    if (di < due.length) q.push(due[di++]);
    if (di < due.length) q.push(due[di++]);
    if (ni < fresh.length) q.push(fresh[ni++]);
  }
  return q;
}

// ---------- Wybór ćwiczenia ----------
function clozeOf(item) {
  const exs = item.examples || [];
  if (!exs.length) return null;
  const en = variants(item.en)[0].replace(/\(.*?\)/g, "").replace(/^(to|be) /, "").trim();
  const forms = [en];
  const words = en.split(" ");
  const v = ITEMS.get("v:" + words[0].toLowerCase());
  if (v) for (const f of [...v.past.split("/"), ...v.pp.split("/")]) forms.push([f, ...words.slice(1)].join(" "));
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const stem = words[0].length > 4 ? words[0].replace(/e$|y$/, "") : words[0];
  const pattern = forms.map(esc).join("|") + "|" + esc(stem) + "\\w{0,4}" + (words.length > 1 ? " " + words.slice(1).map(esc).join(" ") : "");
  const re = new RegExp(`\\b(${pattern})\\b`, "i");
  for (const [ex, exPl] of shuffle(exs)) {
    const m = ex.match(re);
    if (m) return { before: ex.slice(0, m.index), answer: m[0], after: ex.slice(m.index + m[0].length), full: ex, pl: exPl };
  }
  return null;
}

function chooseType(item, p) {
  if (item.kind === "verb") return "verb";
  const s = p?.s || 0;
  const long = item.en.split(" ").length > 4;
  if (item.kind === "sentence") {
    if (!p?.reps || s < 3) return "tiles";
    return s < 10 ? pick(["tiles", "type"]) : "type";
  }
  const cloze = clozeOf(item) ? "cloze" : null;
  if (!p?.reps) return "mc_en_pl";
  if (s < 2) return pick(["mc_en_pl", "mc_pl_en", "listen_mc", cloze].filter(Boolean));
  if (s < 8) return pick(["mc_pl_en", long ? "tiles" : "type", cloze, cloze, "listen_mc"].filter(Boolean));
  return pick(["type", "type", cloze, cloze, long ? "tiles" : "listen_type"].filter(Boolean));
}

function distractors(item, n, field) {
  const val = (i) => (field === "en" ? mainEn(i) : i.pl);
  const pool = [...ITEMS.values()].filter((i) => i.kind === item.kind && i.id !== item.id && val(i) !== val(item));
  const same = shuffle(pool.filter((i) => i.topic === item.topic));
  const picked = [];
  for (const c of [...same, ...shuffle(pool)]) {
    if (picked.length >= n) break;
    if (!picked.some((x) => val(x) === val(c))) picked.push(c);
  }
  return picked;
}

const PRAISE = ["Świetnie!", "Brawo!", "Dokładnie tak!", "Super!", "Idealnie!", "Tak jest!"];

// ---------- Sesja ----------
export class Session {
  constructor(root, scope, { onEnd, extraNew = 0 } = {}) {
    this.root = root; this.scope = scope; this.onEnd = onEnd;
    this.queue = buildQueue(scope, { extraNew }).map((id) => ({ id, step: "auto" }));
    this.done = new Set(); this.before = {};
    this.total = this.queue.length + this.queue.filter((e) => !prog(e.id)?.reps).length;
    this.steps = 0;
    this.stats = { answered: 0, correct: 0, wrong: 0, newCount: 0, xp: 0, bestCombo: 0 };
    this.combo = 0;
    this.lastActivity = now();
    this.timer = setInterval(() => this.tick(), 5000);
    this.keyHandler = (e) => { if (e.key === "Enter" && !e.shiftKey && this.onEnter) { e.preventDefault(); this.onEnter(); } };
    document.addEventListener("keydown", this.keyHandler);
  }
  tick() { if (!document.hidden && now() - this.lastActivity < 90000) { today().seconds += 5; save(); } }
  stop() { clearInterval(this.timer); document.removeEventListener("keydown", this.keyHandler); stopSpeaking(); }
  touch() { this.lastActivity = now(); }
  start() { this.next(); }

  next() {
    this.onEnter = null;
    const entry = this.queue.shift();
    if (!entry) return this.finish();
    const item = ITEMS.get(entry.id);
    if (!item) return this.next();
    this.steps++;
    const p = prog(item.id);
    if (!p?.reps && entry.step === "auto" && !this.done.has(item.id)) {
      this.renderIntro(item);
      this.queue.splice(Math.min(3, this.queue.length), 0, { id: item.id, step: "test" });
      return;
    }
    let type = chooseType(item, p);
    if (entry.step === "test" && !p?.reps) type = item.kind === "sentence" ? "tiles" : item.kind === "verb" ? "verb" : clozeOf(item) && Math.random() < 0.4 ? "cloze" : "mc_en_pl";
    this.render(item, type);
  }

  frame(...kids) {
    const pct = this.total ? Math.min(100, Math.round((this.steps / this.total) * 100)) : 100;
    this.sheet = null;
    this.root.replaceChildren(
      h("div", { class: "session-top" },
        h("button", { class: "icon-btn", "aria-label": "Zakończ", onclick: () => this.finish(), html: icon("close") }),
        h("div", { class: "bar" }, h("div", { class: "bar-fill", style: `width:${pct}%` })),
        h("span", { class: "combo" + (this.combo >= 3 ? " hot" : "") }, this.combo >= 3 ? `🔥 ${this.combo}` : "")),
      h("div", { class: "ex slide-in" }, ...kids));
    this.touch();
  }

  speakBtn(text, cls = "") {
    return h("button", { class: "icon-btn speak " + cls, "aria-label": "Posłuchaj", html: speakerIcon, onclick: (e) => { e.stopPropagation(); speak(text); } });
  }

  actions(...btns) { return h("div", { class: "ex-actions" }, ...btns); }

  // ---------- Prezentacja nowej karty ----------
  renderIntro(item) {
    const isVerb = item.kind === "verb", isSent = item.kind === "sentence";
    const en = mainEn(item);
    const say = isVerb ? `${item.en}, ${item.past}, ${item.pp}` : en;
    const exs = item.examples || [];
    this.frame(
      h("div", { class: "tag new" }, "✨ Nowe · " + kindLabel(item) + (item.extra ? " · rozszerzenie" : "")),
      isSent && item.ctx ? ctxBubble(item) : null,
      isSent ? h("p", { class: "prompt-pl" }, item.pl) : null,
      h("div", { class: "word-head" }, h("div", { class: "big-word" }, en), this.speakBtn(say, "solid")),
      !isSent ? h("p", { class: "pl" }, item.pl) : null,
      item.def ? h("p", { class: "def" }, item.def) : null,
      exs.length ? h("div", { class: "examples" }, h("div", { class: "label" }, "Przykłady z życia"),
        ...exs.slice(0, 3).map(([e, p]) => h("div", { class: "example" }, h("div", { class: "grow" }, h("div", {}, highlight(e, item)), p ? h("div", { class: "muted small" }, p) : null), this.speakBtn(e)))) : null,
      item.coll?.length ? h("div", { class: "chips" }, h("div", { class: "label" }, "Kolokacje"), ...item.coll.map((c) => h("button", { class: "chip", onclick: () => speak(c) }, c))) : null,
      item.family ? h("div", { class: "info-line" }, h("span", { class: "label" }, "Rodzina wyrazów"), h("div", {}, item.family)) : null,
      item.mistake ? h("div", { class: "warn" }, "⚠️ ", item.mistake) : null,
      isSent ? altList(item) : null,
      this.actions(
        h("button", { class: "btn ghost", onclick: () => { this.grade(item, 4, true); this.queue = this.queue.filter((e) => e.id !== item.id); this.next(); } }, "Znam to"),
        h("button", { class: "btn primary grow", onclick: () => this.next() }, "Dalej")),
    );
    this.onEnter = () => this.next();
    if (settings().autoSpeak) speak(say);
  }

  render(item, type) {
    ({
      mc_en_pl: () => this.mc(item, "en"), mc_pl_en: () => this.mc(item, "pl"), listen_mc: () => this.mc(item, "listen"),
      type: () => this.typeEx(item, "pl"), listen_type: () => this.typeEx(item, "listen"), cloze: () => this.clozeEx(item),
      tiles: () => this.tiles(item), verb: () => this.verbEx(item),
    })[type]();
  }

  // ---------- wybór z 4 odpowiedzi ----------
  mc(item, mode) {
    const field = mode === "pl" ? "en" : "pl";
    const opts = shuffle([item, ...distractors(item, 3, field)]);
    const en = mainEn(item);
    const header = mode === "listen"
      ? [h("div", { class: "tag" }, "🎧 Posłuchaj i wybierz znaczenie"), h("div", { class: "center pad" }, this.speakBtn(en, "huge"))]
      : mode === "en"
        ? [h("div", { class: "tag" }, "Co to znaczy?"), h("div", { class: "word-head" }, h("div", { class: "big-word" }, en), this.speakBtn(en, "solid"))]
        : [h("div", { class: "tag" }, "Jak to powiedzieć po angielsku?"), h("div", { class: "big-word pl-word" }, item.pl)];
    const buttons = opts.map((o, k) => h("button", {
      class: "option", onclick: (e) => {
        const ok = o.id === item.id;
        buttons.forEach((b) => (b.disabled = true));
        e.currentTarget.classList.add(ok ? "right" : "wrong");
        buttons[opts.indexOf(item)].classList.add("right");
        this.feedback(item, ok ? 3 : 1, { inline: true });
      },
    }, h("span", { class: "opt-key" }, String(k + 1)), h("span", {}, mode === "pl" ? mainEn(o) : o.pl)));
    this.frame(...header, h("div", { class: "options" }, buttons));
    if (mode === "listen") setTimeout(() => speak(en), 250);
    else if (mode === "en" && settings().autoSpeak) speak(en);
  }

  hintBox(item) {
    const hints = hintsFor(item);
    if (!hints.length) return [null, () => false];
    let used = false;
    const box = h("div", { class: "hints", hidden: true }, ...hints.map((x) => h("span", { class: "hint" }, h("b", {}, x.en), " = ", x.pl)));
    const btn = h("button", { class: "btn ghost small hint-btn", onclick: () => { used = true; box.hidden = false; btn.remove(); } }, "💡 Brakuje słówka? Podpowiedź");
    return [h("div", {}, btn, box), () => used];
  }

  // ---------- wpisywanie ----------
  typeEx(item, mode) {
    const isSent = item.kind === "sentence";
    const input = h("textarea", { class: "answer", rows: isSent ? 3 : 1, autocapitalize: "off", autocomplete: "off", autocorrect: "off", spellcheck: "false", placeholder: "Wpisz po angielsku…" });
    const [hintEl, hintUsed] = mode === "listen" ? [null, () => false] : this.hintBox(item);
    const submit = (giveUp) => {
      if (!giveUp && !input.value.trim()) return input.focus();
      const r = giveUp ? { ok: false, best: variants(item.en, isSent ? "||" : "/")[0] } : check(input.value, item.en, { sentence: isSent || item.kind === "phrase" });
      input.disabled = true;
      let g = r.ok === "exact" ? 3 : r.ok ? 2 : 1;
      if (g === 3 && hintUsed()) g = 2;
      this.feedback(item, g, { user: giveUp ? "" : input.value, result: r, hinted: hintUsed() });
    };
    const mic = canListen() ? h("button", {
      class: "icon-btn mic", html: micIcon, "aria-label": "Powiedz", onclick: async (e) => {
        const b = e.currentTarget; b.classList.add("rec");
        try { const alts = await listen(); if (alts[0]) input.value = alts[0]; } catch { }
        b.classList.remove("rec");
      },
    }) : null;
    const en = mainEn(item);
    this.frame(
      h("div", { class: "tag" }, mode === "listen" ? "🎧 Posłuchaj i zapisz" : isSent ? "✍️ Przetłumacz zdanie" : "✍️ Napisz po angielsku"),
      isSent && item.ctx ? ctxBubble(item) : null,
      mode === "listen" ? h("div", { class: "center pad" }, this.speakBtn(en, "huge")) : h("p", { class: isSent ? "prompt-pl" : "big-word pl-word" }, item.pl),
      mode !== "listen" && !isSent && item.def ? h("p", { class: "def" }, item.def) : null,
      h("div", { class: "answer-row" }, input, mic),
      hintEl,
      this.actions(
        h("button", { class: "btn ghost", onclick: () => submit(true) }, "Nie wiem"),
        h("button", { class: "btn primary grow", onclick: () => submit(false) }, "Sprawdź")),
    );
    this.onEnter = () => submit(false);
    if (mode === "listen") setTimeout(() => speak(en), 250);
    setTimeout(() => input.focus(), 80);
  }

  // ---------- luka w zdaniu ----------
  clozeEx(item) {
    const c = clozeOf(item);
    if (!c) return this.mc(item, "pl");
    const input = h("input", { class: "answer inline", autocapitalize: "off", autocomplete: "off", autocorrect: "off", spellcheck: "false", style: `width:${Math.max(5, c.answer.length * 0.75 + 2)}em` });
    const submit = (giveUp) => {
      if (!giveUp && !input.value.trim()) return input.focus();
      input.disabled = true;
      let r = giveUp ? { ok: false } : check(input.value, c.answer);
      if (!r.ok && !giveUp && check(input.value, item.en).ok) r = { ok: "close", note: `Dobre słowo, ale w tym zdaniu potrzebna forma „${c.answer}”.` };
      input.classList.add(r.ok ? "right" : "wrong");
      this.feedback(item, r.ok === "exact" ? 3 : r.ok ? 2 : 1, { user: input.value, result: { ...r, best: c.answer }, example: [c.full, c.pl] });
    };
    this.frame(
      h("div", { class: "tag" }, "🧩 Uzupełnij lukę"),
      h("p", { class: "cloze" }, c.before, input, c.after),
      c.pl ? h("p", { class: "muted" }, c.pl) : null,
      h("p", { class: "hint-line" }, "Podpowiedź: ", h("b", {}, item.pl)),
      this.actions(
        h("button", { class: "btn ghost", onclick: () => submit(true) }, "Nie wiem"),
        h("button", { class: "btn primary grow", onclick: () => submit(false) }, "Sprawdź")),
    );
    this.onEnter = () => submit(false);
    setTimeout(() => input.focus(), 80);
  }

  // ---------- układanie zdania z kafelków ----------
  tiles(item) {
    const target = variants(item.en, "||")[0];
    const tokens = target.replace(/[.!?]+$/, "").split(/\s+/);
    const lowerTokens = tokens.map((t) => t.toLowerCase().replace(/[,.]/g, ""));
    // dystraktory: typowe pułapki gramatyczne + słowa z innych zdań
    const traps = ["do", "does", "did", "is", "are", "was", "have", "has", "to", "the", "a", "in", "on", "at", "for", "will", "been", "went", "goes"];
    const extra = new Set();
    for (const t of shuffle(traps)) { if (extra.size >= 2) break; if (!lowerTokens.includes(t)) extra.add(t); }
    const others = [...ITEMS.values()].filter((i) => i.kind === "sentence" && i.id !== item.id);
    for (let tries = 0; extra.size < 4 && tries < 30; tries++) {
      const w = pick(pick(others).en.split("||")[0].replace(/[.!?,]/g, "").split(" "));
      if (w && !lowerTokens.includes(w.toLowerCase())) extra.add(w);
    }
    const bank = shuffle([...tokens, ...extra].map((t, i) => ({ t, i })));
    const chosen = [];
    const line = h("div", { class: "tile-line" });
    const pool = h("div", { class: "tile-pool" });
    const [hintEl, hintUsed] = this.hintBox(item);
    const redraw = () => {
      line.replaceChildren(...(chosen.length ? chosen.map((c) => h("button", { class: "tile", onclick: () => { chosen.splice(chosen.indexOf(c), 1); redraw(); } }, c.t)) : [h("span", { class: "placeholder" }, "Dotykaj słów poniżej…")]));
      pool.replaceChildren(...bank.map((c) => h("button", { class: "tile" + (chosen.includes(c) ? " used" : ""), disabled: chosen.includes(c), onclick: () => { chosen.push(c); redraw(); } }, c.t)));
    };
    redraw();
    const submit = (giveUp) => {
      if (!giveUp && !chosen.length) return;
      const text = chosen.map((c) => c.t).join(" ");
      const r = giveUp ? { ok: false, best: target } : check(text, item.en, { sentence: true });
      let g = r.ok === "exact" ? 3 : r.ok ? 2 : 1;
      if (g === 3 && hintUsed()) g = 2;
      [...pool.children, ...line.children].forEach((b) => (b.disabled = true));
      this.feedback(item, g, { user: giveUp ? "" : text, result: r, hinted: hintUsed() });
    };
    this.frame(
      h("div", { class: "tag" }, item.dlg ? `💬 Dialog: ${item.dlg}` : "🧱 Ułóż zdanie po angielsku"),
      item.ctx ? ctxBubble(item) : null,
      h("p", { class: "prompt-pl" }, item.pl),
      line, pool, hintEl,
      this.actions(
        h("button", { class: "btn ghost", onclick: () => submit(true) }, "Nie wiem"),
        h("button", { class: "btn primary grow", onclick: () => submit(false) }, "Sprawdź")),
    );
    this.onEnter = () => submit(false);
  }

  // ---------- formy czasownika nieregularnego ----------
  verbEx(item) {
    const opts = { autocapitalize: "off", autocomplete: "off", autocorrect: "off", spellcheck: "false" };
    const i1 = h("input", { class: "answer", placeholder: "2. forma – Past Simple", ...opts });
    const i2 = h("input", { class: "answer", placeholder: "3. forma – Past Participle", ...opts });
    const submit = (giveUp) => {
      const a = giveUp ? false : !!check(i1.value, item.past).ok;
      const b = giveUp ? false : !!check(i2.value, item.pp).ok;
      i1.disabled = i2.disabled = true;
      i1.classList.add(a ? "right" : "wrong"); i2.classList.add(b ? "right" : "wrong");
      this.feedback(item, a && b ? 3 : 1, { result: { ok: a && b ? "exact" : false, best: mainEn(item) } });
    };
    this.frame(
      h("div", { class: "tag" }, "🔁 Czasownik nieregularny"),
      h("div", { class: "word-head" }, h("div", { class: "big-word" }, item.en), this.speakBtn(item.en, "solid")),
      h("p", { class: "pl" }, item.pl),
      h("p", { class: "muted small" }, `Wczoraj… (I ${"___"} yesterday) · Już… (I have ${"___"})`),
      i1, i2,
      this.actions(
        h("button", { class: "btn ghost", onclick: () => submit(true) }, "Nie wiem"),
        h("button", { class: "btn primary grow", onclick: () => submit(false) }, "Sprawdź")),
    );
    this.onEnter = () => (document.activeElement === i1 ? i2.focus() : submit(false));
    setTimeout(() => i1.focus(), 80);
  }

  // ---------- ocena ----------
  grade(item, g, silent) {
    if (!this.done.has(item.id)) {
      this.done.add(item.id);
      const before = prog(item.id);
      this.before[item.id] = before;
      if (!before?.reps) { today().new++; this.stats.newCount++; }
      S().progress[item.id] = { ...review(before, g), lastG: g };
      today().reviews++;
      this.stats.answered++;
    }
    if (!silent) {
      if (g >= 2) {
        today().correct++; this.stats.correct++; this.combo++;
        const xp = g === 3 ? 10 + Math.min(this.combo, 10) : 5;
        today().xp = (today().xp || 0) + xp; this.stats.xp += xp;
        this.stats.bestCombo = Math.max(this.stats.bestCombo, this.combo);
      } else {
        today().wrong++; this.stats.wrong++; this.combo = 0;
        navigator.vibrate?.(60);
      }
    }
    if (g === 1) this.queue.splice(Math.min(4, this.queue.length), 0, { id: item.id, step: "retry" });
    save();
  }

  feedback(item, g, { user, result, inline, example, hinted } = {}) {
    this.grade(item, g);
    const en = mainEn(item);
    const best = item.kind === "verb" ? en : (result?.best || en);
    const ok = g >= 2;
    const cls = g === 3 ? "good" : g === 2 ? "close" : "bad";
    const title = g === 3 ? pick(PRAISE)
      : g === 2 ? (result?.note || (hinted ? "Dobrze – z podpowiedzią." : result?.ok === "article" ? "Prawie – uważaj na a / an / the." : "Prawie – mała literówka."))
        : "Jeszcze nie. Prawidłowo:";
    const sheet = h("div", { class: "sheet " + cls },
      h("div", { class: "fb-title" }, h("span", { html: icon(ok ? "check" : "x") }), title),
      (!inline || !ok) ? h("div", { class: "fb-answer" }, h("span", {}, best), this.speakBtn(item.kind === "verb" ? `${item.en}, ${item.past}, ${item.pp}` : best)) : null,
      user && g < 3 && item.kind !== "verb" && best.split(" ").length >= 3 ? diffView(user, best) : user && g < 3 && item.kind !== "verb" ? h("div", { class: "diff" }, h("div", {}, h("span", { class: "label" }, "Ty: "), h("span", { class: "strike" }, user))) : null,
      item.kind !== "sentence" && (!inline || !ok) ? h("div", { class: "muted" }, item.pl) : null,
      item.kind === "sentence" ? altList(item, best) : null,
      !ok && example ? h("div", { class: "fb-ex" }, example[0], example[1] ? h("div", { class: "muted small" }, example[1]) : null) : null,
      !ok && !example && item.examples?.[0] ? h("div", { class: "fb-ex" }, item.examples[0][0], h("div", { class: "muted small" }, item.examples[0][1] || "")) : null,
      !ok && item.mistake ? h("div", { class: "warn small" }, "⚠️ ", item.mistake) : null,
    );
    const acts = h("div", { class: "row gap" });
    if (!ok && user) {
      acts.append(h("button", {
        class: "btn ghost small", onclick: () => {
          S().progress[item.id] = { ...review(this.before[item.id], 3), lastG: 3 };
          this.queue = this.queue.filter((e) => !(e.id === item.id && e.step === "retry"));
          today().wrong--; today().correct++; this.stats.wrong--; this.stats.correct++;
          save(); this.next();
        },
      }, "Miałem dobrze"));
    }
    acts.append(h("button", { class: "btn grow " + (ok ? "primary good-btn" : "primary bad-btn"), onclick: () => this.next() }, "Dalej"));
    sheet.append(acts);
    this.root.querySelector(".ex-actions")?.remove();
    this.root.append(sheet);
    requestAnimationFrame(() => sheet.classList.add("up"));
    if (item.kind === "verb") speak(`${item.en}, ${item.past}, ${item.pp}`);
    else if (settings().autoSpeak || !ok) speak(best);
    this.onEnter = () => this.next();
  }

  finish() { this.stop(); save(true); this.onEnd?.(this.stats); }
}

// ---------- pomocnicze ----------
function ctxBubble(item) {
  return h("div", { class: "bubble" }, h("span", { class: "who" }, item.ctx.who + ":"), " ", item.ctx.en,
    h("button", { class: "icon-btn speak tiny", html: speakerIcon, onclick: () => speak(item.ctx.en) }));
}

function highlight(sentence, item) {
  const w = item.en.split(" / ")[0].replace(/^(to|be) /, "").replace(/\(.*?\)/g, "").trim();
  const first = w.split(" ")[0];
  if (first.length < 2) return sentence;
  const re = new RegExp(`\\b(${first.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").slice(0, Math.max(3, first.length - 1))}\\w*)`, "i");
  const m = sentence.match(re);
  if (!m) return sentence;
  return h("span", {}, sentence.slice(0, m.index), h("mark", {}, m[0]), sentence.slice(m.index + m[0].length));
}

function diffView(user, best) {
  const b = canon(best).split(" "), u = canon(user).split(" ");
  const uset = new Map(); u.forEach((w) => uset.set(w, (uset.get(w) || 0) + 1));
  const bset = new Set(b);
  const words = b.map((w) => { const has = uset.get(w) > 0; if (has) uset.set(w, uset.get(w) - 1); return h("span", { class: has ? "w-ok" : "w-miss" }, w); });
  const extra = u.filter((w) => !bset.has(w));
  return h("div", { class: "diff" },
    h("div", {}, h("span", { class: "label" }, "Ty: "), h("span", { class: "strike" }, user)),
    h("div", { class: "diff-words" }, ...words.flatMap((w) => [w, " "])),
    extra.length ? h("div", { class: "small muted" }, "Niepotrzebne: ", extra.map((w) => h("span", { class: "w-extra" }, w + " "))) : null);
}

function altList(item, shown) {
  const vs = variants(item.en, "||").filter((v) => v !== shown);
  const rest = shown ? vs : vs.slice(1);
  if (!rest.length) return null;
  return h("div", { class: "muted small" }, "Też poprawnie: " + rest.join(" · "));
}

export function kindLabel(i) {
  return { word: "słowo", phrase: "zwrot", sentence: i.dlg ? "zdanie z dialogu" : "zdanie", verb: "czasownik" }[i.kind];
}
