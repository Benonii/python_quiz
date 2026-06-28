import { useEffect, useMemo, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { QuestionCard } from "@/components/QuestionCard"
import { ResultsView } from "@/components/ResultsView"
import { QuizHeader } from "@/components/QuizHeader"
import { ModeTabs, type QuizMode } from "@/components/ModeTabs"
import { PreviousAttempts } from "@/components/PreviousAttempts"
import { questions as allQuestions } from "@/data/questions"
import { shuffleQuestions } from "@/lib/shuffle"
import {
  type Attempt,
  BASIC_KEY,
  clearHistory,
  loadHistory,
  saveAttempt,
} from "@/lib/storage"

type Phase = "start" | "quiz" | "results"

interface BasicQuizProps {
  mode: QuizMode
  onModeChange: (mode: QuizMode) => void
}

export function BasicQuiz({ mode, onModeChange }: BasicQuizProps) {
  const [phase, setPhase] = useState<Phase>("start")
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [quizQuestions, setQuizQuestions] = useState(() =>
    shuffleQuestions(allQuestions)
  )
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    Array(allQuestions.length).fill(null)
  )
  const answersRef = useRef(answers)
  const [selected, setSelected] = useState<number | null>(null)
  const [history, setHistory] = useState<Attempt[]>(() => loadHistory(BASIC_KEY))
  const [durationMs, setDurationMs] = useState(0)
  const startedAtRef = useRef<number | null>(null)
  const timeoutRef = useRef<number | null>(null)

  const total = quizQuestions.length
  const current = quizQuestions[index]
  const answeredCount = useMemo(
    () => answers.filter((a) => a !== null).length,
    [answers]
  )
  const progressPct = ((index + (phase === "results" ? 1 : 0)) / total) * 100

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current)
    }
  }, [])

  function start() {
    const fresh = shuffleQuestions(allQuestions)
    setQuizQuestions(fresh)
    setPhase("quiz")
    setIndex(0)
    setDirection(1)
    const blank = Array(fresh.length).fill(null)
    setAnswers(blank)
    answersRef.current = blank
    setSelected(null)
    setDurationMs(0)
    startedAtRef.current = Date.now()
  }

  function handleSelect(i: number) {
    if (selected !== null) return
    setSelected(i)
    const next = [...answersRef.current]
    next[index] = i
    answersRef.current = next
    setAnswers(next)
    timeoutRef.current = window.setTimeout(() => {
      if (index + 1 < total) {
        setDirection(1)
        setIndex((n) => n + 1)
        setSelected(null)
      } else {
        finish()
      }
    }, 650)
  }

  function finish() {
    const finalAnswers = answersRef.current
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
    setHistory(saveAttempt(attempt, BASIC_KEY))
    setPhase("results")
  }

  function restart() {
    setPhase("start")
  }

  function handleClearHistory() {
    clearHistory(BASIC_KEY)
    setHistory([])
  }

  return (
    <div className="min-h-screen bg-background">
      <QuizHeader
        subtitle="Fundamentals check"
        progress={phase === "quiz" ? progressPct : null}
        right={
          phase === "quiz" ? (
            <span className="text-xs text-muted-foreground">
              <span className="text-foreground">{answeredCount}</span> / {total}{" "}
              answered
            </span>
          ) : undefined
        }
      />

      <main className="mx-auto w-full max-w-4xl px-6 py-10 sm:py-16">
        {phase === "start" && (
          <StartView
            mode={mode}
            onModeChange={onModeChange}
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
                transition={{ type: "spring", stiffness: 260, damping: 28, mass: 0.9 }}
              >
                <QuestionCard
                  question={current}
                  index={index}
                  total={total}
                  selected={selected}
                  reveal={selected !== null}
                  locked={selected !== null}
                  onSelect={handleSelect}
                  statusText={selected !== null ? "moving on…" : "select an answer"}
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
  mode,
  onModeChange,
  onStart,
  total,
  history,
  onClearHistory,
}: {
  mode: QuizMode
  onModeChange: (mode: QuizMode) => void
  onStart: () => void
  total: number
  history: Attempt[]
  onClearHistory: () => void
}) {
  return (
    <div className="mx-auto max-w-xl space-y-10 text-center">
      <ModeTabs mode={mode} onChange={onModeChange} />

      <div>
        <Badge variant="outline">Phase 1 · 22 concepts</Badge>
      </div>

      <div className="space-y-5">
        <h1 className="text-balance text-4xl font-medium leading-tight tracking-tight text-foreground sm:text-5xl">
          Let's see what you already know.
        </h1>
        <p className="text-balance text-sm leading-relaxed text-muted-foreground sm:text-base">
          {total} multiple-choice questions covering variables, loops, functions,
          data structures, modules, and error handling. Pick the best answer —
          you'll see what you got right and wrong at the end.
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

      <PreviousAttempts history={history} onClearHistory={onClearHistory} />

      <div className="grid grid-cols-2 gap-x-6 gap-y-2 pt-6 text-left text-xs text-muted-foreground sm:grid-cols-4">
        {[
          "Variables", "Types", "If / elif", "For loops", "While loops",
          "Conversion", "Functions", "Parameters", "Scope", "Defaults",
          "Docstrings", "Lists", "Dicts", "Tuples", "Comprehensions",
          "Nesting", "Methods", "Imports", "Modules", "Files",
          "try / except", "JSON",
        ].map((c) => (
          <span key={c} className="truncate">
            · {c}
          </span>
        ))}
      </div>
    </div>
  )
}
