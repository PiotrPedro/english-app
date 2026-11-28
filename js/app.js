import { build, ITEMS, allLessons, itemsOf, PATTERNS, WORD_TOPICS, PHRASE_TOPICS, mainEn, norm } from "./content.js";
import { S, settings, save, today, streak, exportData, importData, resetAll, todayKey } from "./store.js";
import { Session, dueItems, newCandidates, newLeftToday, scopeItems, kindLabel } from "./session.js";
import { level } from "./srs.js";
import { speak } from "./speech.js";
import { h, toast, speakerIcon, safeHtml, pick } from "./ui.js";
import { lessonPrompt, expandPrompt, parseLessonJSON, parseSimple, mergeLesson, askClaude, slug } from "./importer.js";
import { IRREGULAR_RAW } from "../data/grammar.js";

const app = document.getElementById("app");
const nav = document.getElementById("nav");
let session = null;

build();

// ---------- Router ----------
const routes = {
  home: viewHome, lessons: viewLessons, lesson: viewLesson, add: viewAdd, expand: viewExpand,
  grammar: viewGrammar, pattern: viewPattern, verbs: viewVerbs, base: viewBase, topic: viewTopic,
  settings: viewSettings, learn: viewLearn, help: viewHelp,
};
function go(path) { location.hash = "#/" + path; }
function route() {
  if (session) { session.stop(); session = null; }
  const [name, ...rest] = location.hash.replace(/^#\/?/, "").split("/");
  const arg = rest.map(decodeURIComponent).join("/");
  const fn = routes[name] || viewHome;
  document.body.classList.toggle("in-session", name === "learn");
  nav.querySelectorAll("a").forEach((a) => a.classList.toggle("active", a.dataset.tab === tabOf(name || "home")));
  app.replaceChildren();
  fn(arg);
  window.scrollTo(0, 0);
}
const tabOf = (n) => ({ lesson: "lessons", add: "lessons", expand: "lessons", pattern: "grammar", verbs: "grammar", topic: "base", help: "settings" }[n] || n);
addEventListener("hashchange", route);

// ---------- Pomocnicze ----------
const page = (title, ...kids) => { app.append(h("header", { class: "page-head" }, h("h1", {}, title)), ...kids.filter((k) => k != null && k !== false)); };
const back = (path, label = "Wróć") => h("a", { class: "back", href: "#/" + path }, "‹ " + label);
const speakBtn = (text) => h("button", { class: "icon-btn speak", html: speakerIcon, "aria-label": "Posłuchaj", onclick: (e) => { e.stopPropagation(); speak(text); } });
const dots = (lv) => h("span", { class: "dots", title: `Poziom ${lv}/5` }, ...[1, 2, 3, 4, 5].map((i) => h("i", { class: i <= lv ? "on" : "" })));
const learnHref = (scope) => "#/learn/" + encodeURIComponent(JSON.stringify(scope));

function progressOf(items) {
  const p = S().progress;
  const learned = items.filter((i) => p[i.id]?.reps).length;
  const strong = items.filter((i) => level(p[i.id]) >= 3).length;
  return { total: items.length, learned, strong, pct: items.length ? Math.round((learned / items.length) * 100) : 0 };
}
const miniBar = (pct) => h("div", { class: "bar thin" }, h("div", { class: "bar-fill", style: `width:${pct}%` }));

function itemRow(i) {
  const p = S().progress[i.id];
  const hidden = S().hidden[i.id];
  return h("div", { class: "item-row" + (hidden ? " hidden-item" : "") },
    h("div", { class: "grow" },
      h("div", { class: "en" }, mainEn(i)),
      h("div", { class: "muted small" }, i.pl),
      i.ex ? h("div", { class: "ex-line small" }, i.ex) : null),
    dots(level(p)),
    speakBtn(i.kind === "verb" ? `${i.en}, ${i.past}, ${i.pp}` : mainEn(i)),
    h("button", {
      class: "icon-btn small-x", title: hidden ? "Przywróć do nauki" : "Wyłącz z nauki (znam / niepotrzebne)",
      onclick: (e) => { if (hidden) delete S().hidden[i.id]; else S().hidden[i.id] = true; save(); e.currentTarget.closest(".item-row").classList.toggle("hidden-item"); e.currentTarget.textContent = S().hidden[i.id] ? "↺" : "⊘"; },
    }, hidden ? "↺" : "⊘"));
}

const TIPS = [
  "Mów na głos odpowiedzi – angażujesz więcej pamięci niż przy samym czytaniu.",
  "Lepiej 20 minut codziennie niż 2 godziny raz w tygodniu. Powtórki działają, gdy są regularne.",
  "Gdy brakuje Ci słowa w rozmowie – opisz je innymi słowami („the thing you use to…”). To też umiejętność!",
  "Po każdej lekcji dodaj ją do aplikacji tego samego dnia – wtedy pierwsza powtórka trafia w idealny moment.",
  "Błędy są dobre: karta, na której się mylisz, wraca częściej – właśnie tak powstaje trwała pamięć.",
  "Ucz się całych zwrotów, nie pojedynczych słów: „make a decision”, a nie samo „decision”.",
  "Ćwicz tłumaczenie z polskiego na angielski – to trenuje mówienie, a nie tylko rozumienie.",
  "Słuchaj wymowy i powtarzaj od razu za lektorem (shadowing) – szybko poprawia akcent i płynność.",
];

// ---------- Dziś ----------
function viewHome() {
  const d = today();
  const due = dueItems().length;
  const fresh = Math.min(newLeftToday(), newCandidates().length);
  const mins = Math.floor(d.seconds / 60);
  const goal = settings().goalMinutes;
  const pct = Math.min(100, Math.round((mins / goal) * 100));
  const mistakes = scopeItems({ type: "mistakes" }).filter((i) => S().progress[i.id]?.due <= Date.now() + 864e5).length;
  const known = Object.values(S().progress).filter((p) => level(p) >= 3).length;
  const learned = Object.values(S().progress).filter((p) => p.reps).length;
  const lessons = [...allLessons()].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const latest = lessons[0];
  const hour = new Date().getHours();

  page(hour < 12 ? "Dzień dobry!" : hour < 18 ? "Cześć!" : "Dobry wieczór!",
    h("div", { class: "stats-row" },
      h("div", { class: "stat" }, h("b", {}, "🔥 " + streak()), h("span", {}, "dni z rzędu")),
      h("div", { class: "stat" }, h("b", {}, `${mins}/${goal}`), h("span", {}, "minut dziś")),
      h("div", { class: "stat" }, h("b", {}, String(known)), h("span", {}, "dobrze znanych"))),
    h("div", { class: "card hero" },
      h("div", { class: "ring", style: `--p:${pct}` }, h("span", {}, pct + "%")),
      h("div", { class: "grow" },
        h("div", { class: "hero-title" }, due + fresh > 0 ? "Twoja dzisiejsza nauka" : "Na dziś wszystko zrobione! 🎉"),
        h("div", { class: "muted" }, `${due} do powtórki · ${fresh} nowych`)),
    ),
    due + fresh > 0
      ? h("a", { class: "btn primary big block", href: learnHref({ type: "daily" }) }, "Ucz się")
      : h("a", { class: "btn primary big block", href: learnHref({ type: "daily", extraNew: 10 }) }, "Chcę więcej – 10 nowych"),
    mistakes ? h("a", { class: "btn ghost block", href: learnHref({ type: "mistakes" }) }, `Popraw błędy (${mistakes})`) : null,
    latest ? h("a", { class: "card link", href: "#/lesson/" + encodeURIComponent(latest.id) },
      h("div", { class: "tag" }, "Ostatnia lekcja"),
      h("div", { class: "card-title" }, latest.title),
      miniBar(progressOf(itemsOf("L:" + latest.id)).pct)) : null,
    h("a", { class: "card link", href: "#/add" }, h("div", { class: "card-title" }, "➕ Dodaj nową lekcję"), h("div", { class: "muted small" }, "Wklej notatki po zajęciach – aplikacja zrobi z nich ćwiczenia i dorzuci powiązane słówka.")),
    h("div", { class: "tip" }, "💡 " + pick(TIPS)),
    h("p", { class: "muted small center" }, `Poznane karty: ${learned} · Dziś: ${d.reviews} odpowiedzi`),
  );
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
      const acc = st.answered ? Math.round((st.correct / Math.max(1, st.correct + st.wrong)) * 100) : 0;
      wrap.replaceChildren(h("div", { class: "card center done" },
        h("div", { class: "big-emoji" }, st.answered ? "🎉" : "✅"),
        h("h2", {}, st.answered ? "Dobra robota!" : "Nic do powtórki"),
        st.answered ? h("p", {}, `Odpowiedzi: ${st.correct + st.wrong} · poprawnych: ${acc}% · nowych: ${st.newCount}`) : h("p", { class: "muted" }, "W tym zakresie nie ma teraz kart do nauki."),
        h("p", { class: "muted" }, `Dziś: ${Math.floor(today().seconds / 60)} z ${settings().goalMinutes} minut`),
        h("a", { class: "btn primary block", href: learnHref({ ...scope, extraNew: 10, n: Date.now() }) }, "Jeszcze 10 nowych"),
        h("a", { class: "btn ghost block", href: "#/home" }, "Wróć")));
    },
  });
  if (!session.queue.length) return session.finish();
  session.start();
}

