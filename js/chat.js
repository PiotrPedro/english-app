// Rozmowy z AI: scenki, luźna rozmowa, temat z lekcji. Tekst albo głos.
// Po każdej Twojej wypowiedzi AI poprawia błędy, a na koniec robi podsumowanie,
// z którego błędy i nowe słówka trafiają do powtórek.
import { allLessons, build } from "./content.js";
import { S, settings, save, todayKey, today } from "./store.js";
import { speak, stopSpeaking, canListen, listen } from "./speech.js";
import { h, toast, speakerIcon, micIcon, icon } from "./ui.js";
import { askJSON } from "./importer.js";

export const SCENARIOS = [
  { id: "free", emoji: "☕", title: "Luźna rozmowa", desc: "O czym chcesz: dzień, praca, plany, hobby.", role: "a friendly, curious English-speaking friend having a relaxed chat. Ask about the learner's day, life, work, plans and opinions.", start: "Hi! It's nice to chat with you. How's your day going so far?" },
  { id: "lesson", emoji: "📒", title: "Temat z ostatniej lekcji", desc: "Rozmowa wokół tematu i słówek z lekcji.", lesson: true },
  { id: "interview", emoji: "💼", title: "Rozmowa o pracę", desc: "Rekruter pyta o doświadczenie i mocne strony.", role: "a professional but friendly recruiter interviewing the learner for a job they want. Ask typical interview questions one at a time (experience, strengths, weaknesses, why this job, a difficult situation).", start: "Good morning, thanks for coming in. Could you start by telling me a little about yourself?" },
  { id: "restaurant", emoji: "🍝", title: "W restauracji", desc: "Zamawiasz, pytasz o menu, prosisz o rachunek.", role: "a waiter in a busy London restaurant. Greet the guest, take the order, answer questions about the menu, handle a small problem (e.g. a dish is not available), and bring the bill.", start: "Good evening! Welcome. Have you had a chance to look at the menu, or would you like a few more minutes?" },
  { id: "doctor", emoji: "🩺", title: "U lekarza", desc: "Opisujesz objawy i pytasz o leczenie.", role: "a GP (family doctor). Ask the patient about symptoms, how long they've had them, give simple advice and maybe a prescription.", start: "Hello, come in and take a seat. So, what seems to be the problem today?" },
  { id: "smalltalk", emoji: "🤝", title: "Small talk w pracy", desc: "Nowy kolega z zespołu przy kawie.", role: "a new colleague from the UK who just joined the learner's team. Make small talk by the coffee machine: weekend, where they live, hobbies, the job.", start: "Hi, I don't think we've met yet – I'm James, I've just joined the team. How long have you been working here?" },
  { id: "complaint", emoji: "📦", title: "Reklamacja", desc: "Zwracasz wadliwy produkt w sklepie.", role: "a shop assistant at an electronics store. The learner wants to return or complain about a faulty product. Be polite but ask questions (receipt, what's wrong, refund or replacement).", start: "Hi there, how can I help you today?" },
  { id: "flat", emoji: "🏠", title: "Wynajem mieszkania", desc: "Dzwonisz do właściciela w sprawie mieszkania.", role: "a landlord renting out a flat. The learner calls to ask about the flat: price, bills, location, when they can move in, pets, viewing.", start: "Hello, Mark speaking. You're calling about the flat on Oak Street, right?" },
  { id: "travel", emoji: "✈️", title: "Hotel i lotnisko", desc: "Meldujesz się, załatwiasz problem z rezerwacją.", role: "a hotel receptionist. The learner checks in, but there is a small problem with the reservation that needs to be solved politely.", start: "Good afternoon and welcome to the Riverside Hotel. Are you checking in?" },
  { id: "debate", emoji: "⚖️", title: "Dyskusja / debata", desc: "AI ma inne zdanie – bronisz swojego.", role: "a friendly debate partner. Pick a light, interesting everyday topic (e.g. working from home, social media, city vs countryside) and politely take the OPPOSITE view to the learner, asking them to justify their opinion.", start: "Let's have a friendly debate! Here's a statement: \"Working from home is better than working in an office.\" Do you agree or disagree?" },
];

