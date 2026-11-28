// Klasyczne fiszki: przesuń w prawo = znam, w lewo = nie znam, dotknij = odwróć.
// Wyniki trafiają do tego samego harmonogramu powtórek (FSRS) co reszta aplikacji.
import { ITEMS, allLessons, itemsOf, WORD_TOPICS, PHRASE_TOPICS, mainEn, LEVEL_TOPICS, LEVEL_NAMES } from "./content.js";
import { S, settings, save, today } from "./store.js";
import { review, level } from "./srs.js";
import { speak, stopSpeaking } from "./speech.js";
import { h, shuffle, speakerIcon, icon, confetti } from "./ui.js";

const prefs = () => { const p = (S().cardPrefs ||= { dir: "en", size: 20 }); p.level ||= "all"; return p; };
const levelOk = (i) => { const l = prefs().level; return l === "all" || (i.level || "A2") === l; };
const isCard = (i) => (i.kind === "word" || i.kind === "phrase" || i.kind === "verb") && !S().hidden[i.id];

function deckItems(deck) {
  const all = [...ITEMS.values()].filter(isCard).filter(levelOk);
  const p = S().progress;
  switch (deck.type) {
    case "mix": return all;
    case "due": return all.filter((i) => p[i.id]?.reps && p[i.id].due <= Date.now());
    case "new": return all.filter((i) => !p[i.id]?.reps);
    case "hard": return all.filter((i) => p[i.id]?.lapses > 0 || p[i.id]?.lastG === 1 || (p[i.id]?.reps && p[i.id].d > 7));
    case "known": return all.filter((i) => level(p[i.id]) >= 3);
    case "lesson": return itemsOf("L:" + deck.id).filter(isCard);
    case "topic": return [...ITEMS.values()].filter(isCard).filter((i) => (i.topic === deck.topic || i.topics?.includes(deck.topic)) && i.srcs.some((s) => s === "base" || s === "phrases" || s === "adv"));
    case "verbs": return itemsOf("verbs").filter(isCard);
    default: return all;
  }
}

function pickDeck(deck, size) {
  let items = deckItems(deck);
  const p = S().progress;
  if (deck.type === "mix") {
    // mix: najpierw zaległe, potem poznane, trochę nowych – wszystko przetasowane
    const due = shuffle(items.filter((i) => p[i.id]?.reps && p[i.id].due <= Date.now()));
    const seen = shuffle(items.filter((i) => p[i.id]?.reps && p[i.id].due > Date.now()));
    const fresh = shuffle(items.filter((i) => !p[i.id]?.reps));
    const known = [...due, ...seen].slice(0, Math.ceil(size * 0.7));
    items = [...known, ...fresh].slice(0, size);
    if (items.length < size) items = [...items, ...[...due, ...seen].slice(known.length)].slice(0, size);
    return shuffle(items);
  }
  return shuffle(items).slice(0, size);
}

const href = (deck) => "#/cards/" + encodeURIComponent(JSON.stringify(deck));

