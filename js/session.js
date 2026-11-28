// Sesja nauki: układanie kolejki i ćwiczenia.
import { ITEMS, ORDER, allLessons, itemsOf, mainEn, PATTERNS } from "./content.js";
import { S, settings, today, save } from "./store.js";
import { review } from "./srs.js";
import { check, diffWords, variants } from "./check.js";
import { speak, canListen, listen } from "./speech.js";
import { h, shuffle, pick, speakerIcon, micIcon, safeHtml } from "./ui.js";

const now = () => Date.now();
const prog = (id) => S().progress[id];
const isHidden = (id) => !!S().hidden[id];

// ---------- Kolejka ----------
export function scopeItems(scope) {
  switch (scope.type) {
    case "lesson": return itemsOf("L:" + scope.id);
    case "pattern": return itemsOf("g:" + scope.id);
    case "verbs": return itemsOf("verbs");
    case "topic": return [...ITEMS.values()].filter((i) => i.topic === scope.topic && i.srcs.some((s) => s === "base" || s === "phrases"));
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
    // w lekcji najpierw słowa z lekcji, potem rozszerzenie, zwroty, zdania
    const rank = (i) => (i.kind === "word" ? (i.extra ? 1 : 0) : i.kind === "phrase" ? 2 : 3);
    const L = scope.type === "lesson" ? allLessons().find((l) => l.id === scope.id) : null;
    const pos = new Map();
    if (L) [...(L.words || []), ...(L.phrases || [])].forEach((w, n) => pos.set(w.en.toLowerCase(), n));
    (L?.sentences || []).forEach((s, n) => pos.set((Array.isArray(s) ? s[1] : s.en).toLowerCase(), n));
    const ix = (i) => pos.get(i.en.toLowerCase()) ?? 999;
    return items.sort((a, b) => rank(a) - rank(b) || ix(a) - ix(b));
  }
  const out = [];
  const seen = new Set();
  const push = (i) => { if (i && fresh(i) && !seen.has(i.id)) { seen.add(i.id); out.push(i); } };
  // 1) lekcje – najnowsze najpierw
  const lessons = [...allLessons()].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  for (const L of lessons) newCandidates({ type: "lesson", id: L.id }).forEach(push);
  // 2) baza + zdania gramatyczne przeplatane (co 4. nowa karta to zdanie)
  const base = settings().baseEnabled ? ORDER.map((id) => ITEMS.get(id)) : [];
  const gram = settings().grammarEnabled ? PATTERNS.flatMap((p) => itemsOf("g:" + p.id)) : [];
  let gi = 0;
  base.forEach((it, i) => { push(it); if (i % 3 === 2 && gi < gram.length) push(gram[gi++]); });
  while (gi < gram.length) push(gram[gi++]);
  return out;
}

export function newLeftToday() {
  return Math.max(0, settings().newPerDay - today().new);
}