const TURN_SCHEMA = {
  type: "object",
  properties: {
    correction: {
      type: "object",
      properties: {
        has_error: { type: "boolean" },
        better: { type: "string" },
        explanation_pl: { type: "string" },
      },
      required: ["has_error", "better", "explanation_pl"],
      additionalProperties: false,
    },
    reply: { type: "string" },
    reply_pl: { type: "string" },
    suggestions: { type: "array", items: { type: "string" } },
  },
  required: ["correction", "reply", "reply_pl", "suggestions"],
  additionalProperties: false,
};

const SUMMARY_SCHEMA = {
  type: "object",
  properties: {
    praise_pl: { type: "string" },
    mistakes: { type: "array", items: { type: "object", properties: { wrong: { type: "string" }, better: { type: "string" }, pl: { type: "string" }, explanation_pl: { type: "string" } }, required: ["wrong", "better", "pl", "explanation_pl"], additionalProperties: false } },
    words: { type: "array", items: { type: "object", properties: { en: { type: "string" }, pl: { type: "string" }, example: { type: "string" }, example_pl: { type: "string" } }, required: ["en", "pl", "example", "example_pl"], additionalProperties: false } },
    tip_pl: { type: "string" },
  },
  required: ["praise_pl", "mistakes", "words", "tip_pl"],
  additionalProperties: false,
};

function latestLesson() {
  return [...allLessons()].sort((a, b) => (b.date || "").localeCompare(a.date || ""))[0];
}

function scenarioFor(id) {
  const sc = SCENARIOS.find((s) => s.id === id) || SCENARIOS[0];
  if (!sc.lesson) return sc;
  const L = latestLesson();
  if (!L) return SCENARIOS[0];
  const words = (L.words || []).slice(0, 30).map((w) => w.en).join(", ");
  const q = (L.speaking || [])[0]?.q || `Let's talk about "${L.title}".`;
  return {
    ...sc, title: `Temat: ${L.title}`,
    role: `an English conversation partner discussing the topic of the learner's last lesson: "${L.title}" (${L.summary || ""}). Naturally use and encourage the learner to use these words: ${words}. Ask about their own experience and opinions.`,
    start: `Today let's talk about the topic of your last lesson. ${q}`,
  };
}

function systemPrompt(sc) {
  return `You are ${sc.role}
The learner is Polish, English level about B1–B2. Their main difficulty is building sentences – they sometimes lack a word or the right verb form.

Rules for every turn:
- "reply": stay in your role. Natural, spoken, friendly English. 1–3 short sentences (max ~40 words). Usually end with ONE question so the conversation keeps going. Slightly simplify if the learner struggles. Never lecture in the reply.
- "correction": look ONLY at the learner's last message. If it has a grammar / vocabulary / word-order mistake or sounds unnatural, has_error = true, "better" = the corrected natural version of their whole message, "explanation_pl" = a very short explanation in Polish (max 20 words). If the learner wrote in Polish or mixed Polish, has_error = true and "better" = how to say it in English. If it's fine, has_error = false, "better" = "", "explanation_pl" = "". Ignore missing punctuation and capital letters.
- "reply_pl": Polish translation of your reply.
- "suggestions": 2 short example answers (B1, max 12 words) the learner could say next.`;
}

