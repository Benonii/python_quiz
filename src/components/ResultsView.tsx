import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Check, ChevronDown, X } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Question } from "@/data/questions"
import { type Attempt, formatDuration } from "@/lib/storage"

interface ResultsViewProps {
  questions: Question[]
  answers: (number | null)[]
  durationMs: number
  history: Attempt[]
  onRestart: () => void
}

const LETTERS = ["A", "B", "C", "D", "E"]

export function ResultsView({
  questions,
  answers,
  durationMs,
  history,
  onRestart,
}: ResultsViewProps) {
  const correctCount = questions.reduce(
    (acc, q, i) => acc + (answers[i] === q.correctIndex ? 1 : 0),
    0
  )
  const total = questions.length
  const pct = Math.round((correctCount / total) * 100)
  const wrong = questions
    .map((q, i) => ({ q, i, ans: answers[i] }))
    .filter(({ q, ans }) => ans !== q.correctIndex)

  const previous = history.slice(1)
  const previousBest = previous.length
    ? previous.reduce((a, b) =>
        b.correct / b.total > a.correct / a.total ? b : a
      )
    : null
  const previousBestPct = previousBest
    ? Math.round((previousBest.correct / previousBest.total) * 100)
    : null
  const delta = previousBestPct !== null ? pct - previousBestPct : null

  const verdict =
    pct >= 90
      ? "You really know this material."
      : pct >= 70
        ? "Solid grasp. Review the misses below."
        : pct >= 50
          ? "Decent start. Focus on the topics you missed."
          : "Time to revisit Phase 1 before moving on."

  return (
    <div className="mx-auto w-full max-w-2xl space-y-10">
      <div className="space-y-6 text-center">
        <Badge variant="outline" className="mx-auto">
          Phase 1 · Results
        </Badge>

        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Score
          </p>
          <p className="mt-3 text-7xl font-medium tracking-tight tabular-nums text-foreground">
            {pct}
            <span className="text-3xl text-muted-foreground">%</span>
          </p>
          <p className="mt-4 text-sm text-muted-foreground">
            You got <span className="text-foreground">{correctCount}</span> out
            of <span className="text-foreground">{total}</span> questions
            correct.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">{verdict}</p>
        </div>

        <div className="mx-auto flex max-w-md flex-wrap items-center justify-center gap-x-8 gap-y-3 border-y border-border/60 py-4 text-xs">
          <Stat label="Time" value={formatDuration(durationMs)} />
          <Stat
            label="Attempt"
            value={`#${history.length}`}
          />
          {delta !== null && (
            <Stat
              label="vs. best"
              value={`${delta > 0 ? "+" : ""}${delta}%`}
              tone={delta > 0 ? "good" : delta < 0 ? "bad" : "neutral"}
            />
          )}
        </div>

        <Button onClick={onRestart} className="mt-2">
          Take it again
        </Button>
      </div>

      <div className="space-y-3">
        <h3 className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          {wrong.length === 0
            ? "No mistakes — nice."
            : `Review (${wrong.length})`}
        </h3>

        {wrong.map(({ q, i, ans }) => (
          <ReviewAccordion key={q.id} q={q} index={i} ans={ans} />
        ))}
      </div>
    </div>
  )
}

function ReviewAccordion({
  q,
  index,
  ans,
}: {
  q: Question
  index: number
  ans: number | null
}) {
  const [open, setOpen] = useState(false)

  return (
    <Card className="border-border/70">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-start justify-between gap-3 p-5 text-left transition-colors hover:bg-secondary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-destructive/15 text-destructive">
            <X className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className="text-xs text-muted-foreground">Question {index + 1}</p>
            <p className="text-sm text-foreground/90">{q.prompt}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <Badge variant="outline">{q.concept}</Badge>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-muted-foreground transition-transform duration-200",
              open && "rotate-180"
            )}
          />
        </div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            <CardContent className="space-y-4 px-5 pb-5 pt-0">
              {q.code && (
                <pre className="overflow-x-auto rounded-md border border-border/70 bg-[oklch(0.1_0_0)] p-3 text-[12.5px] leading-relaxed text-foreground/85">
                  <code>{q.code}</code>
                </pre>
              )}

              <div className="grid gap-2">
                {q.options.map((opt, idx) => {
                  const isCorrect = idx === q.correctIndex
                  const isPicked = idx === ans
                  if (!isCorrect && !isPicked) return null
                  return (
                    <div
                      key={idx}
                      className={cn(
                        "flex items-start gap-3 rounded-md border px-3 py-2.5 text-sm",
                        isCorrect &&
                          "border-[color:var(--color-success)]/40 bg-[color:var(--color-success)]/8",
                        !isCorrect &&
                          isPicked &&
                          "border-destructive/40 bg-destructive/8"
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-medium",
                          isCorrect &&
                            "bg-[color:var(--color-success)] text-background",
                          !isCorrect &&
                            isPicked &&
                            "bg-destructive text-background"
                        )}
                      >
                        {isCorrect ? (
                          <Check className="h-3 w-3" />
                        ) : (
                          LETTERS[idx]
                        )}
                      </span>
                      <div className="flex-1">
                        <p className="text-foreground/90">{opt}</p>
                        <p className="mt-0.5 text-[11px] uppercase tracking-wider text-muted-foreground">
                          {isCorrect
                            ? "Correct answer"
                            : ans === null
                              ? "Skipped"
                              : "Your answer"}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>

              <p className="border-t border-border/60 pt-3 text-[13px] leading-relaxed text-muted-foreground">
                {q.explanation}
              </p>
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  )
}

function Stat({
  label,
  value,
  tone = "neutral",
}: {
  label: string
  value: string
  tone?: "good" | "bad" | "neutral"
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {label}
      </span>
      <span
        className={cn(
          "tabular-nums text-foreground",
          tone === "good" && "text-[color:var(--color-success)]",
          tone === "bad" && "text-destructive"
        )}
      >
        {value}
      </span>
    </div>
  )
}
