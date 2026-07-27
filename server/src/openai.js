/**
 * Optional OpenAI fallback.
 *
 * If OPENAI_API_KEY is set in the environment, we ask the model to answer
 * the user's question using the known FAQs as grounding context. If no key
 * is configured (or the call fails), this returns null and the caller falls
 * back to the "no answer found" flow.
 *
 * Uses the built-in fetch (Node 18+) so no extra dependency is required.
 */

const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini"

export function isOpenAIEnabled() {
  return Boolean(process.env.OPENAI_API_KEY)
}

export async function askOpenAI(message, faqs) {
  if (!isOpenAIEnabled()) return null

  const context = faqs
    .map((f) => `Q: ${f.question}\nA: ${f.answer}`)
    .join("\n\n")

  const systemPrompt = [
    "You are a friendly, concise customer support assistant.",
    "Answer the user's question. Prefer the information in the FAQ context below.",
    "If the FAQ context does not cover the question, answer helpfully from general knowledge,",
    "but never invent company-specific policies, prices, or contact details.",
    "Keep answers to 1-3 short sentences.",
    "",
    "FAQ CONTEXT:",
    context,
  ].join("\n")

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.3,
        max_tokens: 200,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message },
        ],
      }),
    })

    if (!res.ok) {
      const detail = await res.text()
      console.error(`[openai] request failed (${res.status}): ${detail}`)
      return null
    }

    const data = await res.json()
    const answer = data?.choices?.[0]?.message?.content?.trim()
    return answer || null
  } catch (err) {
    console.error("[openai] error:", err.message)
    return null
  }
}
