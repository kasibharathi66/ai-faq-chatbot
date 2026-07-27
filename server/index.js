import "dotenv/config"
import express from "express"
import cors from "cors"

import { readCollection, appendToCollection } from "./src/store.js"
import { findBestMatch } from "./src/matcher.js"
import { askOpenAI, isOpenAIEnabled } from "./src/openai.js"

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

// Small request logger.
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`)
  next()
})

/**
 * POST /api/chat
 * Body: { message: string }
 * Returns an answer via keyword match, optional OpenAI fallback, or a
 * friendly "no answer" message (in which case the question is logged).
 */
app.post("/api/chat", async (req, res) => {
  try {
    const message = (req.body?.message || "").trim()
    if (!message) {
      return res.status(400).json({ error: "A non-empty 'message' is required." })
    }

    const faqs = await readCollection("faqs")

    // 1) Keyword matching against the FAQ knowledge base.
    const match = findBestMatch(message, faqs)
    if (match) {
      return res.json({
        answer: match.answer,
        source: "faq",
        matchedQuestion: match.question,
        confidence: Number(match.confidence.toFixed(2)),
        faqId: match.id,
      })
    }

    // 2) Optional OpenAI fallback (only if an API key is configured).
    if (isOpenAIEnabled()) {
      const aiAnswer = await askOpenAI(message, faqs)
      if (aiAnswer) {
        return res.json({ answer: aiAnswer, source: "openai", confidence: null })
      }
    }

    // 3) No answer found — log the question for the admin to review.
    await appendToCollection("unanswered", {
      id: Date.now(),
      question: message,
      createdAt: new Date().toISOString(),
    })

    return res.json({
      answer:
        "I'm not sure about that one yet, but I've noted your question so our team can add an answer. In the meantime, feel free to contact support@example.com for help.",
      source: "none",
      confidence: 0,
    })
  } catch (err) {
    console.error("[/api/chat] error:", err)
    res.status(500).json({ error: "Something went wrong processing your message." })
  }
})

/**
 * GET /api/faqs
 * Returns the full FAQ knowledge base.
 */
app.get("/api/faqs", async (_req, res) => {
  try {
    const faqs = await readCollection("faqs")
    res.json(faqs)
  } catch (err) {
    console.error("[/api/faqs] error:", err)
    res.status(500).json({ error: "Could not load FAQs." })
  }
})

/**
 * POST /api/feedback
 * Body: { question, answer, rating: 'up' | 'down', faqId? }
 * Stores thumbs up / down feedback for a chatbot answer.
 */
app.post("/api/feedback", async (req, res) => {
  try {
    const { question, answer, rating, faqId } = req.body || {}
    if (rating !== "up" && rating !== "down") {
      return res.status(400).json({ error: "'rating' must be 'up' or 'down'." })
    }

    const record = {
      id: Date.now(),
      question: question || "",
      answer: answer || "",
      rating,
      faqId: faqId ?? null,
      createdAt: new Date().toISOString(),
    }
    await appendToCollection("feedback", record)
    res.status(201).json({ ok: true, feedback: record })
  } catch (err) {
    console.error("[/api/feedback] error:", err)
    res.status(500).json({ error: "Could not save feedback." })
  }
})

/**
 * GET /api/stats
 * Aggregate counts for the admin dashboard.
 */
app.get("/api/stats", async (_req, res) => {
  try {
    const [faqs, feedback, unanswered] = await Promise.all([
      readCollection("faqs"),
      readCollection("feedback"),
      readCollection("unanswered"),
    ])

    const thumbsUp = feedback.filter((f) => f.rating === "up").length
    const thumbsDown = feedback.filter((f) => f.rating === "down").length

    res.json({
      faqCount: faqs.length,
      feedbackCount: feedback.length,
      unansweredCount: unanswered.length,
      thumbsUp,
      thumbsDown,
      openAIEnabled: isOpenAIEnabled(),
      recentUnanswered: unanswered.slice(-5).reverse(),
      recentFeedback: feedback.slice(-5).reverse(),
    })
  } catch (err) {
    console.error("[/api/stats] error:", err)
    res.status(500).json({ error: "Could not load stats." })
  }
})

// Health check.
app.get("/api/health", (_req, res) => res.json({ status: "ok" }))

app.listen(PORT, () => {
  console.log(`\n  AI FAQ Chatbot API running on http://localhost:${PORT}`)
  console.log(`  OpenAI fallback: ${isOpenAIEnabled() ? "enabled" : "disabled (keyword matching only)"}\n`)
})
