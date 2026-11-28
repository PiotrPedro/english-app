// Dodawanie lekcji: prosta lista, JSON od Claude (wklejony) albo automatycznie przez API.
import { settings } from "./store.js";

const SHAPE = `{
  "title": "English title of the lesson",
  "level": "B1–B2",
  "summary": "2 zdania po polsku: o czym była lekcja",
  "words": [{
    "en": "word or collocation", "pl": "naturalne tłumaczenie", "def": "short English definition",
    "examples": [["Real-life example sentence.", "Tłumaczenie."], ["Second example from a different situation.", "Tłumaczenie."], ["Third example.", "Tłumaczenie."]],
    "coll": ["common collocation", "another collocation"],
    "family": "word family, e.g. mature (adj) · maturity (n) · immature",
    "mistake": "typowy błąd Polaków / pułapka (po polsku) – albo pusty string",
    "extra": false
  }],
  "phrases": [{"en": "Useful expression for this topic", "pl": "Tłumaczenie"}],
  "dialogues": [{"title": "Tytuł po polsku", "setting": "Kto i gdzie rozmawia (po polsku)", "lines": [["Name", "English line.", "Polskie tłumaczenie."]]}],
  "sentences": [{"pl": "Zdanie po polsku.", "en": "Most natural English translation.||Another fully correct version."}],
  "grammar": [{"title": "Grammar point", "explain": "Wyjaśnienie po polsku (możesz użyć <b>), z typowym błędem Polaków", "examples": [["English example.", "Polski przykład."]]}],
  "speaking": [{"q": "Discussion question?", "qPl": "Pytanie po polsku", "model": "A natural 3–5 sentence B1–B2 model answer using the lesson vocabulary."}],
  "notes": ["Najważniejsze fakty z lekcji po polsku"]
}`;

const RULES = `Quality rules – this matters most:
- "words": EVERY vocabulary item from the lesson (extra: false) PLUS 15–20 related, genuinely useful words, phrasal verbs and collocations the learner will need to TALK about this topic in real life (extra: true). Do not just copy the lesson – expand it.
- Each word needs 2–3 examples from DIFFERENT everyday situations (work, home, friends, shopping, news…), natural spoken English, each containing the word (same or inflected form). No textbook-style or repeated sentences.
- "coll": 2–3 real collocations. "family": word family when useful. "mistake": a real, specific trap for Polish speakers (false friends, wrong preposition, wrong verb e.g. make/do) – only when there is one.
- "pl": the most natural Polish equivalent (not word-for-word); alternatives separated by " / ". Verbs without "to".
- "dialogues": 2 natural dialogues (8–10 short lines each) between two people in realistic situations, using many lesson words. Lines under 15 words.
- "sentences": 15 Polish sentences to translate, from simple to harder, about the learner's own life and opinions, mixing lesson vocabulary with basic structures (present simple, past simple, present perfect, future, questions, negatives, modals). "en": most natural translation; add other fully correct versions separated by "||".
- "grammar": 2–4 grammar points that appear in the lesson, explained in Polish, each with 2–3 examples.
- "speaking": 4–5 discussion questions with model answers.
- "phrases": 6–8 ready-to-use sentence starters for discussing this topic.
Return ONLY the JSON object – no markdown fences, no comments.`;

export function lessonPrompt(text) {
  return `You are an excellent English teacher helping a Polish learner (level about B1–B2). They take private lessons and often get stuck building sentences because a word or a verb form is missing. Turn the lesson notes below into rich study material for a flashcard / translation / speaking app, and EXPAND it well beyond the notes.

Return ONE JSON object with exactly this shape:
${SHAPE}

${RULES}

If a file (e.g. PDF) is attached, treat it as the lesson notes too.

LESSON NOTES:
"""
${text.trim() || "(see the attached file)"}
"""`;
}

