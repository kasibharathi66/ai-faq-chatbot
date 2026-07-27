import { useState } from "react"
import { Bot, User, ThumbsUp, ThumbsDown, Check } from "lucide-react"
import { sendFeedback } from "../lib/api.js"

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}

const SOURCE_LABEL = {
  faq: "From FAQ",
  openai: "AI generated",
  none: "Needs review",
}

export default function ChatBubble({ message }) {
  const isUser = message.role === "user"
  const [rating, setRating] = useState(null)
  const [saving, setSaving] = useState(false)

  async function handleFeedback(value) {
    if (rating || saving) return
    setSaving(true)
    try {
      await sendFeedback({
        question: message.question || "",
        answer: message.content,
        rating: value,
        faqId: message.faqId ?? null,
      })
      setRating(value)
    } catch (err) {
      console.error("[v0] feedback failed:", err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={`flex items-start gap-3 animate-fade-in-up ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          isUser ? "bg-muted text-foreground" : "bg-primary text-primary-foreground"
        }`}
      >
        {isUser ? <User size={18} /> : <Bot size={18} />}
      </div>

      <div className={`flex max-w-[80%] flex-col gap-1 ${isUser ? "items-end" : "items-start"}`}>
        <div
          className={`whitespace-pre-wrap rounded-2xl border px-4 py-2.5 text-sm leading-relaxed ${
            isUser
              ? "rounded-tr-sm border-transparent bg-primary text-primary-foreground"
              : "rounded-tl-sm border-border bg-card text-card-foreground"
          }`}
        >
          {message.content}
        </div>

        <div className="flex items-center gap-2 px-1 text-xs text-muted-foreground">
          <span>{formatTime(message.timestamp)}</span>

          {!isUser && message.source && (
            <span className="rounded-full bg-muted px-2 py-0.5">{SOURCE_LABEL[message.source]}</span>
          )}

          {!isUser && message.source !== undefined && (
            <span className="flex items-center gap-1">
              {rating ? (
                <span className="flex items-center gap-1 text-primary">
                  <Check size={13} /> Thanks
                </span>
              ) : (
                <>
                  <button
                    type="button"
                    aria-label="Helpful"
                    onClick={() => handleFeedback("up")}
                    className="rounded p-1 transition-colors hover:bg-muted hover:text-primary disabled:opacity-50"
                    disabled={saving}
                  >
                    <ThumbsUp size={14} />
                  </button>
                  <button
                    type="button"
                    aria-label="Not helpful"
                    onClick={() => handleFeedback("down")}
                    className="rounded p-1 transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                    disabled={saving}
                  >
                    <ThumbsDown size={14} />
                  </button>
                </>
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
