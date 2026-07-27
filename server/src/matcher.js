/**
 * Keyword-based FAQ matcher.
 *
 * Scores each FAQ against the user's message using a mix of:
 *  - keyword hits matched on whole-word boundaries (weighted highest)
 *  - overlap between message tokens and the FAQ question tokens
 *
 * A match is only returned when it clears BOTH a raw-score floor and a
 * confidence floor, so vague questions that only brush a single generic
 * keyword (e.g. "offer") fall through to the unanswered flow instead of
 * returning an unrelated answer.
 */

const STOP_WORDS = new Set([
  "a", "an", "the", "is", "are", "am", "do", "does", "did", "i", "you", "we",
  "my", "your", "me", "to", "of", "for", "on", "in", "at", "and", "or", "how",
  "what", "when", "where", "can", "could", "would", "should", "please", "with",
  "about", "it", "this", "that", "there", "have", "has", "offer", "get", "any",
])

function tokenize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w))
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

// Whole-word (or whole-phrase) match so "order" does not match inside
// "orders" incorrectly, and "offer" only counts as a standalone word.
function containsWord(haystack, needle) {
  const pattern = new RegExp(`\\b${escapeRegExp(needle)}\\b`, "i")
  return pattern.test(haystack)
}

export function findBestMatch(message, faqs) {
  const tokens = tokenize(message)
  if (tokens.length === 0) return null

  const tokenSet = new Set(tokens)
  const normalizedMessage = String(message || "").toLowerCase()

  let best = null

  for (const faq of faqs) {
    let score = 0
    let keywordHits = 0

    // Keyword hits — strongest signal. Multi-word phrases score higher.
    for (const kw of faq.keywords || []) {
      const k = kw.toLowerCase()
      if (containsWord(normalizedMessage, k)) {
        score += k.includes(" ") ? 3 : 2
        keywordHits += 1
      }
    }

    // Overlap with the FAQ question wording (meaningful words only).
    const questionTokens = new Set(tokenize(faq.question))
    let questionOverlap = 0
    for (const t of tokenSet) {
      if (questionTokens.has(t)) {
        score += 1
        questionOverlap += 1
      }
    }

    if (!best || score > best.score) {
      best = { faq, score, keywordHits, questionOverlap }
    }
  }

  if (!best) return null

  // Require real evidence: at least two signals overall, and never accept a
  // match that rests on a single generic keyword with no question overlap.
  const totalSignals = best.keywordHits + best.questionOverlap
  const singleWeakSignal = best.keywordHits <= 1 && best.questionOverlap === 0
  if (best.score < 3 || totalSignals < 2 || singleWeakSignal) return null

  // Normalize a rough confidence value between 0 and 1.
  const confidence = Math.min(1, best.score / (tokens.length + 2))
  if (confidence < 0.4) return null

  return { ...best.faq, score: best.score, confidence }
}
