import { LEVEL_TOPICS, LEVEL_NAMES } from "./content.js";
import { build, ITEMS, allLessons, itemsOf, PATTERNS, WORD_TOPICS, PHRASE_TOPICS, mainEn, norm, sentencesOf, examplesOf } from "./content.js";
import { S, settings, save, today, streak, exportData, importData, resetAll, todayKey, totalXp } from "./store.js";
import { Session, dueItems, newCandidates, newLeftToday, scopeItems } from "./session.js";
import { level } from "./srs.js";
import { speak, speakSequence, stopSpeaking, onSpeechFail, voiceInfo, canListen, listen } from "./speech.js";
import { h, toast, speakerIcon, micIcon, safeHtml, pick, icon, confetti } from "./ui.js";
import { viewChatList, viewChat } from "./chat.js";
import { viewDecks, viewCards } from "./cards.js";
import { lessonPrompt, expandPrompt, parseLessonJSON, parseSimple, mergeLesson, askClaude, slug } from "./importer.js";

const app = document.getElementById("app");
const nav = document.getElementById("nav");
let session = null;
let leaveFn = null;

build();

onSpeechFail(() => toast("🔇 Nie słychać lektora? Na iPhonie wyłącz tryb cichy (przełącznik z boku telefonu) i podgłośnij.", 6000));

