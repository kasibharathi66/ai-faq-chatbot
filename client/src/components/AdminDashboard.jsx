import { useEffect, useState } from "react"
import {
  BookOpen,
  MessageSquareText,
  HelpCircle,
  ThumbsUp,
  ThumbsDown,
  RefreshCw,
  Sparkles,
} from "lucide-react"
import { getStats } from "../lib/api.js"

function StatCard({ icon: Icon, label, value, tone = "default" }) {
  const toneClass =
    tone === "up"
      ? "text-primary"
      : tone === "down"
        ? "text-foreground"
        : "text-foreground"
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <Icon size={16} className="text-muted-foreground" />
      </div>
      <p className={`mt-2 text-2xl font-semibold ${toneClass}`}>{value}</p>
    </div>
  )
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      setStats(await getStats())
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div className="scroll-area flex-1 overflow-y-auto px-4 py-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Admin Dashboard</h2>
            <p className="text-sm text-muted-foreground">Overview of FAQs, feedback, and open questions.</p>
          </div>
          <button
            type="button"
            onClick={load}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-border bg-card p-4 text-sm text-foreground">
            Could not load stats: {error}
          </div>
        )}

        {stats && (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <StatCard icon={BookOpen} label="FAQs" value={stats.faqCount} />
              <StatCard icon={MessageSquareText} label="Feedback" value={stats.feedbackCount} />
              <StatCard icon={HelpCircle} label="Unanswered" value={stats.unansweredCount} />
              <StatCard icon={ThumbsUp} label="Thumbs Up" value={stats.thumbsUp} tone="up" />
              <StatCard icon={ThumbsDown} label="Thumbs Down" value={stats.thumbsDown} tone="down" />
              <StatCard
                icon={Sparkles}
                label="OpenAI Fallback"
                value={stats.openAIEnabled ? "On" : "Off"}
              />
            </div>

            <section className="mt-6">
              <h3 className="mb-2 text-sm font-semibold text-foreground">Recent unanswered questions</h3>
              <div className="rounded-xl border border-border bg-card">
                {stats.recentUnanswered.length === 0 ? (
                  <p className="p-4 text-sm text-muted-foreground">No unanswered questions yet.</p>
                ) : (
                  <ul className="divide-y divide-border">
                    {stats.recentUnanswered.map((q) => (
                      <li key={q.id} className="flex items-center justify-between gap-3 p-3">
                        <span className="text-sm text-foreground">{q.question}</span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {new Date(q.createdAt).toLocaleDateString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            <section className="mt-6">
              <h3 className="mb-2 text-sm font-semibold text-foreground">Recent feedback</h3>
              <div className="rounded-xl border border-border bg-card">
                {stats.recentFeedback.length === 0 ? (
                  <p className="p-4 text-sm text-muted-foreground">No feedback yet.</p>
                ) : (
                  <ul className="divide-y divide-border">
                    {stats.recentFeedback.map((f) => (
                      <li key={f.id} className="flex items-start justify-between gap-3 p-3">
                        <span className="text-sm text-foreground">{f.question || f.answer}</span>
                        <span
                          className={`flex shrink-0 items-center gap-1 text-xs ${
                            f.rating === "up" ? "text-primary" : "text-muted-foreground"
                          }`}
                        >
                          {f.rating === "up" ? <ThumbsUp size={13} /> : <ThumbsDown size={13} />}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  )
}
