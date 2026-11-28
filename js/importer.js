// Dodawanie lekcji: prosta lista, JSON od Claude (wklejony) albo automatycznie przez API.
import { settings } from "./store.js";

const SHAPE = `{
  "title": "English title of the lesson",
  "level": "B1–B2",
  "summary": "1–2 zdania po polsku o czym była lekcja",
  "words": [{"en": "word", "pl": "tłumaczenie", "def": "short English definition", "ex": "Example sentence.", "exPl": "Tłumaczenie przykładu.", "extra": false}],
  "phrases": [{"en": "Useful expression...", "pl": "Tłumaczenie..."}],
  "sentences": [{"pl": "Zdanie po polsku.", "en": "Natural English translation.||Another correct version."}],
  "grammar": [{"title": "Grammar point", "explain": "Wyjaśnienie po polsku (możesz użyć <b>)", "examples": [["English example.", "Polski przykład."]]}],
  "questions": ["Discussion question?"],
  "notes": ["Najważniejsze fakty z lekcji po polsku"]
}`;

const RULES = `Rules:
- "words": EVERY vocabulary item from the lesson (extra: false), PLUS 15–25 related, genuinely useful words and collocations on the same topic that the learner will need to talk about it (extra: true). Verbs without "to". Most natural Polish translation; alternatives separated by " / ". "def": short English definition. "ex": a natural B1–B2 example sentence that CONTAINS the word (same or inflected form). "exPl": Polish translation of the example.
- "phrases": 6–10 useful sentence starters / expressions for discussing this topic.
- "sentences": 12–15 Polish sentences to translate into English, from simple to harder, mixing lesson vocabulary with basic structures (present simple, past simple, present perfect, future, questions, negatives, modal verbs). "en" = most natural translation; add other fully correct versions separated by "||".
- "grammar": 1–3 short grammar points that appear in the lesson, explained in Polish, each with 2 examples.
- "questions": 4–6 discussion questions in English.
- "notes": key facts from the lesson, short, in Polish.
- British or American spelling is fine, be consistent.
Return ONLY the JSON object – no markdown fences, no comments.`;

export function lessonPrompt(text) {
  return `You are helping a Polish learner of English (level about B1–B2). They take private lessons and sometimes struggle to build basic sentences because a word or a verb form is missing. Turn the lesson notes below into study material for a flashcard / translation app, and EXPAND it with related useful content.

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
  return `You are helping a Polish learner of English (level about B1–B2). Below is an existing lesson from their app. ADD NEW material on the same topic only – do not repeat anything that is already there.

Return ONE JSON object with the same shape as below, containing ONLY new items:
${SHAPE}

Add: 20 new related words/collocations (extra: true) with examples, 6 new phrases, 12 new translation sentences (simple → harder, practising basic structures and the lesson words), 1–2 new grammar points if useful, 3 new discussion questions. Leave "title", "summary" and "notes" as empty strings / empty array.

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
  return {
    title: str(o.title),
    level: str(o.level),
    summary: str(o.summary),
    words: arr(o.words).map((w) => ({ en: str(w.en), pl: str(w.pl), def: str(w.def), ex: str(w.ex), exPl: str(w.exPl), extra: !!w.extra })).filter((w) => w.en && w.pl),
    phrases: arr(o.phrases).map((p) => ({ en: str(p.en), pl: str(p.pl), ex: str(p.ex), exPl: str(p.exPl) })).filter((p) => p.en && p.pl),
    sentences: arr(o.sentences).map((s) => (Array.isArray(s) ? [str(s[0]), str(s[1])] : [str(s.pl), str(s.en)])).filter((s) => s[0] && s[1]),
    grammar: arr(o.grammar).map((g) => ({ title: str(g.title), explain: str(g.explain), examples: arr(g.examples).filter(Array.isArray) })).filter((g) => g.title),
    questions: arr(o.questions).map(str).filter(Boolean),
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
    if (en.split(" ").length > 5 && /[.?!]$/.test(en)) sentences.push([pl, en]);
    else words.push({ en, pl, ex: ex || "", exPl: exPl || "" });
  }
  return { words, sentences };
}

export function mergeLesson(lesson, add) {
  const key = (s) => s.toLowerCase().trim();
  const haveW = new Set((lesson.words || []).map((w) => key(w.en)));
  const haveP = new Set((lesson.phrases || []).map((p) => key(p.en)));
  const haveS = new Set((lesson.sentences || []).map((s) => key(Array.isArray(s) ? s[1] : s.en)));
  lesson.words = [...(lesson.words || []), ...add.words.filter((w) => !haveW.has(key(w.en)))];
  lesson.phrases = [...(lesson.phrases || []), ...(add.phrases || []).filter((p) => !haveP.has(key(p.en)))];
  lesson.sentences = [...(lesson.sentences || []), ...(add.sentences || []).filter((s) => !haveS.has(key(s[1])))];
  lesson.grammar = [...(lesson.grammar || []), ...(add.grammar || [])];
  lesson.questions = [...(lesson.questions || []), ...(add.questions || [])];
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