export function expandPrompt(lesson) {
  const have = (lesson.words || []).map((w) => w.en).join(", ");
  return `You are an excellent English teacher helping a Polish learner (level about B1–B2). Below is an existing lesson from their app. ADD NEW material on the same topic only – do not repeat anything already there.

Return ONE JSON object with the same shape as below, containing ONLY new items:
${SHAPE}

Add: 20 new related words / phrasal verbs / collocations (extra: true) with 2–3 real-life examples each, 6 new phrases, 1 new dialogue, 12 new translation sentences, 1–2 new grammar points if useful, 3 new speaking questions with model answers. Leave "title" and "summary" as empty strings and "notes" as an empty array.

${RULES}

Words already in the lesson: ${have}

LESSON TITLE: ${lesson.title}
SUMMARY: ${lesson.summary || ""}
NOTES: ${(lesson.notes || []).join(" | ")}`;
}

// Wyciąga JSON z odpowiedzi (nawet jeśli Claude doda ```json albo tekst wokół)
export function parseLessonJSON(text) {
  let t = text.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  if (a < 0 || b < 0) throw new Error("Nie znalazłem JSON-a. Skopiuj całą odpowiedź Claude.");
  const obj = JSON.parse(t.slice(a, b + 1));
  return normalize(obj);
}

function normalize(o) {
  const arr = (x) => (Array.isArray(x) ? x : []);
  const str = (x) => (typeof x === "string" ? x.trim() : "");
  const pairs = (x) => arr(x).map((e) => (Array.isArray(e) ? [str(e[0]), str(e[1])] : [str(e?.en), str(e?.pl)])).filter((e) => e[0]);
  return {
    title: str(o.title),
    level: str(o.level),
    summary: str(o.summary),
    words: arr(o.words).map((w) => {
      const examples = pairs(w.examples);
      if (!examples.length && w.ex) examples.push([str(w.ex), str(w.exPl)]);
      return { en: str(w.en), pl: str(w.pl), def: str(w.def), examples, coll: arr(w.coll).map(str).filter(Boolean), family: str(w.family), mistake: str(w.mistake), extra: !!w.extra };
    }).filter((w) => w.en && w.pl),
    phrases: arr(o.phrases).map((p) => ({ en: str(p.en), pl: str(p.pl) })).filter((p) => p.en && p.pl),
    dialogues: arr(o.dialogues).map((d) => ({ title: str(d.title) || "Dialog", setting: str(d.setting), lines: arr(d.lines).map((l) => (Array.isArray(l) ? [str(l[0]), str(l[1]), str(l[2])] : [str(l.who), str(l.en), str(l.pl)])).filter((l) => l[1]) })).filter((d) => d.lines.length),
    sentences: arr(o.sentences).map((s) => (Array.isArray(s) ? { pl: str(s[0]), en: str(s[1]) } : { pl: str(s.pl), en: str(s.en) })).filter((s) => s.pl && s.en),
    grammar: arr(o.grammar).map((g) => ({ title: str(g.title), explain: str(g.explain), examples: pairs(g.examples) })).filter((g) => g.title),
    speaking: [...arr(o.speaking).map((q) => ({ q: str(q.q), qPl: str(q.qPl), model: str(q.model) })), ...arr(o.questions).map((q) => ({ q: str(q), qPl: "", model: "" }))].filter((q) => q.q),
    notes: arr(o.notes).map(str).filter(Boolean),
  };
}

// Prosta lista: "english - polski" / "english = polski" / "english | polski | przykład"
export function parseSimple(text) {
  const words = [], sentences = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    let parts;
    if (line.includes("|")) parts = line.split("|");
    else if (line.includes(" = ")) parts = line.split(" = ");
    else if (/\s[-–—]\s/.test(line)) parts = line.split(/\s[-–—]\s/);
    else if (line.includes("\t")) parts = line.split("\t");
    else continue;
    const [en, pl, ex, exPl] = parts.map((p) => p.trim());
    if (!en || !pl) continue;
    if (en.split(" ").length > 5 && /[.?!]$/.test(en)) sentences.push({ pl, en });
    else words.push({ en, pl, examples: ex ? [[ex, exPl || ""]] : [] });
  }
  return { words, sentences };
}