// ---------- Router ----------
const routes = {
  home: viewHome, lessons: viewLessons, lesson: viewLesson, add: viewAdd, expand: viewExpand,
  grammar: viewGrammar, pattern: viewPattern, verbs: viewVerbs, base: viewBase, topic: viewTopic,
  settings: viewSettings, learn: viewLearn, help: viewHelp,
  cards: (arg) => (arg ? viewCards(app, arg, back("cards", "Fiszki"), (fn) => (leaveFn = fn)) : viewDecks(app, page)),
  chat: (id) => (id ? viewChat(app, id, back("chat", "Rozmowy")) : viewChatList(app, page)),
};
function go(path) { location.hash = "#/" + path; }
function route() {
  if (session) { session.stop(); session = null; }
  if (leaveFn) { leaveFn(); leaveFn = null; }
  stopSpeaking();
  const [name, ...rest] = location.hash.replace(/^#\/?/, "").split("/");
  const arg = rest.map(decodeURIComponent).join("/");
  document.body.classList.toggle("in-session", name === "learn" || (name === "cards" && rest.length > 0));
  document.body.classList.remove("in-chat");
  nav.querySelectorAll("a").forEach((a) => a.classList.toggle("active", a.dataset.tab === tabOf(name || "home")));
  app.replaceChildren();
  (routes[name] || viewHome)(arg);
  window.scrollTo(0, 0);
}
const tabOf = (n) => ({ lesson: "lessons", add: "lessons", expand: "lessons", pattern: "grammar", verbs: "grammar", topic: "cards", base: "cards", help: "settings" }[n] || n);
addEventListener("hashchange", route);

// Ikony w dolnym menu
nav.querySelectorAll("a").forEach((a) => { a.querySelector("span").innerHTML = icon(a.dataset.icon, 24); });

// ---------- Pomocnicze ----------
const clean = (kids) => kids.flat().filter((k) => k != null && k !== false);
const page = (title, sub, ...kids) => app.append(h("header", { class: "page-head" }, h("h1", {}, title), sub ? h("p", { class: "muted" }, sub) : null), ...clean(kids));
const back = (path, label = "Wróć") => h("a", { class: "back", href: "#/" + path }, "‹ " + label);
const speakBtn = (text, cls = "") => h("button", { class: "icon-btn speak " + cls, html: speakerIcon, "aria-label": "Posłuchaj", onclick: (e) => { e.preventDefault(); e.stopPropagation(); speak(text); } });
const dots = (lv) => h("span", { class: "dots", title: `Poziom ${lv}/5` }, ...[1, 2, 3, 4, 5].map((i) => h("i", { class: i <= lv ? "on" : "" })));
const learnHref = (scope) => "#/learn/" + encodeURIComponent(JSON.stringify(scope));

function progressOf(items) {
  const p = S().progress;
  const learned = items.filter((i) => p[i.id]?.reps).length;
  const strong = items.filter((i) => level(p[i.id]) >= 3).length;
  return { total: items.length, learned, strong, pct: items.length ? Math.round((learned / items.length) * 100) : 0 };
}
const miniBar = (pct, cls = "") => h("div", { class: "bar thin " + cls }, h("div", { class: "bar-fill", style: `width:${pct}%` }));
const levelOf = (xp) => { let lv = 1, need = 200; while (xp >= need) { xp -= need; lv++; need = Math.round(need * 1.25); } return { lv, cur: xp, need }; };

function toggleHidden(i, btn) {
  if (S().hidden[i.id]) delete S().hidden[i.id]; else S().hidden[i.id] = true;
  save();
  btn.closest(".item-row, .word-card")?.classList.toggle("hidden-item", !!S().hidden[i.id]);
  btn.textContent = S().hidden[i.id] ? "Przywróć do nauki" : "Znam – nie ucz";
}

// Wiersz listy (baza, czasowniki)
function itemRow(i) {
  const p = S().progress[i.id];
  return h("div", { class: "item-row" + (S().hidden[i.id] ? " hidden-item" : "") },
    h("div", { class: "grow" },
      h("div", { class: "en" }, mainEn(i)),
      h("div", { class: "muted small" }, i.pl)),
    dots(level(p)),
    speakBtn(i.kind === "verb" ? `${i.en}, ${i.past}, ${i.pp}` : mainEn(i)));
}

// Rozwijana karta słowa (lekcje): przykłady, kolokacje, rodzina, błędy
function wordCard(i) {
  const p = S().progress[i.id];
  const exs = i.examples || [];
  const body = h("div", { class: "wc-body" },
    i.def ? h("p", { class: "def" }, i.def) : null,
    ...exs.map(([e, pl]) => h("div", { class: "example" }, h("div", { class: "grow" }, h("div", {}, e), pl ? h("div", { class: "muted small" }, pl) : null), speakBtn(e))),
    i.coll?.length ? h("div", { class: "chips" }, ...i.coll.map((c) => h("button", { class: "chip", onclick: () => speak(c) }, c))) : null,
    i.family ? h("div", { class: "info-line" }, h("span", { class: "label" }, "Rodzina wyrazów"), h("div", {}, i.family)) : null,
    i.mistake ? h("div", { class: "warn" }, "⚠️ ", i.mistake) : null,
    h("button", { class: "link-btn", onclick: (e) => toggleHidden(i, e.currentTarget) }, S().hidden[i.id] ? "Przywróć do nauki" : "Znam – nie ucz"));
  const card = h("div", { class: "word-card" + (S().hidden[i.id] ? " hidden-item" : "") },
    h("div", { class: "wc-head", onclick: () => card.classList.toggle("open") },
      h("div", { class: "grow" }, h("div", { class: "en" }, mainEn(i)), h("div", { class: "muted small" }, i.pl)),
      dots(level(p)), speakBtn(mainEn(i)), h("span", { class: "chev", html: icon("chevron", 18) })),
    body);
  return card;
}

const TIPS = [
  "Mów odpowiedzi na głos, zanim klikniesz. Tak zapamiętujesz mocniej niż przy samym czytaniu.",
  "Lepiej 20 minut codziennie niż 2 godziny raz w tygodniu. Powtórki działają, gdy są regularne.",
  "Brakuje Ci słowa w rozmowie? Opisz je: „the thing you use to…”. To też umiejętność!",
  "Dodaj lekcję do aplikacji tego samego dnia. Wtedy pierwsza powtórka trafia w idealny moment.",
  "Błędy są dobre: karta, na której się mylisz, wraca częściej i tak powstaje trwała pamięć.",
  "Ucz się całych połączeń: „make a decision”, a nie samo „decision”.",
  "Po każdej lekcji odpowiedz na głos na pytania z zakładki „Mów”. Najpierw sam, potem porównaj z przykładem.",
  "Shadowing: włącz dialog i powtarzaj za lektorem, zdanie po zdaniu, z tym samym rytmem.",
];

// ---------- Dziś ----------
function viewHome() {
  const d = today();
  const due = dueItems().length;
  const fresh = Math.min(newLeftToday(), newCandidates().length);
  const mins = Math.floor(d.seconds / 60);
  const goal = settings().goalMinutes;
  const pct = Math.min(100, Math.round((mins / goal) * 100));
  const mistakes = scopeItems({ type: "mistakes" }).length;
  const known = Object.values(S().progress).filter((p) => level(p) >= 3).length;
  const lessons = [...allLessons()].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const latest = lessons[0];
  const hour = new Date().getHours();
  const xp = levelOf(totalXp());
  const st = streak();

  // aktywność z ostatnich 7 dni
  const week = [...Array(7)].map((_, k) => {
    const dt = new Date(); dt.setDate(dt.getDate() - (6 - k));
    const day = S().days[todayKey(dt)] || {};
    return { label: ["Nd", "Pn", "Wt", "Śr", "Cz", "Pt", "So"][dt.getDay()], m: Math.round((day.seconds || 0) / 60), today: k === 6 };
  });
  const maxM = Math.max(goal, ...week.map((w) => w.m));

  app.append(
    h("section", { class: "hero" },
      h("div", { class: "hero-top" },
        h("div", {},
          h("div", { class: "hero-hello" }, hour < 12 ? "Dzień dobry 👋" : hour < 18 ? "Cześć 👋" : "Dobry wieczór 👋"),
          h("div", { class: "hero-sub" }, `Poziom ${xp.lv} · ${totalXp()} XP`)),
        h("div", { class: "row gap" },
          h("div", { class: "streak" + (st ? " on" : "") }, h("span", {}, "🔥"), h("b", {}, String(st))),
          h("a", { class: "hero-gear", href: "#/settings", "aria-label": "Ustawienia", html: icon("settings", 20) }))),
      h("div", { class: "hero-main" },
        h("div", { class: "ring big", style: `--p:${pct}` }, h("div", {}, h("b", {}, String(mins)), h("small", {}, `/ ${goal} min`))),
        h("div", { class: "grow" },
          h("div", { class: "hero-title" }, due + fresh > 0 ? "Dzisiejsza sesja" : "Plan na dziś zrobiony! 🎉"),
          h("div", { class: "hero-counts" },
            h("span", {}, h("b", {}, String(due)), " powtórek"),
            h("span", {}, h("b", {}, String(fresh)), " nowych")),
          h("div", { class: "lvbar" }, h("div", { style: `width:${Math.round((xp.cur / xp.need) * 100)}%` })))),
      h("a", { class: "btn hero-btn", href: learnHref(due + fresh > 0 ? { type: "daily" } : { type: "daily", extraNew: 10, n: Date.now() }) },
        h("span", { html: icon("play", 18) }), due + fresh > 0 ? "Zaczynamy" : "Chcę więcej – 10 nowych")),

    h("div", { class: "tiles" },
      tile("lessons", "book", "Lekcje", `${lessons.length} ${lessons.length === 1 ? "lekcja" : "lekcji"}`, "t-violet"),
      tile("chat", "chat", "Rozmowa z AI", "scenki i luźna rozmowa", "t-teal"),
      tile("grammar", "puzzle", "Budowanie zdań", `${PATTERNS.length} schematów`, "t-violet"),
      tile("cards", "cards", "Fiszki", `${known} dobrze znanych słów`, "t-amber"),
      mistakes ? h("a", { class: "tile t-rose", href: learnHref({ type: "mistakes" }) }, h("span", { class: "tile-ic", html: icon("target") }), h("b", {}, "Moje błędy"), h("small", {}, `${mistakes} do poprawy`))
        : tile("add", "plus", "Dodaj lekcję", "po zajęciach", "t-rose")),

    latest ? lessonCard(latest, "Ostatnia lekcja") : null,

    h("div", { class: "card" },
      h("div", { class: "row" }, h("b", { class: "grow" }, "Ostatnie 7 dni"), h("span", { class: "muted small" }, `cel: ${goal} min`)),
      h("div", { class: "week" }, ...week.map((w) => h("div", { class: "wk" + (w.today ? " today" : "") },
        h("div", { class: "wk-bar" }, h("div", { class: w.m >= goal ? "done" : "", style: `height:${Math.max(4, (w.m / maxM) * 100)}%` })),
        h("small", {}, w.label))))),

    h("div", { class: "tip" }, h("b", {}, "💡 Wskazówka: "), pick(TIPS)),
  );
}

function tile(path, ic, title, sub, cls) {
  return h("a", { class: "tile " + cls, href: "#/" + path }, h("span", { class: "tile-ic", html: icon(ic) }), h("b", {}, title), h("small", {}, sub));
}

function lessonCard(L, label) {
  const pr = progressOf(itemsOf("L:" + L.id));
  const due = dueItems({ type: "lesson", id: L.id }).length;
  return h("a", { class: "lesson-card", href: "#/lesson/" + encodeURIComponent(L.id) },
    h("div", { class: "lc-top" }, label ? h("span", { class: "pill" }, label) : null, L.level ? h("span", { class: "pill soft" }, L.level) : null, due ? h("span", { class: "pill warm" }, `${due} do powtórki`) : null),
    h("div", { class: "lc-title" }, L.title),
    L.summary ? h("div", { class: "lc-sum" }, L.summary) : null,
    h("div", { class: "lc-foot" }, h("span", {}, `${pr.learned}/${pr.total} poznanych`), miniBar(pr.pct, "light")));
}

// ---------- Sesja ----------
function viewLearn(arg) {
  let scope = { type: "daily" };
  try { scope = JSON.parse(arg); } catch { }
  const wrap = h("div", { class: "session" });
  app.append(wrap);
  session = new Session(wrap, scope, {
    extraNew: scope.extraNew || 0,
    onEnd: (st) => {
      session = null;
      document.body.classList.remove("in-session");
      const total = st.correct + st.wrong;
      const acc = total ? Math.round((st.correct / total) * 100) : 0;
      if (st.answered >= 5) confetti();
      wrap.replaceChildren(h("div", { class: "done" },
        h("div", { class: "big-emoji" }, st.answered ? (acc >= 80 ? "🏆" : "💪") : "✅"),
        h("h2", {}, st.answered ? (acc >= 80 ? "Świetna sesja!" : "Dobra robota!") : "Nic do powtórki"),
        st.answered ? h("div", { class: "done-stats" },
          h("div", {}, h("b", {}, `+${st.xp}`), h("small", {}, "XP")),
          h("div", {}, h("b", {}, `${acc}%`), h("small", {}, "poprawnych")),
          h("div", {}, h("b", {}, String(st.newCount)), h("small", {}, "nowych")),
          h("div", {}, h("b", {}, String(st.bestCombo)), h("small", {}, "najlepsza seria")))
          : h("p", { class: "muted" }, "W tym zakresie nie ma teraz kart do nauki."),
        h("p", { class: "muted" }, `Dziś: ${Math.floor(today().seconds / 60)} z ${settings().goalMinutes} minut`),
        h("a", { class: "btn primary block", href: learnHref({ ...scope, extraNew: 10, n: Date.now() }) }, "Jeszcze 10 nowych"),
        h("a", { class: "btn ghost block", href: "#/home" }, "Wróć do ekranu głównego")));
    },
  });
  if (!session.queue.length) return session.finish();
  session.start();
}

// ---------- Lekcje ----------
function viewLessons() {
  const lessons = [...allLessons()].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  page("Moje lekcje", "Materiał z Twoich zajęć, rozbudowany o powiązane słowa, dialogi i ćwiczenia.",
    h("a", { class: "btn primary block", href: "#/add" }, h("span", { html: icon("plus", 18) }), "Dodaj lekcję"),
    lessons.map((L) => lessonCard(L)),
    !lessons.length ? h("p", { class: "muted" }, "Nie masz jeszcze lekcji.") : null);
}

const findLesson = (id) => allLessons().find((l) => l.id === id);
const isUserLesson = (id) => S().lessons.some((l) => l.id === id);
function ensureUserCopy(L) {
  if (!isUserLesson(L.id)) { const c = structuredClone(L); S().lessons.push(c); return c; }
  return S().lessons.find((l) => l.id === L.id);
}

let lessonTab = "words";
function viewLesson(id) {
  const L = findLesson(id);
  if (!L) return page("Nie znaleziono lekcji", null, back("lessons"));
  const items = itemsOf("L:" + L.id);
  const pr = progressOf(items);
  const due = dueItems({ type: "lesson", id: L.id }).length;
  const fresh = Math.min(newCandidates({ type: "lesson", id: L.id }).length, 15);
  const extraSet = new Set((L.words || []).filter((w) => w.extra).map((w) => norm(w.en)));
  const words = items.filter((i) => i.kind === "word");
  const core = words.filter((i) => !extraSet.has(norm(i.en)));
  const extra = words.filter((i) => extraSet.has(norm(i.en)));
  const phrases = items.filter((i) => i.kind === "phrase");
  const sents = sentencesOf(L);

  const tabs = [
    ["words", "Słówka", core.length + extra.length],
    ["dialogues", "Dialogi", (L.dialogues || []).length],
    ["sentences", "Zdania", sents.length],
    ["grammar", "Gramatyka", (L.grammar || []).length],
    ["speaking", "Mów", (L.speaking || L.questions || []).length],
    ["notes", "Notatki", (L.notes || []).length],
  ].filter((t) => t[2] > 0);
  if (!tabs.some((t) => t[0] === lessonTab)) lessonTab = "words";
  const content = h("div", { class: "tab-content" });
  const tabBar = h("div", { class: "tabs" }, ...tabs.map(([k, label, n]) => h("button", {
    class: "tab" + (k === lessonTab ? " active" : ""), onclick: (e) => {
      lessonTab = k; tabBar.querySelectorAll(".tab").forEach((b) => b.classList.remove("active")); e.currentTarget.classList.add("active"); renderTab();
    },
  }, label, h("small", {}, String(n)))));

  const renderTab = () => {
    stopSpeaking();
    const box = [];
    if (lessonTab === "words") {
      box.push(h("p", { class: "muted small" }, "Dotknij słowa, żeby zobaczyć przykłady, kolokacje i typowe błędy."));
      if (core.length) box.push(h("h3", {}, `Z lekcji (${core.length})`), ...core.map(wordCard));
      if (extra.length) box.push(h("h3", {}, `Rozszerzenie: przydatne w tym temacie (${extra.length})`), ...extra.map(wordCard));
      if (phrases.length) box.push(h("h3", {}, "Gotowe zwroty do rozmowy"), ...phrases.map((i) => h("div", { class: "item-row" }, h("div", { class: "grow" }, h("div", { class: "en" }, i.en), h("div", { class: "muted small" }, i.pl)), speakBtn(i.en))));
    }
    if (lessonTab === "dialogues") box.push(...(L.dialogues || []).map(dialogueView));
    if (lessonTab === "sentences") {
      box.push(h("p", { class: "muted small" }, "Spróbuj powiedzieć zdanie na głos, zanim odsłonisz odpowiedź."),
        ...sents.map((s) => {
          const ans = h("div", { class: "reveal-ans", hidden: true }, h("div", { class: "row gap" }, h("b", { class: "grow" }, s.en.split("||")[0]), speakBtn(s.en)),
            s.en.includes("||") ? h("div", { class: "muted small" }, "Też: " + s.en.split("||").slice(1).join(" · ")) : null);
          return h("div", { class: "reveal", onclick: () => { ans.hidden = false; } }, h("div", {}, s.pl), ans);
        }));
    }
    if (lessonTab === "grammar") box.push(...(L.grammar || []).map(grammarBox));
    if (lessonTab === "speaking") box.push(h("p", { class: "muted small" }, "Odpowiedz na głos przez 30–60 sekund. Użyj słówek z lekcji. Potem porównaj z przykładową odpowiedzią."),
      ...(L.speaking || (L.questions || []).map((q) => ({ q }))).map(speakingCard));
    if (lessonTab === "notes") box.push(h("ul", { class: "notes card" }, ...(L.notes || []).map((n) => h("li", {}, n))));
    content.replaceChildren(...clean(box));
  };

  app.append(
    back("lessons", "Lekcje"),
    h("section", { class: "lesson-hero" },
      h("div", { class: "lc-top" }, L.level ? h("span", { class: "pill soft" }, L.level) : null, L.date ? h("span", { class: "pill soft" }, L.date) : null),
      h("h1", {}, L.title),
      L.summary ? h("p", {}, L.summary) : null,
      h("div", { class: "lh-stats" },
        h("div", {}, h("b", {}, `${pr.learned}/${pr.total}`), h("small", {}, "poznanych")),
        h("div", {}, h("b", {}, String(pr.strong)), h("small", {}, "dobrze znanych")),
        h("div", {}, h("b", {}, String(due)), h("small", {}, "do powtórki"))),
      miniBar(pr.pct, "light"),
      h("a", { class: "btn hero-btn", href: learnHref({ type: "lesson", id: L.id }) }, h("span", { html: icon("play", 18) }), `Ucz się tej lekcji · ${due + fresh} kart`)),
    h("a", { class: "btn ghost block", href: "#/expand/" + encodeURIComponent(L.id) }, "✨ Rozbuduj lekcję: więcej słówek, zdań i dialogów"),
    tabBar, content,
    h("div", { class: "row gap wrap lesson-tools" },
      h("button", { class: "btn ghost small", onclick: () => copy(JSON.stringify(L, null, 1), "Skopiowano lekcję (JSON)") }, "Kopiuj JSON"),
      isUserLesson(L.id) ? h("button", {
        class: "btn danger small", onclick: () => {
          if (!confirm(`Usunąć lekcję „${L.title}”? Postęp słówek zostanie zachowany.`)) return;
          S().lessons = S().lessons.filter((l) => l.id !== L.id); save(true); build(); go("lessons");
        },
      }, "Usuń lekcję") : null),
  );
  renderTab();
}

function dialogueView(d) {
  const people = [...new Set(d.lines.map((l) => l[0]))];
  let showPl = false;
  const rows = d.lines.map(([who, en, pl]) => {
    const tr = h("div", { class: "msg-pl", hidden: true }, pl);
    return h("div", { class: "msg " + (people.indexOf(who) % 2 ? "right" : "left"), onclick: () => speak(en) },
      h("div", { class: "msg-who" }, who), h("div", { class: "msg-en" }, en), tr);
  });
  const playBtn = h("button", {
    class: "btn primary small", onclick: () => {
      speakSequence(d.lines.map((l) => l[1]), (i) => rows.forEach((r, k) => r.classList.toggle("playing", k === i)));
    },
  }, h("span", { html: icon("play", 16) }), "Odtwórz cały");
  return h("div", { class: "card dialogue" },
    h("div", { class: "card-title" }, d.title), d.setting ? h("div", { class: "muted small" }, d.setting) : null,
    h("div", { class: "row gap wrap", style: "margin:10px 0" }, playBtn,
      h("button", { class: "btn ghost small", onclick: (e) => { showPl = !showPl; rows.forEach((r) => (r.querySelector(".msg-pl").hidden = !showPl)); e.currentTarget.textContent = showPl ? "Ukryj tłumaczenie" : "Pokaż tłumaczenie"; } }, "Pokaż tłumaczenie")),
    h("div", { class: "chat" }, ...rows),
    h("p", { class: "muted small" }, "Dotknij wiadomości, żeby ją usłyszeć. Zdania z dialogu trafiają też do ćwiczeń."));
}

function speakingCard(s) {
  const model = s.model ? h("div", { class: "model", hidden: true }, h("div", { class: "row gap" }, h("span", { class: "label grow" }, "Przykładowa odpowiedź"), speakBtn(s.model)), h("p", {}, s.model)) : null;
  const said = h("div", { class: "said", hidden: true });
  return h("div", { class: "card speak-card" },
    h("div", { class: "row gap" }, h("div", { class: "grow" }, h("div", { class: "card-title" }, s.q), s.qPl ? h("div", { class: "muted small" }, s.qPl) : null), speakBtn(s.q)),
    h("div", { class: "row gap wrap", style: "margin-top:10px" },
      canListen() ? h("button", {
        class: "btn ghost small", onclick: async (e) => {
          const b = e.currentTarget; b.classList.add("rec"); b.lastChild.textContent = "Słucham…";
          try { const alts = await listen(); said.hidden = false; said.textContent = alts[0] ? `Twoja odpowiedź: „${alts[0]}”` : "Nic nie usłyszałem – spróbuj jeszcze raz."; } catch (err) { toast("Mikrofon: " + err.message); }
          b.classList.remove("rec"); b.lastChild.textContent = "Nagraj odpowiedź";
        },
      }, h("span", { html: icon("mic", 16) }), h("span", {}, "Nagraj odpowiedź")) : null,
      model ? h("button", { class: "btn ghost small", onclick: (e) => { model.hidden = false; e.currentTarget.remove(); } }, "Pokaż przykład") : null),
    said, model);
}

function grammarBox(g) {
  return h("div", { class: "card grammar" },
    h("div", { class: "card-title" }, g.title),
    h("p", { html: safeHtml(g.explain) }),
    ...(g.examples || []).map(([en, pl]) => h("div", { class: "example" }, h("div", { class: "grow" }, h("div", {}, en), h("div", { class: "muted small" }, pl)), speakBtn(en))));
}

async function copy(text, msg = "Skopiowano") {
  try { await navigator.clipboard.writeText(text); toast(msg); }
  catch {
    const ta = h("textarea", {}, text); document.body.append(ta); ta.select();
    try { document.execCommand("copy"); toast(msg); } catch { toast("Nie udało się skopiować"); }
    ta.remove();
  }
}

// --- dodawanie lekcji ---
function viewAdd() {
  const notes = h("textarea", { class: "big-input", rows: 7, placeholder: "Wklej tutaj notatki z lekcji: słówka, temat, przykłady… (możesz też skopiować tekst z PDF)" });
  const resp = h("textarea", { class: "big-input", rows: 4, placeholder: "Wklej tutaj całą odpowiedź od Claude…" });
  const titleIn = h("input", { class: "text-input", placeholder: "Tytuł lekcji (opcjonalnie)" });
  const status = h("div", { class: "muted small" });
  const hasKey = !!settings().apiKey;

  const saveLesson = (data) => {
    const title = data.title || titleIn.value.trim() || `Lekcja ${todayKey()}`;
    const L = { ...data, id: slug(title), title, date: todayKey() };
    S().lessons.push(L); save(true); build();
    toast(`Dodano: ${L.words.length} słów, ${(L.dialogues || []).length} dialogi, ${(L.sentences || []).length} zdań`);
    lessonTab = "words";
    go("lesson/" + encodeURIComponent(L.id));
  };

  app.append(back("lessons", "Lekcje"));
  page("Nowa lekcja", "Z notatek powstanie pełna lekcja: słówka z przykładami z życia, ok. 20 powiązanych słów, dialogi, zdania do tłumaczenia, gramatyka i pytania do mówienia.",
    h("div", { class: "card" }, h("div", { class: "step-h" }, h("span", { class: "step" }, "1"), "Wklej notatki z lekcji"), notes),
    hasKey ? h("div", { class: "card" },
      h("div", { class: "step-h" }, h("span", { class: "step" }, "2"), "Wygeneruj automatycznie"),
      h("button", {
        class: "btn primary block", onclick: async (e) => {
          if (!notes.value.trim()) return toast("Najpierw wklej notatki");
          const b = e.currentTarget; b.disabled = true; status.textContent = "Łączę się z Claude…";
          try {
            const text = await askClaude(lessonPrompt(notes.value), (n) => (status.textContent = `Tworzę lekcję… (${n} znaków)`));
            saveLesson(parseLessonJSON(text));
          } catch (err) { status.textContent = "Błąd: " + err.message; b.disabled = false; }
        },
      }, "✨ Utwórz lekcję"), status) : null,
    h("div", { class: "card" },
      h("div", { class: "step-h" }, h("span", { class: "step" }, hasKey ? "lub" : "2"), "Przez aplikację Claude (bez klucza API)"),
      h("ol", { class: "small steps" },
        h("li", {}, "Kliknij „Kopiuj”: skopiuje instrukcję razem z Twoimi notatkami."),
        h("li", {}, "Otwórz Claude, wklej i wyślij. Zamiast tekstu możesz dołączyć PDF z lekcji."),
        h("li", {}, "Skopiuj całą odpowiedź i wklej ją poniżej.")),
      h("div", { class: "row gap" },
        h("button", { class: "btn ghost grow", onclick: () => copy(lessonPrompt(notes.value), "Skopiowano – wklej w Claude") }, "📋 Kopiuj"),
        h("a", { class: "btn ghost grow", href: "https://claude.ai/new", target: "_blank", rel: "noopener" }, "Otwórz Claude ↗")),
      resp,
      h("button", { class: "btn primary block", onclick: () => { try { saveLesson(parseLessonJSON(resp.value)); } catch (err) { toast("Nie udało się odczytać: " + err.message, 4000); } } }, "Importuj odpowiedź")),
    h("details", { class: "card" },
      h("summary", {}, h("b", {}, "Szybko: prosta lista słówek (bez AI)")),
      h("p", { class: "muted small" }, "Każda linia: english - polski   (lub: english | polski | przykład). Wklej listę w polu z kroku 1."),
      titleIn,
      h("button", {
        class: "btn ghost block", onclick: () => {
          const r = parseSimple(notes.value);
          if (!r.words.length && !r.sentences.length) return toast("Nie znalazłem linii w formacie „english - polski”", 4000);
          saveLesson({ title: titleIn.value.trim(), summary: "", words: r.words, phrases: [], sentences: r.sentences, grammar: [], dialogues: [], speaking: [], notes: [] });
        },
      }, "Dodaj listę")),
  );
}

function viewExpand(id) {
  const L = findLesson(id);
  if (!L) return page("Nie znaleziono lekcji", null, back("lessons"));
  const resp = h("textarea", { class: "big-input", rows: 4, placeholder: "Wklej tutaj odpowiedź od Claude…" });
  const status = h("div", { class: "muted small" });
  const apply = (data) => {
    const target = ensureUserCopy(L);
    const before = target.words.length;
    mergeLesson(target, data); save(true); build();
    toast(`Dodano ${target.words.length - before} nowych słów i nowe ćwiczenia`);
    go("lesson/" + encodeURIComponent(L.id));
  };
  app.append(back("lesson/" + encodeURIComponent(L.id), L.title));
  page("Rozbuduj lekcję", "Dodaje ok. 20 nowych powiązanych słów z przykładami z życia, nowe zwroty, dialog, zdania i pytania do mówienia.",
    settings().apiKey ? h("div", { class: "card" },
      h("button", {
        class: "btn primary block", onclick: async (e) => {
          const b = e.currentTarget; b.disabled = true; status.textContent = "Łączę się z Claude…";
          try { apply(parseLessonJSON(await askClaude(expandPrompt(L), (n) => (status.textContent = `Generuję… (${n} znaków)`)))); }
          catch (err) { status.textContent = "Błąd: " + err.message; b.disabled = false; }
        },
      }, "✨ Rozbuduj automatycznie"), status) : null,
    h("div", { class: "card" },
      h("b", {}, "Przez aplikację Claude"),
      h("div", { class: "row gap", style: "margin-top:8px" },
        h("button", { class: "btn ghost grow", onclick: () => copy(expandPrompt(L), "Skopiowano – wklej w Claude") }, "📋 Kopiuj"),
        h("a", { class: "btn ghost grow", href: "https://claude.ai/new", target: "_blank", rel: "noopener" }, "Otwórz Claude ↗")),
      resp,
      h("button", { class: "btn primary block", onclick: () => { try { apply(parseLessonJSON(resp.value)); } catch (err) { toast("Błąd: " + err.message, 4000); } } }, "Dodaj do lekcji")),
  );
}

// ---------- Zdania / gramatyka ----------
function viewGrammar() {
  const verbs = progressOf(itemsOf("verbs"));
  page("Budowanie zdań", "Schematy, z których składa się większość codziennych zdań. Krótko przeczytaj zasadę, a potem tłumacz z polskiego. Gdy brakuje Ci słówka, użyj przycisku 💡 Podpowiedź.",
    h("a", { class: "card link feature", href: "#/verbs" },
      h("span", { class: "tile-ic t-amber", html: icon("repeat") }),
      h("div", { class: "grow" }, h("div", { class: "card-title" }, "Czasowniki nieregularne"), h("div", { class: "muted small" }, `go – went – gone · ${verbs.learned}/${verbs.total} poznanych`), miniBar(verbs.pct))),
    PATTERNS.map((p, n) => {
      const pr = progressOf(itemsOf("g:" + p.id));
      return h("a", { class: "card link pattern-card", href: "#/pattern/" + p.id },
        h("span", { class: "num" }, String(n + 1)),
        h("div", { class: "grow" }, h("div", { class: "card-title" }, p.title), h("div", { class: "muted small mono" }, p.formula), miniBar(pr.pct)));
    }));
}

function viewPattern(id) {
  const p = PATTERNS.find((x) => x.id === id);
  if (!p) return page("Nie znaleziono", null, back("grammar"));
  const items = itemsOf("g:" + p.id);
  app.append(back("grammar", "Budowanie zdań"));
  page(p.title, null,
    h("div", { class: "card" },
      h("div", { class: "formula mono" }, p.formula),
      h("p", { html: safeHtml(p.explain) }),
      ...p.examples.map(([en, pl]) => h("div", { class: "example" }, h("div", { class: "grow" }, h("div", {}, en), h("div", { class: "muted small" }, pl)), speakBtn(en)))),
    h("a", { class: "btn primary block big", href: learnHref({ type: "pattern", id: p.id }) }, h("span", { html: icon("play", 18) }), `Ćwicz: ${items.length} zdań`),
    h("details", { class: "section" }, h("summary", {}, "Wszystkie zdania"),
      ...items.map((i) => h("div", { class: "item-row" }, h("div", { class: "grow" }, h("div", {}, i.pl), h("div", { class: "muted small" }, mainEn(i))), dots(level(S().progress[i.id])), speakBtn(mainEn(i))))));
}

function viewVerbs() {
  const items = itemsOf("verbs");
  app.append(back("grammar", "Budowanie zdań"));
  page("Czasowniki nieregularne", "2. forma: Past Simple (yesterday I went). 3. forma: Present Perfect i strona bierna (I have gone, it was made).",
    h("a", { class: "btn primary block big", href: learnHref({ type: "verbs" }) }, h("span", { html: icon("play", 18) }), "Ćwicz formy"),
    h("div", { class: "card table" }, ...items.map(itemRow)));
}

// ---------- Baza ----------
function viewBase() {
  const search = h("input", { class: "text-input search", type: "search", placeholder: "🔍 Szukaj po angielsku lub polsku…" });
  const results = h("div");
  const topicsBox = h("div");
  search.addEventListener("input", () => {
    const q = norm(search.value);
    if (q.length >= 2) {
      topicsBox.hidden = true;
      const found = [...ITEMS.values()].filter((i) => i.kind !== "sentence" && (norm(i.en).includes(q) || norm(i.pl).includes(q))).slice(0, 60);
      results.replaceChildren(h("div", { class: "card table" }, ...(found.length ? found.map((i) => (i.examples?.length ? wordCard(i) : itemRow(i))) : [h("p", { class: "muted" }, "Brak wyników.")])));
    } else { topicsBox.hidden = false; results.replaceChildren(); }
  });
  const topicCard = (t) => {
    const pr = progressOf(scopeItems({ type: "topic", topic: t }));
    return h("a", { class: "topic", href: "#/topic/" + encodeURIComponent(t) },
      h("div", { class: "topic-name" }, t), h("small", {}, `${pr.learned}/${pr.total}`), miniBar(pr.pct));
  };
  topicsBox.append(
    ...["C1", "B2", "B1"].flatMap((lv) => [h("h2", {}, LEVEL_NAMES[lv]), h("div", { class: "topics" }, ...LEVEL_TOPICS[lv].map(topicCard))]),
    h("h2", {}, "A1–A2 · słówka podstawowe"), h("div", { class: "topics" }, ...WORD_TOPICS.map(topicCard)),
    h("h2", {}, "A1–A2 · zwroty na co dzień"), h("div", { class: "topics" }, ...PHRASE_TOPICS.map(topicCard)));
  page("Baza", "Najpotrzebniejsze słowa i gotowe zwroty. Codzienna sesja dokłada je sama, ale możesz też uczyć się wybranego tematu.", search, results, topicsBox);
}

function viewTopic(t) {
  const items = scopeItems({ type: "topic", topic: t });
  app.append(back("base", "Baza"));
  page(t, `${items.length} pozycji`,
    h("a", { class: "btn primary block big", href: learnHref({ type: "topic", topic: t }) }, h("span", { html: icon("play", 18) }), "Ucz się tego tematu"),
    h("div", { class: "card table" }, ...items.map(itemRow)));
}

// ---------- Ustawienia ----------
function viewSettings() {
  const s = settings();
  const field = (label, input, hint) => h("label", { class: "field" }, h("span", {}, label), input, hint ? h("small", { class: "muted" }, hint) : null);
  const num = (key, min, max) => h("input", { class: "text-input", type: "number", min, max, value: s[key], onchange: (e) => { s[key] = Math.max(min, Math.min(max, +e.target.value || min)); save(); } });
  const check = (key, label) => h("label", { class: "check" }, h("input", { type: "checkbox", checked: s[key], onchange: (e) => { s[key] = e.target.checked; save(); } }), h("span", {}, label));
  const sel = (key, opts) => h("select", { class: "text-input", onchange: (e) => { s[key] = key === "rate" ? Number(e.target.value) : e.target.value; save(); } }, ...opts.map(([v, l]) => h("option", { value: v, selected: String(s[key]) === v }, l)));
  const fileIn = h("input", {
    type: "file", accept: ".json,application/json", hidden: true, onchange: async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try { importData(await f.text()); build(); toast("Przywrócono kopię zapasową"); route(); } catch (err) { toast("Błąd: " + err.message, 4000); }
    },
  });
  const vInfo = h("div", { class: "muted small" });
  const showVoice = () => { const v = voiceInfo(); vInfo.textContent = v.supported ? `Głos: ${v.name} · angielskich głosów w telefonie: ${v.count}` : "Ta przeglądarka nie obsługuje lektora."; };
  showVoice(); setTimeout(showVoice, 1200);

  page("Ustawienia", null,
    h("div", { class: "card" },
      h("h2", {}, "Nauka"),
      field("Nowe karty dziennie", num("newPerDay", 0, 100), "Przy 30 min dziennie dobrze sprawdza się 15–25."),
      field("Cel dzienny (minuty)", num("goalMinutes", 5, 180)),
      check("baseEnabled", "Dokładaj nowe słowa i zwroty z bazy"),
      field("Poziom nowych słówek w codziennej sesji", sel("minLevel", [["A2", "Od podstaw (A1–A2)"], ["B1", "Od B1 (średnio zaawansowany)"], ["B2", "Od B2 (wyższy średni)"], ["C1", "Tylko C1 (zaawansowany)"]]), "Słowa z Twoich lekcji są dodawane zawsze, niezależnie od poziomu."),
      check("grammarEnabled", "Dokładaj zdania do budowania (gramatyka)")),
    h("div", { class: "card" },
      h("h2", {}, "Lektor"),
      field("Akcent", sel("accent", [["en-GB", "Brytyjski"], ["en-US", "Amerykański"]])),
      field("Tempo", sel("rate", [["0.75", "Wolno"], ["0.95", "Normalnie"], ["1.1", "Szybko"]])),
      check("autoSpeak", "Czytaj automatycznie"),
      h("button", { class: "btn ghost small", onclick: () => { speak("Hello! If you can hear me, everything works."); setTimeout(showVoice, 300); } }, "🔊 Test głosu"),
      vInfo,
      h("div", { class: "warn small" }, "iPhone: lektor jest wyciszony, gdy przełącznik trybu cichego z boku telefonu jest włączony (pomarańczowy). Lepszy głos: Ustawienia iPhone'a → Dostępność → Zawartość mówiona → Głosy → Angielski → pobierz np. „Daniel (Ulepszony)”.")),
    h("div", { class: "card" },
      h("h2", {}, "Claude API (opcjonalnie)"),
      h("p", { class: "muted small" }, "Z kluczem API lekcje tworzą się jednym przyciskiem. Bez klucza używasz aplikacji Claude (kopiuj–wklej) i wynik jest ten sam. Klucz jest zapisany tylko w tym telefonie. Koszt: zwykle kilkanaście groszy za lekcję."),
      field("Klucz API", h("input", { class: "text-input", type: "password", value: s.apiKey, placeholder: "sk-ant-…", autocomplete: "off", onchange: (e) => { s.apiKey = e.target.value.trim(); save(); } }), "Klucz utworzysz na platform.claude.com → API Keys."),
      field("Model do tworzenia lekcji", sel("model", [["claude-opus-5-5", "Claude Opus 5.5 (najlepsza jakość)"], ["claude-sonnet-5-5", "Claude Sonnet 5.5 (taniej)"], ["claude-haiku-5-5", "Claude Haiku 5.5 (najtaniej)"]])),
      field("Model do rozmów", sel("chatModel", [["claude-opus-5-5", "Claude Opus 5.5 (najlepsze poprawki)"], ["claude-sonnet-5-5", "Claude Sonnet 5.5 (szybciej, taniej)"], ["claude-haiku-5-5", "Claude Haiku 5.5 (najszybciej, ułamek grosza)"]]), "Przy rozmowie głosowej liczy się szybkość odpowiedzi – Sonnet lub Haiku odpowiadają szybciej.")),
    h("div", { class: "card" },
      h("h2", {}, "Kopia zapasowa"),
      h("p", { class: "muted small" }, "Postęp jest zapisany tylko w tym telefonie. Rób czasem kopię, przyda się przy zmianie telefonu."),
      h("div", { class: "row gap wrap" },
        h("button", {
          class: "btn ghost", onclick: () => {
            const blob = new Blob([exportData()], { type: "application/json" });
            const a = h("a", { href: URL.createObjectURL(blob), download: `english-coach-kopia-${todayKey()}.json` });
            document.body.append(a); a.click(); a.remove();
          },
        }, "⬇ Zapisz kopię"),
        h("button", { class: "btn ghost", onclick: () => fileIn.click() }, "⬆ Przywróć z pliku"), fileIn)),
    h("a", { class: "card link", href: "#/help" }, h("div", { class: "card-title" }, "Jak działa ta aplikacja?"), h("div", { class: "muted small" }, "Metody nauki i instalacja na telefonie")),
    h("button", { class: "btn danger small", onclick: () => { if (confirm("Na pewno usunąć CAŁY postęp i dodane lekcje? Tego nie da się cofnąć.")) { resetAll(); build(); go("home"); } } }, "Wyczyść wszystkie dane"),
  );
}

