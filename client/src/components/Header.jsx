import { Bot, Moon, Sun, MessageSquare, LayoutDashboard } from "lucide-react"

export default function Header({ theme, onToggleTheme, view, onChangeView }) {
  return (
    <header className="flex items-center justify-between border-b border-border bg-card px-4 py-3">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Bot size={20} />
        </div>
        <div>
          <h1 className="text-sm font-semibold leading-tight text-foreground">AI FAQ Chatbot</h1>
          <p className="text-xs text-muted-foreground">Ask me anything about our service</p>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <nav className="mr-1 flex items-center gap-1 rounded-lg bg-muted p-1">
          <button
            type="button"
            onClick={() => onChangeView("chat")}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
              view === "chat" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <MessageSquare size={14} /> Chat
          </button>
          <button
            type="button"
            onClick={() => onChangeView("admin")}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
              view === "admin" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <LayoutDashboard size={14} /> Admin
          </button>
        </nav>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle dark mode"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-foreground transition-colors hover:bg-muted"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  )
}
