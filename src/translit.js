/*
  Latin → Georgian transliteration for search (client-side, no network).

  Informal Latin spelling of Georgian is ambiguous (k = კ or ქ, t = ტ or თ, p = პ or ფ, c/ts = ც or წ …),
  so a query is parsed into TOKENS: one token per Georgian letter, each holding every letter it may stand for,
  most likely first. e.g. "kvercxi" → ['კქ','ვ','ე','რ','ცწ','ხ','ი'].
  Matching tests a token list against text directly, so no candidate is ever lost to a cap.
*/

// Longest first. Each value: possible Georgian letters, most likely first.
const MULTI = [
  ['tch', 'ჭჩ'], ["ch'", 'ჭ'], ["ts'", 'წ'], ["k'", 'კ'], ["t'", 'ტ'], ["p'", 'პ'],
  ['ch', 'ჩჭ'], ['sh', 'შ'], ['zh', 'ჟ'], ['ts', 'ცწ'], ['tz', 'წც'], ['dz', 'ძ'],
  ['kh', 'ხ'], ['gh', 'ღ'], ['ph', 'ფ'],
]
const SINGLE = {
  a: 'ა', b: 'ბ', g: 'გ', d: 'დ', e: 'ე', v: 'ვ', z: 'ზ', i: 'ი', l: 'ლ', m: 'მ', n: 'ნ', o: 'ო',
  r: 'რ', s: 'ს', u: 'უ', f: 'ფ', h: 'ჰ',
  k: 'კქ', t: 'ტთ', p: 'პფ', q: 'ქყ', c: 'ცწ', j: 'ჯჟ', w: 'წ', x: 'ხ', y: 'ყ',
}

export const hasLatin = (s) => /[a-z]/i.test(s)

/** "kvercxi" → ['კქ','ვ','ე','რ','ცწ','ხ','ი']. Georgian letters, digits etc. pass through as-is. */
export function tokenize(str) {
  const s = str.toLowerCase()
  const out = []
  let i = 0
  outer: while (i < s.length) {
    for (const [lat, geo] of MULTI) {
      if (s.startsWith(lat, i)) { out.push(geo); i += lat.length; continue outer }
    }
    out.push(SINGLE[s[i]] || s[i])
    i++
  }
  return out
}

/** Most likely single spelling: "banani" → "ბანანი". */
export const toGeorgian = (str) => tokenize(str).map((t) => t[0]).join('')

/** All candidate spellings, most likely first, capped (default 64). */
export function variants(str, cap = 64) {
  let acc = ['']
  for (const t of tokenize(str)) {
    const next = []
    for (const a of acc) for (const ch of t) { if (next.length < cap) next.push(a + ch) }
    acc = next
  }
  return acc
}

/** Index of the first place the tokens match inside text, or -1. */
export function indexOfTokens(text, tokens, from = 0) {
  const n = tokens.length
  for (let i = from; i + n <= text.length; i++) {
    let k = 0
    while (k < n && tokens[k].includes(text[i + k])) k++
    if (k === n) return i
  }
  return -1
}

/** Edit distance (insert / delete / substitute / swap of neighbours) between a token list and a word. */
export function distance(tokens, word) {
  const n = tokens.length, m = word.length
  const d = Array.from({ length: n + 1 }, (_, i) => { const r = new Array(m + 1).fill(0); r[0] = i; return r })
  for (let j = 0; j <= m; j++) d[0][j] = j
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const hit = tokens[i - 1].includes(word[j - 1])
      let v = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (hit ? 0 : 1))
      if (i > 1 && j > 1 && tokens[i - 1].includes(word[j - 2]) && tokens[i - 2].includes(word[j - 1])) {
        v = Math.min(v, d[i - 2][j - 2] + 1)
      }
      d[i][j] = v
    }
  }
  return d[n][m]
}

/* ---------- Search engine used by the improved Search screen ---------- */