// ---------- Widoki ----------
export function viewChatList(app, page) {
  const hasKey = !!settings().apiKey;
  page("Rozmowa z AI", "Wybierz temat i rozmawiaj na głos albo pisząc. AI poprawia Twoje błędy, podpowiada, co powiedzieć, a na koniec dodaje błędy i nowe słówka do powtórek.",
    !hasKey ? h("div", { class: "card keybox" },
      h("div", { class: "card-title" }, "🔑 Potrzebny klucz API"),
      h("p", { class: "small" }, "Rozmowy w aplikacji korzystają z Claude przez Twój klucz API (płatność za użycie, zwykle kilka groszy za rozmowę)."),
      h("a", { class: "btn primary small", href: "#/settings" }, "Dodaj klucz w ustawieniach"),
      h("p", { class: "small muted" }, "Bez klucza też możesz ćwiczyć: wybierz temat i kliknij „Rozmawiaj w aplikacji Claude”. Tam w trybie głosowym porozmawiasz na żywo.")) : null,
    h("div", { class: "scenarios" }, ...SCENARIOS.map((s0) => {
      const s = scenarioFor(s0.id);
      return h("a", { class: "scenario", href: "#/chat/" + s0.id },
        h("span", { class: "sc-emoji" }, s0.emoji),
        h("div", { class: "grow" }, h("div", { class: "card-title" }, s.title), h("div", { class: "muted small" }, s0.desc)),
        h("span", { class: "chev", html: icon("chevron", 18) }));
    })),
  );
}