function viewHelp() {
  app.append(back("settings", "Ustawienia"));
  page("Jak to działa", null,
    h("div", { class: "card prose", html: `
<h2>Metody nauki</h2>
<p><b>Powtórki w odstępach (algorytm FSRS).</b> Każda karta ma własny harmonogram. Dobra odpowiedź oznacza, że karta wraca coraz rzadziej (1 dzień, 3, 8, 3 tygodnie…). Błąd oznacza, że wraca szybko.</p>
<p><b>Aktywne przypominanie.</b> Sam wybierasz, układasz albo piszesz odpowiedź. Taki wysiłek najmocniej utrwala pamięć.</p>
<p><b>Od rozpoznawania do mówienia.</b> Nowa karta: najpierw przykłady z życia, potem wybór znaczenia, luki w zdaniach (uczą odmiany), tłumaczenie z polskiego, dyktando i w końcu pisanie z pamięci.</p>
<p><b>Kontekst zamiast list.</b> Każde słowo z lekcji ma kilka zdań z życia, kolokacje i typowe błędy Polaków. Dialogi pokazują słowa w prawdziwej rozmowie.</p>
<p><b>Budowanie zdań z podpowiedzią.</b> Gdy brakuje Ci słówka, 💡 Podpowiedź pokazuje potrzebne słowa i formy (np. went ← go), ale nie gotowe zdanie.</p>
<p><b>Przeplatanie.</b> Codzienna sesja miesza lekcje, bazę i gramatykę. To trudniejsze, ale trwalsze.</p>
<p><b>Mówienie.</b> Zakładka „Mów” w lekcji: odpowiadasz na głos, nagrywasz się i porównujesz z przykładową odpowiedzią.</p>
<h2>Instalacja</h2>
<p><b>iPhone (Safari):</b> Udostępnij → „Do ekranu początkowego”.<br><b>Android (Chrome):</b> menu ⋮ → „Zainstaluj aplikację”.</p>` }));
}

// ---------- Start ----------
route();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("./sw.js").then((reg) => {
    reg.addEventListener("updatefound", () => {
      const w = reg.installing;
      w?.addEventListener("statechange", () => { if (w.state === "activated" && hadController) toast("Aplikacja zaktualizowana ✨"); });
    });
  }).catch(() => { });
}
navigator.storage?.persist?.();