// ---------- Lekcje ----------
function viewLessons() {
  const lessons = [...allLessons()].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  page("Moje lekcje",
    h("a", { class: "btn primary block", href: "#/add" }, "➕ Dodaj lekcję"),
    ...lessons.map((L) => {
      const pr = progressOf(itemsOf("L:" + L.id));
      const due = dueItems({ type: "lesson", id: L.id }).length;
      return h("a", { class: "card link", href: "#/lesson/" + encodeURIComponent(L.id) },
        h("div", { class: "row" }, h("div", { class: "card-title grow" }, L.title), due ? h("span", { class: "badge" }, String(due)) : null),
        h("div", { class: "muted small" }, [L.date, L.level, `${pr.learned}/${pr.total} poznanych`].filter(Boolean).join(" · ")),
        miniBar(pr.pct));
    }),
    !lessons.length ? h("p", { class: "muted" }, "Nie masz jeszcze lekcji.") : null);
}

function findLesson(id) { return allLessons().find((l) => l.id === id); }
function isUserLesson(id) { return S().lessons.some((l) => l.id === id); }
function ensureUserCopy(L) {
  // lekcję wbudowaną kopiujemy do własnych przy edycji
  if (!isUserLesson(L.id)) { const c = structuredClone(L); S().lessons.push(c); return c; }
  return S().lessons.find((l) => l.id === L.id);
}