export function mergeLesson(lesson, add) {
  const key = (s) => String(s || "").toLowerCase().trim();
  const sEn = (s) => key(Array.isArray(s) ? s[1] : s.en);
  const haveW = new Set((lesson.words || []).map((w) => key(w.en)));
  const haveP = new Set((lesson.phrases || []).map((p) => key(p.en)));
  const haveS = new Set((lesson.sentences || []).map(sEn));
  lesson.words = [...(lesson.words || []), ...add.words.filter((w) => !haveW.has(key(w.en)))];
  lesson.phrases = [...(lesson.phrases || []), ...(add.phrases || []).filter((p) => !haveP.has(key(p.en)))];
  lesson.sentences = [...(lesson.sentences || []), ...(add.sentences || []).filter((s) => !haveS.has(sEn(s)))];
  lesson.dialogues = [...(lesson.dialogues || []), ...(add.dialogues || [])];
  lesson.grammar = [...(lesson.grammar || []), ...(add.grammar || [])];
  lesson.speaking = [...(lesson.speaking || []), ...(add.speaking || [])];
  lesson.notes = [...(lesson.notes || []), ...(add.notes || [])];
  return lesson;
}

// Automatyczne generowanie przez Claude API (klucz użytkownika, zapisany tylko w telefonie).
export async function askClaude(prompt, onProgress) {
  const { apiKey, model } = settings();
  if (!apiKey) throw new Error("Brak klucza API – dodaj go w Ustawieniach.");
  const { default: Anthropic } = await import("https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.7.0/+esm");
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  const stream = client.beta.messages.stream({
    model: model || "claude-opus-5-5",
    max_tokens: 32000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium" },
    messages: [{ role: "user", content: prompt }],
  });
  let chars = 0;
  stream.on("text", (t) => { chars += t.length; onProgress?.(chars); });
  const msg = await stream.finalMessage();
  if (msg.stop_reason === "refusal") throw new Error("Model odmówił odpowiedzi. Spróbuj przez aplikację Claude.");
  if (msg.stop_reason === "max_tokens") throw new Error("Odpowiedź była za długa i została ucięta. Skróć notatki.");
  return msg.content.filter((b) => b.type === "text").map((b) => b.text).join("");
}

export function slug(s) {
  return (s || "lekcja").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ł/g, "l")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) + "-" + Date.now().toString(36);
}

// ---------- Rozmowy z AI ----------
let clientPromise = null;
async function getClient() {
  const { apiKey } = settings();
  if (!apiKey) throw new Error("Brak klucza API – dodaj go w Ustawieniach.");
  if (!clientPromise || clientPromise.key !== apiKey) {
    const p = import("https://cdn.jsdelivr.net/npm/@anthropic-ai/sdk@1.7.0/+esm").then(({ default: Anthropic }) => new Anthropic({ apiKey, dangerouslyAllowBrowser: true }));
    p.key = apiKey; clientPromise = p;
  }
  return clientPromise;
}

// Jedno zapytanie zwracające JSON zgodny ze schematem (structured outputs).
export async function askJSON({ system, messages, schema, maxTokens = 2000, model }) {
  const client = await getClient();
  const m = model || settings().chatModel || settings().model || "claude-opus-5-5";
  const params = {
    model: m,
    max_tokens: maxTokens,
    system,
    messages,
    output_config: { effort: "low", format: { type: "json_schema", schema } },
  };
  // Serwerowy fallback po odmowie – dostępny dla Opus/Sonnet, nie dla Haiku
  if (!m.includes("haiku")) { params.betas = ["server-side-fallback-2026-07-01"]; params.fallbacks = "default"; }
  const msg = await client.beta.messages.create(params);
  if (msg.stop_reason === "refusal") throw new Error("Model odmówił odpowiedzi – spróbuj inaczej sformułować wypowiedź.");
  if (msg.stop_reason === "max_tokens") throw new Error("Odpowiedź została ucięta – spróbuj jeszcze raz.");
  const text = msg.content.filter((b) => b.type === "text").map((b) => b.text).join("");
  return JSON.parse(text);
}