// ---------- Wybór talii ----------
export function viewDecks(app, page) {
  const pr = prefs();
  const count = (deck) => deckItems(deck).length;
  const deckTile = (deck, emoji, title, cls = "") => {
    const n = count(deck);
    return h("a", { class: "deck " + cls + (n ? "" : " empty"), href: n ? href(deck) : null },
      h("span", { class: "deck-emoji" }, emoji), h("b", {}, title), h("small", {}, `${n} kart`));
  };
  const seg = (key, opts, rerender) => h("div", { class: "seg" }, ...opts.map(([v, l]) => h("button", {
    class: pr[key] === v ? "on" : "", onclick: (e) => { pr[key] = v; save(); if (rerender) { const y = scrollY; app.replaceChildren(); viewDecks(app, page); scrollTo(0, y); return; } e.currentTarget.parentElement.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === e.currentTarget)); },
  }, l)));
  const lessons = [...allLessons()].sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  page("Fiszki", "Przesuń w prawo, jeśli znasz, w lewo, jeśli nie. Dotknij karty, żeby zobaczyć tłumaczenie.",
    h("div", { class: "card opts" },
      h("div", { class: "label" }, "Strona przednia"),
      seg("dir", [["en", "🇬🇧 angielski"], ["pl", "🇵🇱 polski"], ["mix", "🔀 na zmianę"]]),
      h("div", { class: "label", style: "margin-top:12px" }, "Poziom (dla talii u góry)"),
      seg("level", [["all", "Wszystkie"], ["A2", "A2"], ["B1", "B1"], ["B2", "B2"], ["C1", "C1"]], true),
      h("div", { class: "label", style: "margin-top:12px" }, "Liczba kart"),
      seg("size", [[10, "10"], [20, "20"], [40, "40"], [100, "100"]])),
    h("div", { class: "decks" },
      deckTile({ type: "mix" }, "🔀", "Mix – wszystko", "d-violet"),
      deckTile({ type: "due" }, "⏰", "Do powtórki", "d-amber"),
      deckTile({ type: "new" }, "✨", "Nowe słówka", "d-teal"),
      deckTile({ type: "hard" }, "🎯", "Trudne dla mnie", "d-rose"),
      deckTile({ type: "known" }, "✅", "Już znam – utrwal", "d-green"),
      deckTile({ type: "verbs" }, "🔁", "Czasowniki nieregularne", "d-blue")),
    lessons.length ? [h("h2", {}, "Z lekcji"), h("div", { class: "decks" }, ...lessons.map((L) => deckTile({ type: "lesson", id: L.id }, "📒", L.title)))] : null,
    ...["C1", "B2", "B1"].flatMap((lv) => [h("h2", {}, LEVEL_NAMES[lv]), h("div", { class: "decks" }, ...LEVEL_TOPICS[lv].map((t) => deckTile({ type: "topic", topic: t }, topicEmoji(t), t.replace(/^\w\d · /, ""), "lv-" + lv)))]),
    h("h2", {}, "A1–A2 · słówka podstawowe"),
    h("div", { class: "decks" }, ...WORD_TOPICS.map((t) => deckTile({ type: "topic", topic: t }, topicEmoji(t), t))),
    h("h2", {}, "A1–A2 · zwroty"),
    h("div", { class: "decks" }, ...PHRASE_TOPICS.map((t) => deckTile({ type: "topic", topic: t }, "💬", t))),
    h("a", { class: "btn ghost block", href: "#/base" }, "📚 Przeglądaj całą bazę i wyszukiwarkę"),
  );
}

function topicEmoji(t) {
  const sub = t.replace(/^\w\d · /, "");
  const adv = [["Phrasal", "🧗"], ["Kolokacje", "🔗"], ["Idiomy", "🎭"], ["Opinie", "💬"], ["Wyrażenia", "🧠"], ["Zaawansowane czas", "⚙️"], ["Zaawansowane przym", "💎"], ["Przymiotniki i opisy", "🎨"], ["Codzienne", "☀️"], ["Ludzie i emocje", "💞"], ["Praca", "💼"], ["Społeczeństwo", "🌍"]];
  const hit = adv.find(([k]) => sub.startsWith(k));
  if (hit && sub !== t) return hit[1];
  const m = [["Słowa-klucze", "🔑"], ["Czasowniki", "🏃"], ["Przymiotniki", "🎨"], ["Czas", "🗓️"], ["Ludzie", "👨‍👩‍👧"], ["Dom", "🏠"], ["Jedzenie", "🍽️"], ["Praca", "💼"], ["Miasto", "🚆"], ["Zakupy", "🛍️"], ["Zdrowie", "🩺"], ["Uczucia", "💭"], ["Natura", "🌦️"], ["Technologia", "📱"], ["Społeczeństwo", "🏛️"]];
  return (m.find(([k]) => t.startsWith(k)) || [, "📘"])[1];
}

