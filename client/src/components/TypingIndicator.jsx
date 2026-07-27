import { Bot } from "lucide-react"

export default function TypingIndicator() {
  return (
    <div className="flex items-start gap-3 animate-fade-in-up">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <Bot size={18} />
      </div>
      <div className="rounded-2xl rounded-tl-sm bg-card border border-border px-4 py-3">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-muted-foreground animate-blink-1" />
          <span className="h-2 w-2 rounded-full bg-muted-foreground animate-blink-2" />
          <span className="h-2 w-2 rounded-full bg-muted-foreground animate-blink-3" />
        </div>
      </div>
    </div>
  )
}
