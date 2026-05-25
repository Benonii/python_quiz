import { useEffect, useMemo, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { QuestionCard } from "@/components/QuestionCard"
import { ResultsView } from "@/components/ResultsView"
import { questions as allQuestions } from "@/data/questions"
import { shuffleQuestions } from "@/lib/shuffle"
import {
  type Attempt,
  clearHistory,
  formatDuration,
  formatRelative,
  loadHistory,
  saveAttempt,
} from "@/lib/storage"
import { cn } from "@/lib/utils"

type Phase = "start" | "quiz" | "results"

function App() {
  const [phase, setPhase] = useState<Phase>("start")
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [quizQuestions, setQuizQuestions] = useState(() =>
    shuffleQuestions(allQuestions)
  )
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    Array(allQuestions.length).fill(null)
  )
  const [history, setHistory] = useState<Attempt[]>(() => loadHistory())
  const [durationMs, setDurationMs] = useState(0)
  const startedAtRef = useRef<number | null>(null)

  const total = quizQuestions.length
  const current = quizQuestions[index]
  const answeredCount = useMemo(
    () => answers.filter((a) => a !== null).length,
    [answers]
  )
  const progressPct = ((index + (phase === "results" ? 1 : 0)) / total) * 100

  function start() {
    const fresh = shuffleQuestions(allQuestions)
    setQuizQuestions(fresh)
    setPhase("quiz")
    setIndex(0)
    setDirection(1)
    setAnswers(Array(fresh.length).fill(null))
    setDurationMs(0)
    startedAtRef.current = Date.now()
  }

  function handleAnswer(selectedIndex: number) {
    setAnswers((prev) => {
      const next = [...prev]
      next[index] = selectedIndex
      return next
    })
    setDirection(1)
    if (index + 1 < total) {
      setIndex((i) => i + 1)
    } else {
      finish(selectedIndex)
    }
  }

  function finish(lastAnswer: number) {
    const finalAnswers = [...answers]
    finalAnswers[index] = lastAnswer
    const correct = finalAnswers.reduce<number>(
      (acc, a, i) => acc + (a === quizQuestions[i].correctIndex ? 1 : 0),
      0
    )
    const startedAt = startedAtRef.current ?? Date.now()
    const duration = Date.now() - startedAt
    setDurationMs(duration)

    const attempt: Attempt = {
      id: `${startedAt}-${Math.random().toString(36).slice(2, 8)}`,
      completedAt: Date.now(),
      durationMs: duration,
      correct,
      total,
    }
    setHistory(saveAttempt(attempt))
    setPhase("results")
  }

  function restart() {
    setPhase("start")
  }

  function handleClearHistory() {
    clearHistory()
    setHistory([])
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/60">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3 text-sm">
            <span className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-secondary text-[11px] font-medium text-muted-foreground">
              Py
            </span>
            <div className="leading-tight">
              <p className="text-foreground">Python · Phase 1</p>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Fundamentals check
              </p>
            </div>
          </div>
          {phase === "quiz" && (
            <span className="text-xs text-muted-foreground">
              <span className="text-foreground">{answeredCount}</span> / {total}{" "}
              answered
            </span>
          )}
        </div>
        {phase === "quiz" && (
          <Progress
            value={progressPct}
            className="h-[2px] rounded-none bg-transparent"
            indicatorClassName="bg-primary"
          />
        )}
      </header>

      <main className="mx-auto w-full max-w-2xl px-6 py-10 sm:py-16">
        {phase === "start" && (
          <StartView
            onStart={start}
            total={total}
            history={history}
            onClearHistory={handleClearHistory}
          />
        )}

        {phase === "quiz" && (
          <div className="relative">
            <AnimatePresence mode="wait" custom={direction} initial={false}>
              <motion.div
                key={current.id}
                custom={direction}
                initial={{ x: 60 * direction, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -60 * direction, opacity: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 260,
                  damping: 28,
                  mass: 0.9,
                }}
              >
                <QuestionCard
                  question={current}
                  index={index}
                  total={total}
                  onAnswer={handleAnswer}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        )}

        {phase === "results" && (
          <ResultsView
            questions={quizQuestions}
            answers={answers}
            durationMs={durationMs}
            history={history}
            onRestart={restart}
          />
        )}
      </main>
    </div>
  )
}

function StartView({
  onStart,
  total,
  history,
  onClearHistory,
}: {
  onStart: () => void
  total: number
  history: Attempt[]
  onClearHistory: () => void
}) {
  const best = useMemo(() => {
    if (history.length === 0) return null
    return history.reduce((a, b) =>
      b.correct / b.total > a.correct / a.total ? b : a
    )
  }, [history])

  return (
    <div className="mx-auto max-w-xl space-y-10 text-center">
      <Badge variant="outline" className="mx-auto">
        Phase 1 · 22 concepts
      </Badge>

      <div className="space-y-5">
        <h1 className="text-balance text-4xl font-medium leading-tight tracking-tight text-foreground sm:text-5xl">
          Let's see what you already know.
        </h1>
        <p className="text-balance text-sm leading-relaxed text-muted-foreground sm:text-base">
          {total} multiple-choice questions covering variables, loops,
          functions, data structures, modules, and error handling. Pick the
          best answer — you'll see what you got right and wrong at the end.
        </p>
      </div>

      <div className="flex flex-col items-center gap-3">
        <Button onClick={onStart} size="lg">
          {history.length > 0 ? "Try again" : "Start the quiz"}
        </Button>
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          ≈ 10 minutes
        </p>
      </div>

      {history.length > 0 && (
        <PreviousAttempts
          history={history}
          best={best}
          onClearHistory={onClearHistory}
        />
      )}

      <div className="grid grid-cols-2 gap-x-6 gap-y-2 pt-6 text-left text-xs text-muted-foreground sm:grid-cols-4">
        {[
          "Variables",
          "Types",
          "If / elif",
          "For loops",
          "While loops",
          "Conversion",
          "Functions",
          "Parameters",
          "Scope",
          "Defaults",
          "Docstrings",
          "Lists",
          "Dicts",
          "Tuples",
          "Comprehensions",
          "Nesting",
          "Methods",
          "Imports",
          "Modules",
          "Files",
          "try / except",
          "JSON",
        ].map((c) => (
          <span key={c} className="truncate">
            · {c}
          </span>
        ))}
      </div>
    </div>
  )
}

function PreviousAttempts({
  history,
  best,
  onClearHistory,
}: {
  history: Attempt[]
  best: Attempt | null
  onClearHistory: () => void
}) {
  // Re-render every minute so relative times stay fresh.
  const [, force] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => force((n) => n + 1), 60_000)
    return () => window.clearInterval(id)
  }, [])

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

export default App