function viewLesson(id) {
  const L = findLesson(id);
  if (!L) return page("Nie znaleziono lekcji", back("lessons"));
  const src = "L:" + L.id;
  const items = itemsOf(src);
  const pr = progressOf(items);
  const due = dueItems({ type: "lesson", id: L.id }).length;
  const fresh = newCandidates({ type: "lesson", id: L.id }).length;
  const words = items.filter((i) => i.kind === "word" && !(L.words.find((w) => norm(w.en) === norm(i.en))?.extra));
  const extra = items.filter((i) => i.kind === "word" && L.words.find((w) => norm(w.en) === norm(i.en))?.extra);
  let secN = 0;
  const sec = (title, ...kids) => h("details", { class: "section", open: secN++ === 0 }, h("summary", {}, title), ...kids);

  app.append(back("lessons", "Lekcje"));
  page(L.title,
    L.summary ? h("p", { class: "muted" }, L.summary) : null,
    h("div", { class: "card" },
      h("div", { class: "row" }, h("div", { class: "grow" }, `${pr.learned}/${pr.total} poznanych · ${pr.strong} dobrze znanych`)),
      miniBar(pr.pct),
      h("a", { class: "btn primary block", href: learnHref({ type: "lesson", id: L.id }) }, `Ucz się tej lekcji (${due} powt. · ${Math.min(fresh, 15)} nowych)`),
      h("a", { class: "btn ghost block", href: "#/expand/" + encodeURIComponent(L.id) }, "✨ Rozbuduj: więcej słówek i zdań")),
    words.length ? sec(`Słówka z lekcji (${words.length})`, ...words.map(itemRow)) : null,
    extra.length ? sec(`Rozszerzenie – powiązane słowa (${extra.length})`, ...extra.map(itemRow)) : null,
    items.some((i) => i.kind === "phrase") ? sec("Przydatne zwroty", ...items.filter((i) => i.kind === "phrase").map(itemRow)) : null,
    items.some((i) => i.kind === "sentence") ? sec("Zdania do tłumaczenia", ...items.filter((i) => i.kind === "sentence").map((i) => h("div", { class: "item-row" }, h("div", { class: "grow" }, h("div", {}, i.pl), h("div", { class: "muted small" }, mainEn(i))), dots(level(S().progress[i.id])), speakBtn(mainEn(i))))) : null,
    (L.grammar || []).length ? sec("Gramatyka", ...L.grammar.map(grammarBox)) : null,
    (L.questions || []).length ? sec("Pytania do dyskusji (odpowiedz na głos!)", ...L.questions.map((q) => h("div", { class: "item-row" }, h("div", { class: "grow" }, q), speakBtn(q)))) : null,
    (L.notes || []).length ? sec("Notatki", h("ul", { class: "notes" }, ...L.notes.map((n) => h("li", {}, n)))) : null,
    h("div", { class: "row gap wrap", style: "margin-top:24px" },
      h("button", { class: "btn ghost small", onclick: () => copy(JSON.stringify(L, null, 1), "Skopiowano lekcję (JSON)") }, "Kopiuj JSON"),
      isUserLesson(L.id) ? h("button", {
        class: "btn danger small", onclick: () => {
          if (!confirm(`Usunąć lekcję „${L.title}”? Postęp słówek zostanie zachowany.`)) return;
          S().lessons = S().lessons.filter((l) => l.id !== L.id); save(true); build(); go("lessons");
        },
      }, "Usuń lekcję") : null),
  );
}