export function buildQueue(scope = { type: "daily" }, { extraNew = 0 } = {}) {
  const due = dueItems(scope).slice(0, 200).map((i) => i.id);
  let limit = scope.type === "daily" ? newLeftToday() + extraNew : Math.max(10, newLeftToday() + extraNew);
  if (scope.type === "mistakes") limit = 0;
  if (scope.type !== "daily") limit = Math.min(limit, 15);
  const fresh = newCandidates(scope).slice(0, limit).map((i) => i.id);
  // przeplot: 2 powtórki, 1 nowa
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
  if (!item.ex) return null;
  const ex = item.ex;
  const en = variants(item.en)[0].replace(/\(.*?\)/g, "").replace(/^to /, "").trim();
  const lower = ex.toLowerCase();
  let idx = lower.indexOf(en.toLowerCase());
  if (idx >= 0 && /\W|^/.test(ex[idx - 1] || " ")) return { before: ex.slice(0, idx), answer: ex.substr(idx, en.length), after: ex.slice(idx + en.length) };
  const words = en.split(" ");
  if (words.length === 1) {
    const forms = [en];
    const v = ITEMS.get("v:" + en.toLowerCase());
    if (v) forms.push(...v.past.split("/"), ...v.pp.split("/"));
    const stem = en.length > 4 ? en.slice(0, en.length - (en.endsWith("e") || en.endsWith("y") ? 1 : 0)) : en;
    const re = new RegExp(`\\b(${forms.map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")}|${stem}\\w{0,4})\\b`, "i");
    const m = ex.match(re);
    if (m) return { before: ex.slice(0, m.index), answer: m[0], after: ex.slice(m.index + m[0].length) };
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
  if (s < 2) return pick(["mc_en_pl", "mc_pl_en", "listen_mc"]);
  if (s < 8) return pick(["mc_pl_en", long ? "tiles" : "type", cloze, "listen_mc"].filter(Boolean));
  return pick(["type", "type", cloze, long ? "tiles" : "listen_type"].filter(Boolean));
}

function distractors(item, n, field) {
  const pool = [...ITEMS.values()].filter((i) => i.kind === item.kind && i.id !== item.id && i[field] !== item[field]);
  const same = pool.filter((i) => i.topic === item.topic);
  const picked = shuffle(same).slice(0, n);
  const rest = shuffle(pool).filter((i) => !picked.includes(i));
  while (picked.length < n && rest.length) {
    const c = rest.pop();
    if (!picked.some((x) => x[field] === c[field])) picked.push(c);
  }
  return picked;
}

// ---------- Sesja ----------
export class Session {
  constructor(root, scope, { onEnd, extraNew = 0 } = {}) {
    this.root = root; this.scope = scope; this.onEnd = onEnd;
    this.queue = buildQueue(scope, { extraNew }).map((id) => ({ id, step: "auto" }));
    this.done = new Set(); this.total = this.queue.length;
    this.stats = { answered: 0, correct: 0, wrong: 0, newCount: 0 };
    this.lastActivity = now();
    this.timer = setInterval(() => this.tick(), 5000);
    this.keyHandler = (e) => { if (e.key === "Enter" && this.onEnter) { e.preventDefault(); this.onEnter(); } };
    document.addEventListener("keydown", this.keyHandler);
  }
  tick() {
    if (document.hidden) return;
    if (now() - this.lastActivity < 90000) { today().seconds += 5; save(); }
  }
  stop() { clearInterval(this.timer); document.removeEventListener("keydown", this.keyHandler); speechSynthesis?.cancel?.(); }
  touch() { this.lastActivity = now(); }

  start() { this.next(); }

  next() {
    this.onEnter = null;
    const entry = this.queue.shift();
    if (!entry) return this.finish();
    const item = ITEMS.get(entry.id);
    if (!item) return this.next();
    const p = prog(item.id);
    if (!p?.reps && entry.step === "auto" && !this.done.has(item.id)) {
      // Nowa karta: najpierw prezentacja, a test kilka kart później
      this.renderIntro(item);
      this.queue.splice(Math.min(3, this.queue.length), 0, { id: item.id, step: "test" });
      return;
    }
    const type = entry.step === "test" && !p?.reps ? (item.kind === "sentence" ? "tiles" : item.kind === "verb" ? "verb" : "mc_en_pl") : chooseType(item, p);
    this.render(item, type);
  }

  frame(...kids) {
    const left = this.queue.length;
    const pct = this.total ? Math.round(((this.total - Math.min(left, this.total)) / this.total) * 100) : 100;
    this.root.replaceChildren(
      h("div", { class: "session-top" },
        h("button", { class: "icon-btn", "aria-label": "Zakończ", onclick: () => this.finish() }, "✕"),
        h("div", { class: "bar" }, h("div", { class: "bar-fill", style: `width:${pct}%` })),
        h("span", { class: "muted small" }, String(left))),
      h("div", { class: "card ex" }, ...kids));
    this.touch();
  }

  speakBtn(text, big) {
    const b = h("button", { class: "icon-btn speak" + (big ? " big" : ""), "aria-label": "Posłuchaj", html: speakerIcon, onclick: () => speak(text) });
    return b;
  }

  renderIntro(item) {
    const s = settings();
    const isVerb = item.kind === "verb";
    const isSent = item.kind === "sentence";
    const en = mainEn(item);
    this.frame(
      h("div", { class: "tag" }, "Nowe" + (item.extra ? " · rozszerzenie" : "") + " · " + kindLabel(item)),
      isSent ? h("p", { class: "prompt-pl" }, item.pl) : null,
      h("div", { class: "big-word" }, en, this.speakBtn(isVerb ? `${item.en}, ${item.past}, ${item.pp}` : en)),
      !isSent ? h("p", { class: "pl" }, item.pl) : null,
      item.def ? h("p", { class: "def" }, item.def) : null,
      item.ex ? h("div", { class: "example" }, h("span", {}, item.ex), this.speakBtn(item.ex), item.exPl ? h("div", { class: "muted small" }, item.exPl) : null) : null,
      isSent ? altList(item) : null,
      h("div", { class: "row gap" },
        h("button", { class: "btn ghost", onclick: () => { this.grade(item, 4, true); this.queue = this.queue.filter((e) => e.id !== item.id); this.next(); } }, "Znam to"),
        h("button", { class: "btn primary grow", onclick: () => this.next() }, "Dalej")),
    );
    this.onEnter = () => this.next();
    if (s.autoSpeak) speak(isVerb ? `${item.en}, ${item.past}, ${item.pp}` : en);
  }

  render(item, type) {
    const fn = {
      mc_en_pl: () => this.mc(item, "en"), mc_pl_en: () => this.mc(item, "pl"), listen_mc: () => this.mc(item, "listen"),
      type: () => this.typeEx(item, "pl"), listen_type: () => this.typeEx(item, "listen"), cloze: () => this.clozeEx(item),
      tiles: () => this.tiles(item), verb: () => this.verbEx(item),
    }[type];
    fn();
  }

  // --- wybór z 4 odpowiedzi ---
  mc(item, mode) {
    const field = mode === "pl" ? "en" : "pl";
    const opts = shuffle([item, ...distractors(item, 3, field)]);
    const en = mainEn(item);
    const header = mode === "listen"
      ? [h("div", { class: "tag" }, "Posłuchaj i wybierz znaczenie"), h("div", { class: "center" }, this.speakBtn(en, true))]
      : mode === "en"
        ? [h("div", { class: "tag" }, "Co to znaczy?"), h("div", { class: "big-word" }, en, this.speakBtn(en))]
        : [h("div", { class: "tag" }, "Jak to powiedzieć po angielsku?"), h("div", { class: "big-word pl-word" }, item.pl)];
    const buttons = opts.map((o) => h("button", {
      class: "option", onclick: (e) => {
        const ok = o.id === item.id;
        buttons.forEach((b) => (b.disabled = true));
        e.currentTarget.classList.add(ok ? "right" : "wrong");
        buttons[opts.indexOf(item)].classList.add("right");
        if (mode === "pl" && settings().autoSpeak) speak(en);
        this.feedback(item, ok ? 3 : 1, { inline: true });
      },
    }, mode === "pl" ? mainEn(o) : o.pl));
    this.frame(...header, h("div", { class: "options" }, buttons));
    if (mode === "listen") setTimeout(() => speak(en), 250);
    else if (mode === "en" && settings().autoSpeak) speak(en);
  }

  // --- wpisywanie ---
  typeEx(item, mode) {
    const isSent = item.kind === "sentence";
    const input = h("textarea", { class: "answer", rows: isSent ? 3 : 1, autocapitalize: "off", autocomplete: "off", autocorrect: "off", spellcheck: "false", placeholder: "Wpisz po angielsku…" });
    const submit = (giveUp) => {
      const r = giveUp ? { ok: false, best: variants(item.en, isSent ? "||" : "/")[0] } : check(input.value, item.en, { sentence: isSent || item.kind === "phrase" });
      input.disabled = true;
      const g = r.ok === "exact" ? 3 : r.ok ? 2 : 1;
      this.feedback(item, g, { user: giveUp ? "" : input.value, result: r });
    };
    const mic = canListen() ? h("button", {
      class: "icon-btn", html: micIcon, "aria-label": "Powiedz", onclick: async (e) => {
        const b = e.currentTarget; b.classList.add("rec");
        try { const alts = await listen(); if (alts[0]) input.value = alts[0]; } catch { }
        b.classList.remove("rec");
      },
    }) : null;
    const en = mainEn(item);
    this.frame(
      h("div", { class: "tag" }, mode === "listen" ? "Posłuchaj i zapisz" : isSent ? "Przetłumacz zdanie" : "Napisz po angielsku"),
      mode === "listen" ? h("div", { class: "center" }, this.speakBtn(en, true)) : h("p", { class: isSent ? "prompt-pl" : "big-word pl-word" }, item.pl),
      mode !== "listen" && item.kind !== "sentence" && item.def ? h("p", { class: "def" }, item.def) : null,
      h("div", { class: "answer-row" }, input, mic),
      h("div", { class: "row gap" },
        h("button", { class: "btn ghost", onclick: () => submit(true) }, "Nie wiem"),
        h("button", { class: "btn primary grow", onclick: () => submit(false) }, "Sprawdź")),
    );
    this.onEnter = () => submit(false);
    if (mode === "listen") setTimeout(() => speak(en), 250);
    setTimeout(() => input.focus(), 50);
  }

  // --- luka w zdaniu ---
  clozeEx(item) {
    const c = clozeOf(item);
    const input = h("input", { class: "answer inline", autocapitalize: "off", autocomplete: "off", autocorrect: "off", spellcheck: "false" });
    const submit = (giveUp) => {
      input.disabled = true;
      let r = giveUp ? { ok: false } : check(input.value, c.answer);
      if (!r.ok && !giveUp && check(input.value, item.en).ok) r = { ok: "close", note: `Dobre słowo, ale w tym zdaniu forma: „${c.answer}”.` };
      this.feedback(item, r.ok === "exact" ? 3 : r.ok ? 2 : 1, { user: input.value, result: { ...r, best: c.answer }, showEx: true });
    };
    this.frame(
      h("div", { class: "tag" }, "Uzupełnij lukę"),
      h("p", { class: "cloze" }, c.before, input, c.after),
      h("p", { class: "muted" }, "Podpowiedź: ", h("b", {}, item.pl)),
      item.exPl ? h("p", { class: "muted small" }, item.exPl) : null,
      h("div", { class: "row gap" },
        h("button", { class: "btn ghost", onclick: () => submit(true) }, "Nie wiem"),
        h("button", { class: "btn primary grow", onclick: () => submit(false) }, "Sprawdź")),
    );
    this.onEnter = () => submit(false);
    setTimeout(() => input.focus(), 50);
  }

  // --- układanie zdania z kafelków ---
  tiles(item) {
    const target = variants(item.en, "||")[0];
    const tokens = target.replace(/[.!?]+$/, "").split(/\s+/);
    const others = [...ITEMS.values()].filter((i) => (i.kind === "sentence" || i.kind === "phrase") && i.id !== item.id);
    const extra = new Set();
    for (let tries = 0; extra.size < 3 && tries < 30; tries++) {
      const w = pick(pick(others).en.split("||")[0].replace(/[.!?,]/g, "").split(" "));
      if (w && !tokens.map((t) => t.toLowerCase()).includes(w.toLowerCase())) extra.add(w);
    }
    const bank = shuffle([...tokens, ...extra].map((t, i) => ({ t, i })));
    const chosen = [];
    const line = h("div", { class: "tile-line" });
    const pool = h("div", { class: "tile-pool" });
    const redraw = () => {
      line.replaceChildren(...chosen.map((c) => h("button", { class: "tile", onclick: () => { chosen.splice(chosen.indexOf(c), 1); redraw(); } }, c.t)));
      pool.replaceChildren(...bank.map((c) => h("button", { class: "tile" + (chosen.includes(c) ? " used" : ""), disabled: chosen.includes(c), onclick: () => { chosen.push(c); redraw(); } }, c.t)));
    };
    redraw();
    const submit = (giveUp) => {
      const text = chosen.map((c) => c.t).join(" ");
      const r = giveUp ? { ok: false, best: target } : check(text, item.en, { sentence: true });
      const g = r.ok === "exact" ? 3 : r.ok ? 2 : 1;
      [...pool.children, ...line.children].forEach((b) => (b.disabled = true));
      this.feedback(item, g, { user: giveUp ? "" : text, result: r });
    };
    this.frame(
      h("div", { class: "tag" }, "Ułóż zdanie po angielsku"),
      h("p", { class: "prompt-pl" }, item.pl),
      line, pool,
      h("div", { class: "row gap" },
        h("button", { class: "btn ghost", onclick: () => submit(true) }, "Nie wiem"),
        h("button", { class: "btn primary grow", onclick: () => submit(false) }, "Sprawdź")),
    );
    this.onEnter = () => submit(false);
  }

  // --- formy czasownika nieregularnego ---
  verbEx(item) {
    const i1 = h("input", { class: "answer", placeholder: "2. forma (past simple)", autocapitalize: "off", autocomplete: "off", autocorrect: "off", spellcheck: "false" });
    const i2 = h("input", { class: "answer", placeholder: "3. forma (past participle)", autocapitalize: "off", autocomplete: "off", autocorrect: "off", spellcheck: "false" });
    const submit = (giveUp) => {
      const a = giveUp ? false : check(i1.value, item.past).ok;
      const b = giveUp ? false : check(i2.value, item.pp).ok;
      i1.disabled = i2.disabled = true;
      i1.classList.add(a ? "right" : "wrong"); i2.classList.add(b ? "right" : "wrong");
      this.feedback(item, a && b ? 3 : a || b ? 1 : 1, { result: { ok: a && b ? "exact" : false, best: mainEn(item) } });
    };
    this.frame(
      h("div", { class: "tag" }, "Czasownik nieregularny"),
      h("div", { class: "big-word" }, item.en, this.speakBtn(item.en)),
      h("p", { class: "pl" }, item.pl),
      i1, i2,
      h("div", { class: "row gap" },
        h("button", { class: "btn ghost", onclick: () => submit(true) }, "Nie wiem"),
        h("button", { class: "btn primary grow", onclick: () => submit(false) }, "Sprawdź")),
    );
    this.onEnter = () => (document.activeElement === i1 ? i2.focus() : submit(false));
    setTimeout(() => i1.focus(), 50);
  }

  // --- ocena i informacja zwrotna ---
  grade(item, g, silent) {
    const first = !this.done.has(item.id);
    if (first) {
      this.done.add(item.id);
      const before = prog(item.id);
      (this.before ||= {})[item.id] = before;
      if (!before?.reps) { today().new++; this.stats.newCount++; }
      const next = review(before, g);
      next.lastG = g;
      S().progress[item.id] = next;
      today().reviews++;
      this.stats.answered++;
    }
    if (!silent) {
      if (g >= 2) { today().correct++; this.stats.correct++; } else { today().wrong++; this.stats.wrong++; }
    }
    // błędna odpowiedź – karta wraca jeszcze w tej sesji
    if (g === 1) this.queue.splice(Math.min(4, this.queue.length), 0, { id: item.id, step: "retry" });
    save();
  }

  feedback(item, g, { user, result, inline, showEx } = {}) {
    this.grade(item, g);
    const en = mainEn(item);
    const ex = this.root.querySelector(".ex");
    const ok = g >= 2;
    const box = h("div", { class: "feedback " + (g === 3 ? "good" : g === 2 ? "close" : "bad") });
    const title = g === 3 ? pick(["Świetnie!", "Dobrze!", "Brawo!", "Tak jest!"]) : g === 2 ? (result?.note || (result?.ok === "article" ? "Prawie – uważaj na a / an / the." : "Prawie – mała literówka.")) : "Jeszcze nie – zapamiętaj:";
    box.append(h("div", { class: "fb-title" }, title));
    if (!inline || !ok) {
      box.append(h("div", { class: "fb-answer" }, result?.best && item.kind !== "verb" ? result.best : en, this.speakBtn(result?.best || en)));
      if (user && !ok && item.kind !== "verb") {
        box.append(h("div", { class: "diff" }, "Twoja odpowiedź: ", h("span", { class: "strike" }, user)));
        const words = diffWords(user, result?.best || en);
        box.append(h("div", { class: "diff" }, "Brakowało: ", ...words.filter((w) => !w.ok).map((w) => h("span", { class: "miss" }, w.w + " "))));
      }
      if (item.kind !== "sentence") box.append(h("div", { class: "muted" }, item.pl));
      else { const alt = altList(item, result?.best); if (alt) box.append(alt); }
    }
    if ((showEx || !ok) && item.ex) box.append(h("div", { class: "example small" }, item.ex, item.exPl ? h("div", { class: "muted" }, item.exPl) : null));
    const actions = h("div", { class: "row gap" });
    if (!ok && user) {
      actions.append(h("button", {
        class: "btn ghost small", onclick: () => {
          // użytkownik uważa, że miał dobrze – poprawiamy ocenę
          S().progress[item.id] = { ...review(this.before?.[item.id], 3), lastG: 3 };
          this.queue = this.queue.filter((e) => !(e.id === item.id && e.step === "retry"));
          today().wrong--; today().correct++; this.stats.wrong--; this.stats.correct++;
          save(); this.next();
        },
      }, "Miałem dobrze"));
    }
    actions.append(h("button", { class: "btn primary grow", onclick: () => this.next() }, "Dalej"));
    box.append(actions);
    ex.append(box);
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
    if (settings().autoSpeak && item.kind !== "verb") speak(result?.best || en);
    else if (item.kind === "verb") speak(`${item.en}, ${item.past}, ${item.pp}`);
    this.onEnter = () => this.next();
  }

  finish() {
    this.stop();
    save(true);
    this.onEnd?.(this.stats);
  }
}

function altList(item, shown) {
  const vs = variants(item.en, "||").filter((v) => v !== shown);
  if (vs.length <= (shown ? 0 : 1)) return null;
  return h("div", { class: "muted small" }, "Też poprawnie: " + vs.slice(shown ? 0 : 1).join(" · "));
}

export function kindLabel(i) {
  return { word: "słowo", phrase: "zwrot", sentence: "zdanie", verb: "czasownik" }[i.kind];
}
