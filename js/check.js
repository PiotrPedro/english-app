// Sprawdzanie odpowiedzi: wyrozumiałe dla skrótów (don't = do not),
// wielkości liter, interpunkcji, przedimków i drobnych literówek.
const CONTRACTIONS = {
  "can't": "cannot", "cant": "cannot", "can not": "cannot", "won't": "will not", "shan't": "shall not",
  "n't": " not", "'m": " am", "'re": " are", "'ve": " have", "'ll": " will", "'d": " would",
};

export function canon(s) {
  let t = " " + s.toLowerCase().replace(/[’‘`]/g, "'").replace(/[“”"]/g, "") + " ";
  // skróty wpisane bez apostrofu (telefon często go pomija)
  t = t.replace(/\b(do|does|did|is|are|was|were|have|has|had|could|would|should|must)nt\b/g, "$1n't")
    .replace(/\bwont\b/g, "won't").replace(/\bim\b/g, "i'm").replace(/\bive\b/g, "i've")
    .replace(/\b(you|we|they)re\b/g, "$1're").replace(/\b(you|we|they)ve\b/g, "$1've").replace(/\b(it|that|what|there)s\b/g, "$1's");
  t = t.replace(/\bcan't\b|\bcant\b|\bcan not\b/g, "cannot").replace(/\bwon't\b/g, "will not");
  t = t.replace(/n't\b/g, " not").replace(/'m\b/g, " am").replace(/'re\b/g, " are")
    .replace(/'ve\b/g, " have").replace(/'ll\b/g, " will").replace(/'d\b/g, " would");
  // he's / it's / she's / that's / what's / there's -> is (najczęstsze znaczenie)
  t = t.replace(/\b(he|she|it|that|what|there|who|where|here|how)'s\b/g, "$1 is");
  t = t.replace(/\bgonna\b/g, "going to").replace(/\bwanna\b/g, "want to");
  t = t.replace(/\bok\b/g, "okay");
  t = t.replace(/[.,!?;:()\-–—…]/g, " ").replace(/\s+/g, " ").trim();
  return t;
}

const stripLoose = (s) => s.replace(/^(to|a|an|the) /, "").replace(/ (a|an|the) /g, " ");

export function lev(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

// Rozbija "film / movie" lub "A||B" na warianty
export function variants(answer, sep) {
  const parts = sep === "||" ? answer.split("||") : answer.split(/\s*\/\s*|\|\|/);
  return parts.map((p) => p.trim()).filter(Boolean);
}

// Zwraca {ok: 'exact'|'close'|'article'|false, best}
export function check(input, answer, { sentence = false } = {}) {
  const user = canon(input);
  if (!user) return { ok: false, best: variants(answer, sentence ? "||" : "/")[0] };
  const vs = variants(answer, sentence ? "||" : "/");
  let best = vs[0], bestDist = Infinity;
  for (const v of vs) {
    const c = canon(v.replace(/\(.*?\)/g, ""));
    if (c === user) return { ok: "exact", best: v };
    if (stripLoose(c) === stripLoose(user)) return { ok: sentence ? "article" : "exact", best: v };
    const d = lev(c, user);
    if (d < bestDist) { bestDist = d; best = v; }
  }
  if (sentence) {
    // w zdaniach literówka to tylko drobna pomyłka w pisowni słowa – inne słowo (in/to) to błąd
    for (const v of vs) {
      const A = canon(v).split(" "), B = user.split(" ");
      if (A.length !== B.length) continue;
      const bad = A.filter((w, k) => w !== B[k]);
      if (bad.length && bad.length <= 2 && A.every((w, k) => w === B[k] || (w.length >= 4 && lev(w, B[k]) <= 1))) return { ok: "close", best: v };
    }
    return { ok: false, best };
  }
  const len = canon(best).length;
  const allowed = len <= 4 ? 0 : len <= 7 ? 1 : len <= 20 ? 2 : Math.ceil(len * 0.1);
  if (bestDist <= allowed) return { ok: "close", best };
  return { ok: false, best };
}

// Różnica słowo po słowie do pokazania błędów
export function diffWords(input, answer) {
  const a = canon(input).split(" "), b = canon(answer).split(" ");
  const setA = new Set(a);
  return b.map((w) => ({ w, ok: setA.has(w) }));
}