function grammarBox(g) {
  return h("div", { class: "grammar" },
    h("div", { class: "card-title" }, g.title),
    h("p", { html: safeHtml(g.explain) }),
    ...(g.examples || []).map(([en, pl]) => h("div", { class: "item-row" }, h("div", { class: "grow" }, h("div", {}, en), h("div", { class: "muted small" }, pl)), speakBtn(en))));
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
  const notes = h("textarea", { class: "big-input", rows: 8, placeholder: "Wklej tutaj notatki z lekcji: słówka, temat, przykłady… (możesz też skopiować tekst z PDF)" });
  const resp = h("textarea", { class: "big-input", rows: 5, placeholder: "Wklej tutaj całą odpowiedź od Claude…" });
  const titleIn = h("input", { class: "text-input", placeholder: "Tytuł lekcji (opcjonalnie)" });
  const status = h("div", { class: "muted small" });
  const hasKey = !!settings().apiKey;

  const saveLesson = (data) => {
    const L = { id: slug(data.title || titleIn.value), title: data.title || titleIn.value.trim() || `Lekcja ${todayKey()}`, date: todayKey(), ...data };
    if (!L.title) L.title = `Lekcja ${todayKey()}`;
    S().lessons.push(L); save(true); build();
    toast(`Dodano: ${L.words.length} słów, ${(L.sentences || []).length} zdań`);
    go("lesson/" + encodeURIComponent(L.id));
  };

  app.append(back("lessons", "Lekcje"));
  page("Nowa lekcja",
    h("div", { class: "card" },
      h("div", { class: "step" }, "1"), h("b", {}, " Wklej notatki z lekcji"),
      notes),
    hasKey ? h("div", { class: "card" },
      h("div", { class: "step" }, "2"), h("b", {}, " Wygeneruj automatycznie"),
      h("p", { class: "muted small" }, "Claude przerobi notatki na słówka, zdania i gramatykę oraz dorzuci powiązane słowa. Używa Twojego klucza API."),
      h("button", {
        class: "btn primary block", onclick: async (e) => {
          if (!notes.value.trim()) return toast("Najpierw wklej notatki");
          const b = e.currentTarget; b.disabled = true; status.textContent = "Łączę się z Claude…";
          try {
            const text = await askClaude(lessonPrompt(notes.value), (n) => (status.textContent = `Generuję… (${n} znaków)`));
            saveLesson(parseLessonJSON(text));
          } catch (err) { status.textContent = "Błąd: " + err.message; b.disabled = false; }
        },
      }, "✨ Generuj lekcję"), status) : null,
    h("div", { class: "card" },
      h("div", { class: "step" }, hasKey ? "lub" : "2"), h("b", {}, " Przez aplikację Claude (bez klucza API)"),
      h("ol", { class: "small steps" },
        h("li", {}, "Kliknij „Kopiuj”: skopiuje instrukcję razem z Twoimi notatkami."),
        h("li", {}, "Otwórz Claude, wklej i wyślij. Zamiast tekstu możesz też dołączyć PDF z lekcji."),
        h("li", {}, "Skopiuj całą odpowiedź i wklej ją poniżej.")),
      h("div", { class: "row gap" },
        h("button", { class: "btn ghost grow", onclick: () => copy(lessonPrompt(notes.value), "Skopiowano polecenie – wklej je w Claude") }, "📋 Kopiuj"),
        h("a", { class: "btn ghost grow", href: "https://claude.ai/new", target: "_blank", rel: "noopener" }, "Otwórz Claude ↗")),
      resp,
      h("button", {
        class: "btn primary block", onclick: () => {
          try { saveLesson(parseLessonJSON(resp.value)); } catch (err) { toast("Nie udało się odczytać: " + err.message, 4000); }
        },
      }, "Importuj odpowiedź")),
    h("details", { class: "card" },
      h("summary", {}, h("b", {}, "Szybko: prosta lista słówek (bez AI)")),
      h("p", { class: "muted small" }, "Każda linia: english - polski   (lub: english | polski | przykład). Wklej listę w polu z kroku 1."),
      titleIn,
      h("button", {
        class: "btn ghost block", onclick: () => {
          const r = parseSimple(notes.value);
          if (!r.words.length && !r.sentences.length) return toast("Nie znalazłem linii w formacie „english - polski”", 4000);
          saveLesson({ title: titleIn.value.trim(), summary: "", words: r.words, phrases: [], sentences: r.sentences, grammar: [], questions: [], notes: [] });
        },
      }, "Dodaj listę")),
  );
}