const STOP = new Set(['და'])
const geoWords = (s) => (s.toLowerCase().match(/[ა-ჰ]+/g) || []).filter((w) => !STOP.has(w))
const literal = (word) => [...word]
// 3–5 letters: one typo, longer: two. Shorter queries are never "corrected".
const maxTypos = (n) => (n < 3 ? 0 : n <= 5 ? 1 : 2)

// Category names carry case endings and compounds ("რძის ნაწარმი", "პურ-ფუნთუშეული"),
// so a query word matches a category when it starts one of its words, final vowel optional (რძე → რძ|ის).
const stem = (t) => (t.length >= 3 && t[t.length - 1].length === 1 && 'აეი'.includes(t[t.length - 1]) ? t.slice(0, -1) : t)
const catHit = (name, t) => {
  const st = stem(t)
  if (st.length < 2) return null
  return geoWords(name).find((w) => indexOfTokens(w.slice(0, st.length), st) === 0) || null
}
// Spell the tokens the way the matched text spells them.
const resolve = (t, text, i) => t.map((tok, k) => (text[i + k] && tok.includes(text[i + k]) ? text[i + k] : tok[0])).join('')

/**
 * smartSearch("kvrcxi", products, categories) →
 *   { prods, cats, shown, corrected, alts }
 *   shown:     Georgian spelling that was searched, when the query had Latin letters (else null)
 *   corrected: the "did you mean" term the results are for (else null)
 *   alts:      other close words, for chips
 */
export function smartSearch(raw, products, categories) {
  const q = raw.trim().toLowerCase()
  const empty = { prods: [], cats: [], shown: null, corrected: null, alts: [] }
  if (!q) return empty
  const words = q.split(/\s+/)
  const toks = words.map(tokenize)
  // Latin brand names ("Nutigo") still match as typed.
  toks.forEach((t, i) => { t.raw = words[i] })
  const inName = (name, t) => indexOfTokens(name, t) >= 0 || (!!t.raw && name.includes(t.raw))

  const run = (ts) => ({
    prods: products.filter((p) => ts.every((t) => inName(p.name.toLowerCase(), t))),
    cats: categories.filter((c) => ts.every((t) => catHit(c.name, t))).slice(0, 2),
  })
  const spell = (ts, r) => ts.map((t) => {
    const p = r.prods[0] && r.prods[0].name.toLowerCase()
    if (p) {
      const i = indexOfTokens(p, t)
      return i >= 0 ? resolve(t, p, i) : t.raw
    }
    const w = r.cats[0] && catHit(r.cats[0].name, t)
    return w ? resolve(t, w, 0) : t.map((x) => x[0]).join('')
  }).join(' ')

  const direct = run(toks)
  if (direct.prods.length || direct.cats.length) {
    const shown = hasLatin(q) && q.length > 1 ? spell(toks, direct) : null
    return { ...empty, ...direct, shown: shown === q ? null : shown }
  }

  // Nothing matched: look for the closest known word for every query word.
  const vocab = [...new Set([...products, ...categories].flatMap((x) => geoWords(x.name)).filter((w) => w.length >= 3))]
  let changed = false
  let alts = []
  const fixed = []
  for (const t of toks) {
    if (vocab.some((w) => indexOfTokens(w, t) >= 0)) { fixed.push(t); continue }
    const lim = maxTypos(t.length)
    const near = vocab
      .map((w) => [distance(t, w), Math.abs(w.length - t.length), w])
      .filter(([d]) => d > 0 && d <= lim)
      .sort((a, b) => a[0] - b[0] || a[1] - b[1])
    if (!near.length) return { ...empty, shown: hasLatin(q) ? toks.map((x) => x.map((y) => y[0]).join('')).join(' ') : null }
    fixed.push(literal(near[0][2]))
    if (toks.length === 1) alts = near.slice(1, 3).map((x) => x[2])
    changed = true
  }
  const r = run(fixed)
  if (!changed || !(r.prods.length || r.cats.length)) {
    return { ...empty, shown: hasLatin(q) ? toks.map((x) => x.map((y) => y[0]).join('')).join(' ') : null }
  }
  return { ...r, shown: null, corrected: spell(fixed, r), alts }
}