export function viewChat(app, id, back) {
  const sc = scenarioFor(id);
  const hasKey = !!settings().apiKey;
  const history = [];            // {role, content} do API
  const mistakes = [];           // poprawki z rozmowy
  let voiceMode = false;
  let busy = false;

  const list = h("div", { class: "chat-list" });
  const input = h("textarea", { class: "chat-input", rows: 1, placeholder: "Napisz po angielsku…", autocapitalize: "sentences" });
  input.addEventListener("input", () => { input.style.height = "auto"; input.style.height = Math.min(120, input.scrollHeight) + "px"; });
  input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } });
  const sendBtn = h("button", { class: "icon-btn send", html: icon("chevron", 22), "aria-label": "Wyślij", onclick: () => send() });
  const micBtn = canListen() ? h("button", { class: "icon-btn mic", html: micIcon, "aria-label": "Mów", onclick: () => record() }) : null;
  const voiceBtn = h("button", { class: "chip", onclick: () => { voiceMode = !voiceMode; voiceBtn.classList.toggle("on", voiceMode); voiceBtn.textContent = voiceMode ? "🎙 Tryb głosowy: WŁ" : "🎙 Tryb głosowy"; if (voiceMode) toast(canListen() ? "AI czyta odpowiedzi, a potem sam włączam mikrofon" : "AI czyta odpowiedzi. Mów przez mikrofon na klawiaturze iPhone'a."); } }, "🎙 Tryb głosowy");
  const sugBox = h("div", { class: "sugs" });

  function aiBubble(text, pl) {
    const tr = h("div", { class: "msg-pl", hidden: true }, pl || "");
    return h("div", { class: "msg left ai" },
      h("div", { class: "msg-en" }, text),
      tr,
      h("div", { class: "msg-tools" },
        h("button", { class: "icon-btn tiny", html: speakerIcon, onclick: () => speak(text) }),
        pl ? h("button", { class: "mini", onclick: (e) => { tr.hidden = !tr.hidden; e.currentTarget.textContent = tr.hidden ? "PL" : "ukryj"; } }, "PL") : null));
  }
  function userBubble(text) { return h("div", { class: "msg right" }, h("div", { class: "msg-en" }, text)); }
  function correctionCard(c, original) {
    const saved = { v: false };
    return h("div", { class: "correction" },
      h("div", {}, "✏️ ", h("b", {}, "Lepiej: "), c.better, h("button", { class: "icon-btn tiny", html: speakerIcon, onclick: () => speak(c.better) })),
      c.explanation_pl ? h("div", { class: "muted small" }, c.explanation_pl) : null,
      h("button", { class: "mini", onclick: (e) => { if (saved.v) return; saved.v = true; addToReview([{ wrong: original, better: c.better, pl: "", explanation_pl: c.explanation_pl }], []); e.currentTarget.textContent = "✓ dodano do powtórek"; } }, "➕ do powtórek"));
  }
  const scroll = () => requestAnimationFrame(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }));

  function showSuggestions(arr) {
    sugBox.replaceChildren(...(arr || []).slice(0, 2).map((s) => h("button", { class: "sug", onclick: () => { input.value = s; input.focus(); input.dispatchEvent(new Event("input")); } }, "💡 " + s)));
  }

  function aiSay(text, pl, sugs) {
    list.append(aiBubble(text, pl));
    showSuggestions(sugs);
    scroll();
    if (voiceMode || settings().autoSpeak) speak(text, { onend: () => { if (voiceMode && micBtn) record(); } });
  }

  async function record() {
    if (busy || !micBtn) return;
    stopSpeaking();
    micBtn.classList.add("rec"); input.placeholder = "Słucham…";
    try {
      const alts = await listen();
      if (alts[0]) { input.value = alts[0]; if (voiceMode) send(); }
    } catch (e) { if (e.message !== "no-speech" && e.message !== "aborted") toast("Mikrofon: " + e.message); }
    micBtn.classList.remove("rec"); input.placeholder = "Napisz po angielsku…";
  }

  async function send() {
    const text = input.value.trim();
    if (!text || busy) return;
    if (!hasKey) return toast("Dodaj klucz API w ustawieniach albo użyj aplikacji Claude (przycisk wyżej).", 4000);
    busy = true; input.value = ""; input.style.height = "auto"; sugBox.replaceChildren();
    list.append(userBubble(text));
    const typing = h("div", { class: "msg left ai typing" }, h("span"), h("span"), h("span"));
    list.append(typing); scroll();
    history.push({ role: "user", content: text });
    try {
      const r = await askJSON({ system: systemPrompt(sc) + `\n\nYou already opened the conversation by saying: "${sc.start}"`, messages: history, schema: TURN_SCHEMA, maxTokens: 1500 });
      typing.remove();
      if (r.correction?.has_error && r.correction.better) {
        list.lastElementChild.after(correctionCard(r.correction, text));
        mistakes.push({ wrong: text, better: r.correction.better, explanation_pl: r.correction.explanation_pl });
      }
      history.push({ role: "assistant", content: r.reply });
      today().xp = (today().xp || 0) + 5; save();
      aiSay(r.reply, r.reply_pl, r.suggestions);
    } catch (e) {
      typing.remove();
      history.pop();
      list.append(h("div", { class: "chat-error" }, "⚠️ " + e.message));
      input.value = text;
    }
    busy = false;
  }

  async function finish() {
    if (history.filter((m) => m.role === "user").length < 2) return toast("Porozmawiaj chwilę dłużej – potrzebuję min. 2 Twoich wypowiedzi.");
    stopSpeaking(); sugBox.replaceChildren();
    const box = h("div", { class: "card summary" }, h("div", { class: "muted" }, "Przygotowuję podsumowanie…"));
    list.append(box); scroll();
    try {
      const transcript = history.map((m) => `${m.role === "user" ? "LEARNER" : "PARTNER"}: ${m.content}`).join("\n");
      const r = await askJSON({
        system: "You are an encouraging English teacher for a Polish B1–B2 learner. Analyse the conversation and give feedback. praise_pl: 1–2 sentences in Polish about what went well. mistakes: up to 6 most important mistakes the LEARNER made (wrong = their words, better = natural correct version, pl = Polish meaning, explanation_pl = short reason in Polish). words: 5–8 useful words or phrases for this situation that the learner did not use but should learn (with a natural example and its Polish translation). tip_pl: one practical tip in Polish.",
        messages: [{ role: "user", content: `Scenario: ${sc.title}\n\n${transcript}` }],
        schema: SUMMARY_SCHEMA, maxTokens: 3000,
      });
      const added = { v: false };
      box.replaceChildren(
        h("div", { class: "card-title" }, "📋 Podsumowanie rozmowy"),
        h("p", {}, r.praise_pl),
        r.mistakes.length ? h("div", {}, h("div", { class: "label" }, "Do poprawy"), ...r.mistakes.map((m) => h("div", { class: "sum-item" }, h("div", { class: "strike small" }, m.wrong), h("div", {}, h("b", {}, m.better), h("button", { class: "icon-btn tiny", html: speakerIcon, onclick: () => speak(m.better) })), h("div", { class: "muted small" }, m.explanation_pl)))) : h("p", {}, "Bez większych błędów – brawo! 🎉"),
        r.words.length ? h("div", {}, h("div", { class: "label" }, "Przydatne słówka"), ...r.words.map((w) => h("div", { class: "sum-item" }, h("div", {}, h("b", {}, w.en), " – ", w.pl, h("button", { class: "icon-btn tiny", html: speakerIcon, onclick: () => speak(w.en) })), h("div", { class: "muted small" }, w.example)))) : null,
        h("div", { class: "tip" }, "💡 ", r.tip_pl),
        h("button", { class: "btn primary block", onclick: (e) => { if (added.v) return; added.v = true; const n = addToReview(r.mistakes, r.words); e.currentTarget.textContent = `✓ Dodano ${n} kart do powtórek`; } }, "➕ Dodaj wszystko do powtórek"));
      today().xp = (today().xp || 0) + 20; save();
    } catch (e) { box.replaceChildren(h("div", { class: "chat-error" }, "⚠️ " + e.message)); }
    scroll();
  }

  const claudePrompt = () => `${systemPrompt(sc).split("Rules for every turn:")[0]}
Let's have a spoken conversation. Stay in your role and keep each reply short (1–3 sentences), usually ending with a question. After each of my answers, if I made a mistake, first give a very short correction ("Better: …" + a few words of explanation in Polish), then continue the conversation. Start now with: "${sc.start}"`;

  app.append(
    back,
    h("div", { class: "chat-head" },
      h("div", { class: "grow" }, h("h1", {}, sc.title)),
      h("button", { class: "btn ghost small", onclick: finish }, "Zakończ")),
    h("div", { class: "row gap wrap chat-opts" },
      voiceBtn,
      h("button", { class: "chip", onclick: async () => { try { await navigator.clipboard.writeText(claudePrompt()); toast("Skopiowano – wklej w Claude i włącz tryb głosowy 🎙", 4000); } catch { } window.open("https://claude.ai/new", "_blank"); } }, "↗ Rozmawiaj w aplikacji Claude")),
    list,
    h("div", { class: "chat-bar" }, sugBox, h("div", { class: "chat-row" }, micBtn, input, sendBtn)),
  );
  document.body.classList.add("in-chat");
  aiSay(sc.start, "", []);
  if (!hasKey) list.append(h("div", { class: "chat-error" }, "🔑 Żeby rozmawiać tutaj, dodaj klucz API w Ustawieniach. Możesz też kliknąć „Rozmawiaj w aplikacji Claude”: polecenie skopiuje się samo, wklej je w Claude i włącz tryb głosowy."));
}

// Zapisuje poprawki i słówka jako lekcję „Z rozmów z AI”, żeby trafiły do powtórek
function addToReview(mistakes, words) {
  const id = "rozmowy-z-ai";
  let L = S().lessons.find((l) => l.id === id);
  if (!L) {
    L = { id, title: "Z rozmów z AI", level: "", date: todayKey(), summary: "Twoje poprawione błędy i nowe słówka z rozmów z AI.", words: [], phrases: [], sentences: [], dialogues: [], grammar: [], speaking: [], notes: [] };
    S().lessons.push(L);
  }
  L.date = todayKey();
  let n = 0;
  for (const m of mistakes) {
    if (!m.better || L.sentences.some((s) => s.en === m.better)) continue;
    L.sentences.push({ pl: m.pl || `Popraw: „${m.wrong}”` + (m.explanation_pl ? ` (${m.explanation_pl})` : ""), en: m.better });
    n++;
  }
  for (const w of words) {
    if (!w.en || L.words.some((x) => x.en.toLowerCase() === w.en.toLowerCase())) continue;
    L.words.push({ en: w.en, pl: w.pl, examples: w.example ? [[w.example, w.example_pl || ""]] : [] });
    n++;
  }
  save(true); build();
  return n;
}