function viewExpand(id) {
  const L = findLesson(id);
  if (!L) return page("Nie znaleziono lekcji", back("lessons"));
  const resp = h("textarea", { class: "big-input", rows: 5, placeholder: "Wklej tutaj odpowiedź od Claude…" });
  const status = h("div", { class: "muted small" });
  const apply = (data) => {
    const target = ensureUserCopy(L);
    const before = target.words.length;
    mergeLesson(target, data); save(true); build();
    toast(`Dodano ${target.words.length - before} nowych słów`);
    go("lesson/" + encodeURIComponent(L.id));
  };
  app.append(back("lesson/" + encodeURIComponent(L.id), L.title));
  page("Rozbuduj lekcję",
    h("p", { class: "muted" }, "Dodaje ok. 20 powiązanych słów z przykładami, nowe zwroty i zdania do tłumaczenia na ten sam temat."),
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
  const mistakes = scopeItems({ type: "mistakes" }).length;
  page("Budowanie zdań",
    h("p", { class: "muted" }, "Schematy, z których składa się większość codziennych zdań. Przeczytaj krótkie wyjaśnienie, a potem tłumacz zdania z polskiego – układając je z kafelków albo pisząc."),
    h("a", { class: "card link", href: "#/verbs" },
      h("div", { class: "card-title" }, "Czasowniki nieregularne"),
      h("div", { class: "muted small" }, `go – went – gone · ${verbs.learned}/${verbs.total} poznanych`), miniBar(verbs.pct)),
    mistakes ? h("a", { class: "card link", href: learnHref({ type: "mistakes" }) }, h("div", { class: "card-title" }, `Moje błędy (${mistakes})`), h("div", { class: "muted small" }, "Karty, na których się pomyliłeś")) : null,
    ...PATTERNS.map((p) => {
      const pr = progressOf(itemsOf("g:" + p.id));
      return h("a", { class: "card link", href: "#/pattern/" + p.id },
        h("div", { class: "card-title" }, p.title),
        h("div", { class: "muted small mono" }, p.formula),
        miniBar(pr.pct));
    }));
}

function viewPattern(id) {
  const p = PATTERNS.find((x) => x.id === id);
  if (!p) return page("Nie znaleziono", back("grammar"));
  const items = itemsOf("g:" + p.id);
  app.append(back("grammar", "Budowanie zdań"));
  page(p.title,
    h("div", { class: "card" },
      h("div", { class: "formula mono" }, p.formula),
      h("p", { html: safeHtml(p.explain) }),
      ...p.examples.map(([en, pl]) => h("div", { class: "item-row" }, h("div", { class: "grow" }, h("div", {}, en), h("div", { class: "muted small" }, pl)), speakBtn(en)))),
    h("a", { class: "btn primary block", href: learnHref({ type: "pattern", id: p.id }) }, `Ćwicz (${items.length} zdań)`),
    h("details", { class: "section" }, h("summary", {}, "Wszystkie zdania"),
      ...items.map((i) => h("div", { class: "item-row" }, h("div", { class: "grow" }, h("div", {}, i.pl), h("div", { class: "muted small" }, mainEn(i))), dots(level(S().progress[i.id])), speakBtn(mainEn(i))))));
}

function viewVerbs() {
  const items = itemsOf("verbs");
  app.append(back("grammar", "Budowanie zdań"));
  page("Czasowniki nieregularne",
    h("p", { class: "muted" }, "2. forma – Past Simple (wczoraj ...). 3. forma – Present Perfect i strona bierna (I have ..., it was ...)."),
    h("a", { class: "btn primary block", href: learnHref({ type: "verbs" }) }, "Ćwicz formy"),
    h("div", { class: "card table" }, ...items.map(itemRow)));
}

// ---------- Baza ----------
function viewBase() {
  const search = h("input", { class: "text-input", type: "search", placeholder: "Szukaj po angielsku lub polsku…" });
  const results = h("div");
  const topicsBox = h("div");
  const render = () => {
    const q = norm(search.value);
    if (q.length >= 2) {
      topicsBox.hidden = true;
      const found = [...ITEMS.values()].filter((i) => norm(i.en).includes(q) || norm(i.pl).includes(q)).slice(0, 60);
      results.replaceChildren(...(found.length ? found.map(itemRow) : [h("p", { class: "muted" }, "Brak wyników.")]));
    } else { topicsBox.hidden = false; results.replaceChildren(); }
  };
  search.addEventListener("input", render);
  const topicCard = (t, kind) => {
    const items = scopeItems({ type: "topic", topic: t });
    const pr = progressOf(items);
    return h("a", { class: "card link compact", href: "#/topic/" + encodeURIComponent(t) },
      h("div", { class: "row" }, h("div", { class: "grow card-title" }, t), h("span", { class: "muted small" }, `${pr.learned}/${pr.total}`)), miniBar(pr.pct));
  };
  topicsBox.append(
    h("h2", {}, "Słówka"), ...WORD_TOPICS.map((t) => topicCard(t)),
    h("h2", {}, "Zwroty"), ...PHRASE_TOPICS.map((t) => topicCard(t)));
  page("Baza", search, results, topicsBox);
}

function viewTopic(t) {
  const items = scopeItems({ type: "topic", topic: t });
  app.append(back("base", "Baza"));
  page(t,
    h("a", { class: "btn primary block", href: learnHref({ type: "topic", topic: t }) }, "Ucz się tego tematu"),
    h("p", { class: "muted small" }, "⊘ – wyłącz kartę z nauki, jeśli ją dobrze znasz albo jest Ci niepotrzebna."),
    h("div", { class: "card table" }, ...items.map(itemRow)));
}

// ---------- Ustawienia ----------
function viewSettings() {
  const s = settings();
  const field = (label, input, hint) => h("label", { class: "field" }, h("span", {}, label), input, hint ? h("small", { class: "muted" }, hint) : null);
  const num = (key, min, max) => h("input", { class: "text-input", type: "number", min, max, value: s[key], onchange: (e) => { s[key] = Math.max(min, Math.min(max, +e.target.value || min)); save(); } });
  const check = (key, label) => h("label", { class: "check" }, h("input", { type: "checkbox", checked: s[key], onchange: (e) => { s[key] = e.target.checked; save(); } }), label);
  const sel = (key, opts) => h("select", { class: "text-input", onchange: (e) => { s[key] = key === "rate" ? Number(e.target.value) : e.target.value; save(); } }, ...opts.map(([v, l]) => h("option", { value: v, selected: String(s[key]) === v }, l)));
  const fileIn = h("input", {
    type: "file", accept: ".json,application/json", hidden: true, onchange: async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try { importData(await f.text()); build(); toast("Przywrócono kopię zapasową"); route(); } catch (err) { toast("Błąd: " + err.message, 4000); }
    },
  });

  page("Ustawienia",
    h("div", { class: "card" },
      h("h2", {}, "Nauka"),
      field("Nowe karty dziennie", num("newPerDay", 0, 100), "Przy 30 min dziennie dobrze sprawdza się 15–25."),
      field("Cel dzienny (minuty)", num("goalMinutes", 5, 180)),
      check("baseEnabled", "Dokładaj nowe słowa i zwroty z bazy"),
      check("grammarEnabled", "Dokładaj zdania do budowania (gramatyka)")),
    h("div", { class: "card" },
      h("h2", {}, "Wymowa"),
      field("Akcent", sel("accent", [["en-GB", "Brytyjski"], ["en-US", "Amerykański"]])),
      field("Tempo lektora", sel("rate", [[0.75, "Wolno"], [0.95, "Normalnie"], [1.1, "Szybko"]].map(([v, l]) => [String(v), l]))),
      check("autoSpeak", "Czytaj automatycznie"),
      h("button", { class: "btn ghost small", onclick: () => speak("Hello! This is how I sound.") }, "Test głosu")),
    h("div", { class: "card" },
      h("h2", {}, "Claude API (opcjonalnie)"),
      h("p", { class: "muted small" }, "Z kluczem API lekcje generują się jednym przyciskiem. Bez klucza używasz aplikacji Claude (kopiuj–wklej) – działa tak samo, tylko ręcznie. Klucz jest zapisany wyłącznie w tym telefonie. Koszt: zwykle kilka–kilkanaście groszy za lekcję."),
      field("Klucz API", h("input", { class: "text-input", type: "password", value: s.apiKey, placeholder: "sk-ant-…", autocomplete: "off", onchange: (e) => { s.apiKey = e.target.value.trim(); save(); } }), "Klucz utworzysz na platform.claude.com → API Keys."),
      field("Model", h("select", { class: "text-input", onchange: (e) => { s.model = e.target.value; save(); } },
        ...[["claude-opus-5-5", "Claude Opus 5.5 (najlepsza jakość)"], ["claude-sonnet-5-5", "Claude Sonnet 5.5 (taniej)"], ["claude-haiku-5-5", "Claude Haiku 5.5 (najtaniej)"]]
          .map(([v, l]) => h("option", { value: v, selected: s.model === v }, l))))),
    h("div", { class: "card" },
      h("h2", {}, "Kopia zapasowa"),
      h("p", { class: "muted small" }, "Postęp jest zapisany tylko w tym telefonie. Rób czasem kopię – przyda się przy zmianie telefonu lub wyczyszczeniu przeglądarki."),
      h("div", { class: "row gap wrap" },
        h("button", {
          class: "btn ghost", onclick: () => {
            const blob = new Blob([exportData()], { type: "application/json" });
            const a = h("a", { href: URL.createObjectURL(blob), download: `english-app-kopia-${todayKey()}.json` });
            document.body.append(a); a.click(); a.remove();
          },
        }, "⬇ Zapisz kopię"),
        h("button", { class: "btn ghost", onclick: () => fileIn.click() }, "⬆ Przywróć z pliku"), fileIn)),
    h("a", { class: "card link", href: "#/help" }, h("div", { class: "card-title" }, "Jak działa ta aplikacja?"), h("div", { class: "muted small" }, "Metody nauki i instalacja na telefonie")),
    h("button", {
      class: "btn danger small", onclick: () => {
        if (confirm("Na pewno usunąć CAŁY postęp i dodane lekcje? Tego nie da się cofnąć.")) { resetAll(); build(); go("home"); }
      },
    }, "Wyczyść wszystkie dane"),
  );
}

