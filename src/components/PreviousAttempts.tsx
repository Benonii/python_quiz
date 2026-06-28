import { useEffect, useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { type Attempt, formatDuration, formatRelative } from "@/lib/storage"

interface PreviousAttemptsProps {
  history: Attempt[]
  onClearHistory: () => void
}

export function PreviousAttempts({ history, onClearHistory }: PreviousAttemptsProps) {
  // Re-render every minute so relative times stay fresh.
  const [, force] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => force((n) => n + 1), 60_000)
    return () => window.clearInterval(id)
  }, [])

  const best = useMemo(() => {
    if (history.length === 0) return null
    return history.reduce((a, b) =>
      b.correct / b.total > a.correct / a.total ? b : a
    )
  }, [history])

  if (history.length === 0) return null

  const latest = history[0]
  const latestPct = Math.round((latest.correct / latest.total) * 100)
  const bestPct = best ? Math.round((best.correct / best.total) * 100) : 0

  return (
    <div className="space-y-3 border-t border-border/60 pt-8 text-left">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            Previous attempts
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Last:{" "}
            <span className="text-foreground tabular-nums">{latestPct}%</span> ·{" "}
            Best:{" "}
            <span className="text-foreground tabular-nums">{bestPct}%</span>
          </p>
        </div>
        <button
          type="button"
          onClick={onClearHistory}
          className="text-[11px] uppercase tracking-wider text-muted-foreground hover:text-foreground"
        >
          Clear
        </button>
      </div>

      <ul className="divide-y divide-border/60 rounded-md border border-border/60">
        {history.slice(0, 5).map((a) => {
          const pct = Math.round((a.correct / a.total) * 100)
          const isBest = best?.id === a.id
          return (
            <li
              key={a.id}
              className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "tabular-nums",
                    pct >= 70 && "text-[color:var(--color-success)]",
                    pct < 50 && "text-destructive",
                    pct >= 50 && pct < 70 && "text-foreground"
                  )}
                >
                  {pct}%
                </span>
                <span className="text-muted-foreground">
                  {a.correct} / {a.total}
                </span>
                {isBest && history.length > 1 && (
                  <Badge variant="primary">Best</Badge>
                )}
              </div>
              <div className="flex items-center gap-4 text-[11px] uppercase tracking-wider text-muted-foreground tabular-nums">
                <span>{formatDuration(a.durationMs)}</span>
                <span>{formatRelative(a.completedAt)}</span>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