// ---------- Sesja fiszek ----------
export function viewCards(app, arg, back, onLeave) {
  let deck = { type: "mix" };
  try { deck = JSON.parse(arg); } catch { }
  const pr = prefs();
  let queue = pickDeck(deck, pr.size).map((i) => ({ id: i.id }));
  const total = queue.length;
  const graded = new Set();
  const history = [];         // do cofania
  const stats = { known: 0, unknown: 0 };
  const unknownIds = new Set();
  let lastActivity = Date.now();
  const timer = setInterval(() => { if (!document.hidden && Date.now() - lastActivity < 90000) { today().seconds += 5; save(); } }, 5000);
  onLeave(() => { clearInterval(timer); stopSpeaking(); });

  const stage = h("div", { class: "fc-stage" });
  const counter = h("span", { class: "muted small" });
  const bar = h("div", { class: "bar-fill" });
  const tally = h("div", { class: "fc-tally" });
  const undoBtn = h("button", { class: "fc-btn small", "aria-label": "Cofnij", disabled: true, onclick: () => undo() }, "↶");

  app.append(
    h("div", { class: "session-top" }, h("a", { class: "icon-btn", href: "#/cards", html: icon("close") }), h("div", { class: "bar" }, bar), counter),
    tally, stage,
    h("div", { class: "fc-actions" },
      undoBtn,
      h("button", { class: "fc-btn no", "aria-label": "Nie znam", onclick: () => swipe(-1) }, h("span", { html: icon("x", 30) })),
      h("button", { class: "fc-btn flip", "aria-label": "Odwróć", onclick: () => flip() }, "↻"),
      h("button", { class: "fc-btn yes", "aria-label": "Znam", onclick: () => swipe(1) }, h("span", { html: icon("check", 30) })),
      h("button", { class: "fc-btn small", "aria-label": "Posłuchaj", html: speakerIcon, onclick: () => cur && speak(sayOf(cur.item)) })),
    h("p", { class: "muted small center fc-help" }, "← nie znam · dotknij = odwróć · znam →"),
  );
  document.body.classList.add("in-session");

  let cur = null;
  const sayOf = (i) => (i.kind === "verb" ? `${i.en}, ${i.past}, ${i.pp}` : mainEn(i));

  function updateTop() {
    const done = stats.known + stats.unknown;
    counter.textContent = `${Math.min(graded.size, total)}/${total}`;
    bar.style.width = `${total ? (graded.size / total) * 100 : 100}%`;
    tally.replaceChildren(h("span", { class: "t-no" }, `✕ ${stats.unknown}`), h("span", { class: "t-yes" }, `✓ ${stats.known}`));
    undoBtn.disabled = !history.length;
    return done;
  }

  function faceEn(i) {
    return [h("div", { class: "fc-word" }, mainEn(i)), i.kind === "verb" ? h("div", { class: "fc-sub" }, "formy: ? – ?") : null];
  }
  function facePl(i) { return [h("div", { class: "fc-word pl" }, i.pl)]; }

  function backSide(i, frontIsEn) {
    const ex = i.examples?.[0];
    return [
      h("div", { class: "fc-word" + (frontIsEn ? " pl" : "") }, frontIsEn ? i.pl : mainEn(i)),
      i.kind === "verb" ? h("div", { class: "fc-forms" }, `${i.en} – ${i.past} – ${i.pp}`) : null,
      !frontIsEn ? null : h("div", { class: "fc-sub" }, mainEn(i)),
      i.def ? h("div", { class: "fc-def" }, i.def) : null,
      ex ? h("div", { class: "fc-ex" }, ex[0], ex[1] ? h("div", { class: "muted small" }, ex[1]) : null) : null,
      i.mistake ? h("div", { class: "fc-warn" }, "⚠️ ", i.mistake) : null,
    ];
  }

  function show() {
    updateTop();
    const entry = queue[0];
    if (!entry) return finish();
    const item = ITEMS.get(entry.id);
    if (!item) { queue.shift(); return show(); }
    const frontIsEn = pr.dir === "en" || (pr.dir === "mix" && Math.random() < 0.5);
    const p = S().progress[item.id];
    const badge = !p?.reps ? "nowe" : level(p) >= 4 ? "dobrze znane" : level(p) >= 2 ? "w trakcie" : "do nauki";
    const card = h("div", { class: "fc" },
      h("div", { class: "fc-inner" },
        h("div", { class: "fc-face front" },
          h("div", { class: "fc-meta" }, h("span", { class: "fc-badge" }, (item.level ? item.level + " · " : "") + badge), h("span", {}, frontIsEn ? "🇬🇧" : "🇵🇱")),
          h("div", { class: "fc-center" }, ...(frontIsEn ? faceEn(item) : facePl(item)).filter(Boolean)),
          h("div", { class: "fc-hint" }, "dotknij, aby odwrócić")),
        h("div", { class: "fc-face back" },
          h("div", { class: "fc-meta" }, h("span", { class: "fc-badge" }, item.topic || ""), h("span", {}, frontIsEn ? "🇵🇱" : "🇬🇧")),
          h("div", { class: "fc-center" }, ...backSide(item, frontIsEn).filter(Boolean)))),
      h("div", { class: "fc-stamp yes" }, "ZNAM"),
      h("div", { class: "fc-stamp no" }, "NIE ZNAM"));
    // następna karta widoczna pod spodem
    const nextItem = queue[1] && ITEMS.get(queue[1].id);
    stage.replaceChildren(...[nextItem ? h("div", { class: "fc under" }, h("div", { class: "fc-inner" }, h("div", { class: "fc-face front" }))) : null, card].filter(Boolean));
    cur = { item, card, frontIsEn, flipped: false };
    attachDrag(card);
    if (frontIsEn && settings().autoSpeak) speak(sayOf(item));
  }

  function flip() {
    if (!cur) return;
    cur.flipped = !cur.flipped;
    cur.card.classList.toggle("flipped", cur.flipped);
    if (cur.flipped && !cur.frontIsEn && settings().autoSpeak) speak(sayOf(cur.item));
    lastActivity = Date.now();
  }

  function attachDrag(card) {
    let x0 = 0, y0 = 0, dx = 0, dy = 0, dragging = false, moved = false;
    card.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; dragging = true; moved = false; x0 = e.clientX; y0 = e.clientY; card.setPointerCapture(e.pointerId); card.style.transition = "none"; });
    card.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      dx = e.clientX - x0; dy = e.clientY - y0;
      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) moved = true;
      card.style.transform = `translate(${dx}px, ${dy * 0.3}px) rotate(${dx / 18}deg)`;
      card.style.setProperty("--yes", Math.max(0, Math.min(1, dx / 110)));
      card.style.setProperty("--no", Math.max(0, Math.min(1, -dx / 110)));
    });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      card.style.transition = "";
      if (Math.abs(dx) > 100) return swipe(dx > 0 ? 1 : -1);
      card.style.transform = ""; card.style.setProperty("--yes", 0); card.style.setProperty("--no", 0);
      if (!moved) flip();
      dx = dy = 0;
    };
    card.addEventListener("pointerup", end);
    card.addEventListener("pointercancel", end);
  }

  function swipe(dir) {
    if (!cur) return;
    const { item, card } = cur;
    cur = null;
    lastActivity = Date.now();
    card.style.transition = "transform .3s ease-in, opacity .3s";
    card.style.transform = `translate(${dir * 140}%, -20px) rotate(${dir * 22}deg)`;
    card.style.opacity = "0";
    card.style.setProperty(dir > 0 ? "--yes" : "--no", 1);
    navigator.vibrate?.(dir > 0 ? 15 : [20, 40, 20]);

    const snapshot = { queue: [...queue], prog: S().progress[item.id], graded: graded.has(item.id), stats: { ...stats }, unknown: unknownIds.has(item.id), day: { ...today() } };
    history.push({ id: item.id, snapshot });
    queue.shift();
    if (!graded.has(item.id)) {
      graded.add(item.id);
      const before = S().progress[item.id];
      if (!before?.reps) today().new++;
      S().progress[item.id] = { ...review(before, dir > 0 ? 3 : 1), lastG: dir > 0 ? 3 : 1 };
      today().reviews++;
    }
    if (dir > 0) { stats.known++; today().correct++; today().xp = (today().xp || 0) + 2; unknownIds.delete(item.id); }
    else {
      stats.unknown++; today().wrong++; unknownIds.add(item.id);
      // nieznana karta wraca jeszcze w tej talii (kilka kart dalej)
      queue.splice(Math.min(queue.length, 4 + Math.floor(Math.random() * 3)), 0, { id: item.id });
    }
    save();
    setTimeout(show, 220);
  }

  function undo() {
    const last = history.pop();
    if (!last) return;
    const s = last.snapshot;
    queue = s.queue;
    if (s.prog) S().progress[last.id] = s.prog; else delete S().progress[last.id];
    if (!s.graded) graded.delete(last.id);
    Object.assign(stats, s.stats);
    if (s.unknown) unknownIds.add(last.id); else unknownIds.delete(last.id);
    Object.assign(today(), s.day);
    save(); show();
  }

  function finish() {
    clearInterval(timer);
    document.body.classList.remove("in-session");
    stage.parentElement?.querySelector(".fc-actions")?.remove();
    stage.parentElement?.querySelector(".fc-help")?.remove();
    const all = stats.known + stats.unknown;
    if (all >= 5) confetti();
    const hard = [...graded].filter((id) => S().progress[id]?.lastG === 1);
    stage.replaceChildren(h("div", { class: "done" },
      h("div", { class: "big-emoji" }, total ? "🎉" : "🗂️"),
      h("h2", {}, total ? "Talia przerobiona!" : "Ta talia jest pusta"),
      total ? h("div", { class: "done-stats three" },
        h("div", {}, h("b", {}, String(graded.size)), h("small", {}, "kart")),
        h("div", {}, h("b", { class: "t-yes" }, String(graded.size - hard.length)), h("small", {}, "znałem")),
        h("div", {}, h("b", { class: "t-no" }, String(hard.length)), h("small", {}, "do nauki"))) : null,
      hard.length ? h("div", { class: "card table left" }, h("div", { class: "label" }, "Do powtórzenia"),
        ...hard.map((id) => { const i = ITEMS.get(id); return h("div", { class: "item-row" }, h("div", { class: "grow" }, h("div", { class: "en" }, mainEn(i)), h("div", { class: "muted small" }, i.pl)), h("button", { class: "icon-btn speak", html: speakerIcon, onclick: () => speak(sayOf(i)) })); })) : null,
      h("a", { class: "btn primary block", href: href({ ...deck, n: Date.now() }) }, "Nowa talia z tego zestawu"),
      h("a", { class: "btn ghost block", href: "#/cards" }, "Wybierz inne fiszki")));
    tally.remove();
  }

  if (!total) return finish();
  show();
}