function viewHelp() {
  app.append(back("settings", "Ustawienia"));
  page("Jak to działa",
    h("div", { class: "card prose", html: `
<h2>Metody nauki</h2>
<p><b>Powtórki w odstępach (algorytm FSRS).</b> Każda karta ma swój harmonogram. Gdy odpowiadasz dobrze, wraca coraz rzadziej (1 dzień, 3, 8, 3 tygodnie…). Gdy się mylisz, wraca szybko. Dzięki temu powtarzasz tylko to, co zaczynasz zapominać.</p>
<p><b>Aktywne przypominanie.</b> Zamiast czytać, musisz sam wybrać, ułożyć albo napisać odpowiedź. Wysiłek przypominania najmocniej utrwala pamięć.</p>
<p><b>Od rozpoznawania do mówienia.</b> Nowa karta zaczyna się od wyboru znaczenia. Potem tłumaczysz z polskiego, uzupełniasz luki w zdaniach i zapisujesz ze słuchu. Na końcu piszesz z pamięci.</p>
<p><b>Słowa w kontekście.</b> Słowa z lekcji mają zdania przykładowe, a luki w zdaniach uczą też odmiany (went, cast her vote…).</p>
<p><b>Budowanie zdań.</b> Moduł „Zdania” to schematy, z których składa się większość mowy: pytania, przeczenia, czasy, modalne. Układasz zdania z kafelków, a potem piszesz je sam.</p>
<p><b>Przeplatanie.</b> Codzienna sesja miesza lekcje, bazę i gramatykę. To trudniejsze, ale trwalsze niż blok jednego tematu.</p>
<p><b>Słuchanie i mówienie.</b> Lektor czyta wszystko. Przy pisaniu możesz nacisnąć mikrofon i powiedzieć odpowiedź (w Chrome na Androidzie).</p>
<h2>Jak dodawać lekcje</h2>
<p>Po zajęciach: <b>Lekcje → Dodaj lekcję</b>. Wklej notatki, skopiuj polecenie do aplikacji Claude (albo dołącz tam PDF), a odpowiedź wklej z powrotem. Claude doda też ~20 powiązanych słów, zdania do tłumaczenia i gramatykę. Przycisk <b>Rozbuduj</b> w lekcji dorzuca kolejną porcję.</p>
<h2>Instalacja na telefonie</h2>
<p><b>Android (Chrome):</b> menu ⋮ → „Dodaj do ekranu głównego” / „Zainstaluj aplikację”.<br><b>iPhone (Safari):</b> przycisk Udostępnij → „Do ekranu początkowego”.</p>
<p>Aplikacja działa też bez internetu. Postęp jest zapisany w telefonie, więc pamiętaj o kopii zapasowej w Ustawieniach.</p>` }));
}

// ---------- Start ----------
route();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("./sw.js").catch(() => { });
}
navigator.storage?.persist?.();
