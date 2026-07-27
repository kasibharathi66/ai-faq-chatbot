import { useEffect, useRef, useState } from "react"
import ChatBubble from "./ChatBubble.jsx"
import ChatInput from "./ChatInput.jsx"
import TypingIndicator from "./TypingIndicator.jsx"
import { sendMessage } from "../lib/api.js"

const SUGGESTIONS = [
  "What are your business hours?",
  "How long does shipping take?",
  "How do I reset my password?",
  "What is your return policy?",
]

function makeId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

const GREETING = {
  id: "greeting",
  role: "assistant",
  content: "Hi there! I'm your FAQ assistant. Ask me anything and I'll do my best to help.",
  timestamp: Date.now(),
}

export default function ChatWindow() {
  const [messages, setMessages] = useState([GREETING])
  const [isTyping, setIsTyping] = useState(false)
  const scrollRef = useRef(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
  }, [messages, isTyping])

  async function handleSend(text) {
    const userMessage = { id: makeId(), role: "user", content: text, timestamp: Date.now() }
    setMessages((prev) => [...prev, userMessage])
    setIsTyping(true)

    try {
      const data = await sendMessage(text)
      // Small artificial delay so the typing animation is perceptible.
      await new Promise((r) => setTimeout(r, 500))
      setMessages((prev) => [
        ...prev,
        {
          id: makeId(),
          role: "assistant",
          content: data.answer,
          source: data.source,
          faqId: data.faqId ?? null,
          question: text,
          timestamp: Date.now(),
        },
      ])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: makeId(),
          role: "assistant",
          content: `Sorry, I couldn't reach the server. (${err.message})`,
          source: "none",
          question: text,
          timestamp: Date.now(),
        },
      ])
    } finally {
      setIsTyping(false)
    }
  }

  const showSuggestions = messages.length === 1

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div ref={scrollRef} className="scroll-area flex-1 overflow-y-auto px-4 py-6">
        <div className="mx-auto flex max-w-3xl flex-col gap-5">
          {messages.map((m) => (
            <ChatBubble key={m.id} message={m} />
          ))}
          {isTyping && <TypingIndicator />}

          {showSuggestions && (
            <div className="mt-2 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleSend(s)}
                  className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-foreground transition-colors hover:bg-muted"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <ChatInput onSend={handleSend} disabled={isTyping} />
    </div>
  )
}
