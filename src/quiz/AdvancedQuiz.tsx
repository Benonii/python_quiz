import { useMemo, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowLeft, ArrowRight, Check, ChevronDown, Flag, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { QuestionCard } from "@/components/QuestionCard"
import { ChallengeCard } from "@/components/ChallengeCard"
import { QuizHeader } from "@/components/QuizHeader"
import { ModeTabs, type QuizMode } from "@/components/ModeTabs"
import { PreviousAttempts } from "@/components/PreviousAttempts"
import { advancedQuestions } from "@/data/advancedQuestions"
import { challenges as allChallenges } from "@/data/challenges"
import type { Question } from "@/data/questions"
import type { Challenge } from "@/data/challenges"
import { type GradeResult, isSolved } from "@/lib/python"
import { shuffleQuestion } from "@/lib/shuffle"
import {
  type Attempt,
  ADVANCED_KEY,
  clearHistory,
  formatDuration,
  loadHistory,
  saveAttempt,
} from "@/lib/storage"
import { cn } from "@/lib/utils"

type Phase = "start" | "quiz" | "results"

type Item =
  | { kind: "mcq"; id: string; question: Question }
  | { kind: "code"; id: string; challenge: Challenge }

interface CodeState {
  code: string
  result: GradeResult | null
}

interface AdvancedQuizProps {
  mode: QuizMode
  onModeChange: (mode: QuizMode) => void
}

function buildItems(): Item[] {
  const mcqs: Item[] = advancedQuestions.map((q) => ({
    kind: "mcq",
    id: `q-${q.id}`,
    question: shuffleQuestion(q),
  }))
  const codes: Item[] = allChallenges.map((c) => ({
    kind: "code",
    id: `c-${c.id}`,
    challenge: c,
  }))
  return [...mcqs, ...codes]
}

function freshCodeState(): Record<string, CodeState> {
  const state: Record<string, CodeState> = {}
  for (const c of allChallenges) {
    state[c.id] = { code: c.starterCode, result: null }
  }
  return state
}

export function AdvancedQuiz({ mode, onModeChange }: AdvancedQuizProps) {
  const [phase, setPhase] = useState<Phase>("start")
  const [items, setItems] = useState<Item[]>(() => buildItems())
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({})
  const [codeState, setCodeState] = useState<Record<string, CodeState>>(() =>
    freshCodeState()
  )
  const [history, setHistory] = useState<Attempt[]>(() =>
    loadHistory(ADVANCED_KEY)
  )
  const [durationMs, setDurationMs] = useState(0)
  const startedAtRef = useRef<number | null>(null)

  const total = items.length
  const current = items[index]
  const progressPct = ((index + (phase === "results" ? 1 : 0)) / total) * 100

  const answeredCount = useMemo(() => {
    return items.reduce((acc, item) => {
      if (item.kind === "mcq") return acc + (item.id in mcqAnswers ? 1 : 0)
      return acc + (codeState[item.challenge.id]?.result ? 1 : 0)
    }, 0)
  }, [items, mcqAnswers, codeState])

  function start() {
    setItems(buildItems())
    setMcqAnswers({})
    setCodeState(freshCodeState())
    setIndex(0)
    setDirection(1)
    setDurationMs(0)
    startedAtRef.current = Date.now()
    setPhase("quiz")
  }

  function goTo(next: number) {
    setDirection(next > index ? 1 : -1)
    setIndex(next)
  }

  function selectMcq(itemId: string, choice: number) {
    setMcqAnswers((prev) =>
      itemId in prev ? prev : { ...prev, [itemId]: choice }
    )
  }

  function setCode(challengeId: string, code: string) {
    setCodeState((prev) => ({
      ...prev,
      [challengeId]: { ...prev[challengeId], code },
    }))
  }

  function setResult(challengeId: string, result: GradeResult) {
    setCodeState((prev) => ({
      ...prev,
      [challengeId]: { ...prev[challengeId], result },
    }))
  }

  const score = useMemo(() => {
    let correct = 0
    for (const item of items) {
      if (item.kind === "mcq") {
        if (mcqAnswers[item.id] === item.question.correctIndex) correct++
      } else if (isSolved(codeState[item.challenge.id]?.result)) {
        correct++
      }
    }
    return correct
  }, [items, mcqAnswers, codeState])

  function finish() {
    const startedAt = startedAtRef.current ?? Date.now()
    const duration = Date.now() - startedAt
    setDurationMs(duration)
    const attempt: Attempt = {
      id: `${startedAt}-${Math.random().toString(36).slice(2, 8)}`,
      completedAt: Date.now(),
      durationMs: duration,
      correct: score,
      total,
    }
    setHistory(saveAttempt(attempt, ADVANCED_KEY))
    setPhase("results")
  }

  return (
    <div className="min-h-screen bg-background">
      <QuizHeader
        subtitle="Advanced challenge"
        progress={phase === "quiz" ? progressPct : null}
        right={
          phase === "quiz" ? (
            <span className="text-xs text-muted-foreground">
              <span className="text-foreground">{answeredCount}</span> / {total}{" "}
              done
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
            mcqCount={advancedQuestions.length}
            codeCount={allChallenges.length}
            history={history}
            onClearHistory={() => {
              clearHistory(ADVANCED_KEY)
              setHistory([])
            }}
          />
        )}

        {phase === "quiz" && current && (
          <div className="relative">
            <AnimatePresence mode="wait" custom={direction} initial={false}>
              <motion.div
                key={current.id}
                custom={direction}
                initial={{ x: 50 * direction, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -50 * direction, opacity: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 28, mass: 0.9 }}
              >
                {current.kind === "mcq" ? (
                  <QuestionCard
                    question={current.question}
                    index={index}
                    total={total}
                    selected={
                      current.id in mcqAnswers ? mcqAnswers[current.id] : null
                    }
                    reveal={current.id in mcqAnswers}
                    locked={current.id in mcqAnswers}
                    onSelect={(choice) => selectMcq(current.id, choice)}
                    kindLabel="Item"
                  />
                ) : (
                  <ChallengeCard
                    challenge={current.challenge}
                    index={index}
                    total={total}
                    code={codeState[current.challenge.id].code}
                    onCodeChange={(code) => setCode(current.challenge.id, code)}
                    result={codeState[current.challenge.id].result}
                    onResult={(r) => setResult(current.challenge.id, r)}
                  />
                )}
              </motion.div>
            </AnimatePresence>

            <div className="mt-6 flex items-center justify-between gap-4">
              <Button
                variant="ghost"
                onClick={() => goTo(index - 1)}
                disabled={index === 0}
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>

              <div className="flex items-center gap-1.5">
                {items.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Go to item ${i + 1}`}
                    className={cn(
                      "h-1.5 rounded-full transition-all",
                      i === index
                        ? "w-5 bg-foreground"
                        : "w-1.5 bg-border hover:bg-foreground/40"
                    )}
                  />
                ))}
              </div>

              {index + 1 < total ? (
                <Button variant="outline" onClick={() => goTo(index + 1)}>
                  Next <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button onClick={finish}>
                  <Flag className="h-4 w-4" /> Finish
                </Button>
              )}
            </div>
          </div>
        )}

        {phase === "results" && (
          <AdvancedResults
            items={items}
            mcqAnswers={mcqAnswers}
            codeState={codeState}
            score={score}
            total={total}
            durationMs={durationMs}
            history={history}
            onRestart={() => setPhase("start")}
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
  mcqCount,
  codeCount,
  history,
  onClearHistory,
}: {
  mode: QuizMode
  onModeChange: (mode: QuizMode) => void
  onStart: () => void
  mcqCount: number
  codeCount: number
  history: Attempt[]
  onClearHistory: () => void
}) {
  return (
    <div className="mx-auto max-w-xl space-y-10 text-center">
      <ModeTabs mode={mode} onChange={onModeChange} />

      <div>
        <Badge variant="primary">Phase 1 · Advanced</Badge>
      </div>

      <div className="space-y-5">
        <h1 className="text-balance text-4xl font-medium leading-tight tracking-tight text-foreground sm:text-5xl">
          Time to put it all together.
        </h1>
        <p className="text-balance text-sm leading-relaxed text-muted-foreground sm:text-base">
          {mcqCount} trickier multiple-choice questions that mix several ideas at
          once, then {codeCount} hands-on coding challenges you solve in a real
          Python editor. Your code runs in the browser and is checked against
          test cases.
        </p>
      </div>

      <div className="flex flex-col items-center gap-3">
        <Button onClick={onStart} size="lg">
          {history.length > 0 ? "Try again" : "Start the challenge"}
        </Button>
        <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          ≈ 25 minutes · same Phase 1 concepts, deeper
        </p>
      </div>

      <PreviousAttempts history={history} onClearHistory={onClearHistory} />

      <div className="grid gap-3 pt-4 text-left sm:grid-cols-2">
        <FeatureCard
          title="Think harder"
          body="Each question combines loops, functions, dicts and more — no single-fact recall."
        />
        <FeatureCard
          title="Actually code"
          body="Write real Python, hit Run to see output, then Submit to test it instantly."
        />
      </div>
    </div>
  )
}

function FeatureCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-lg border border-border/60 bg-secondary/30 p-4">
      <p className="text-sm font-medium text-foreground">{title}</p>
      <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
        {body}
      </p>
    </div>
  )
}

const LETTERS = ["A", "B", "C", "D", "E"]

function AdvancedResults({
  items,
  mcqAnswers,
  codeState,
  score,
  total,
  durationMs,
  history,
  onRestart,
}: {
  items: Item[]
  mcqAnswers: Record<string, number>
  codeState: Record<string, CodeState>
  score: number
  total: number
  durationMs: number
  history: Attempt[]
  onRestart: () => void
}) {
  const pct = Math.round((score / total) * 100)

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
      ? "Outstanding — you've genuinely mastered Phase 1."
      : pct >= 70
        ? "Strong work. Review the few you missed below."
        : pct >= 50
          ? "Good effort. The breakdown shows where to focus."
          : "This one is tough — revisit the concepts and try again."

  return (
    <div className="mx-auto w-full max-w-2xl space-y-10">
      <div className="space-y-6 text-center">
        <Badge variant="primary" className="mx-auto">
          Phase 1 · Advanced · Results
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
            You got <span className="text-foreground">{score}</span> out of{" "}
            <span className="text-foreground">{total}</span> correct.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">{verdict}</p>
        </div>

        <div className="mx-auto flex max-w-md flex-wrap items-center justify-center gap-x-8 gap-y-3 border-y border-border/60 py-4 text-xs">
          <Stat label="Time" value={formatDuration(durationMs)} />
          <Stat label="Attempt" value={`#${history.length}`} />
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
          Full breakdown
        </h3>
        {items.map((item, i) => (
          <ReviewItem
            key={item.id}
            item={item}
            index={i}
            mcqAnswers={mcqAnswers}
            codeState={codeState}
          />
        ))}
      </div>
    </div>
  )
}

function ReviewItem({
  item,
  index,
  mcqAnswers,
  codeState,
}: {
  item: Item
  index: number
  mcqAnswers: Record<string, number>
  codeState: Record<string, CodeState>
}) {
  const correct =
    item.kind === "mcq"
      ? mcqAnswers[item.id] === item.question.correctIndex
      : isSolved(codeState[item.challenge.id]?.result)
  const [open, setOpen] = useState(!correct)

  const title = item.kind === "mcq" ? item.question.prompt : item.challenge.title
  const concept =
    item.kind === "mcq" ? item.question.concept : item.challenge.concept

  return (
    <Card className="border-border/70">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-start justify-between gap-3 p-5 text-left transition-colors hover:bg-secondary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
              correct
                ? "bg-[color:var(--color-success)]/15 text-[color:var(--color-success)]"
                : "bg-destructive/15 text-destructive"
            )}
          >
            {correct ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
          </span>
          <div>
            <p className="text-xs text-muted-foreground">
              {item.kind === "mcq" ? `Item ${index + 1}` : `Challenge · Item ${index + 1}`}
            </p>
            <p className="text-sm text-foreground/90">{title}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <Badge variant="outline">{concept}</Badge>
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
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
          >
            <CardContent className="space-y-4 px-5 pb-5 pt-0">
              {item.kind === "mcq" ? (
                <McqReview item={item} mcqAnswers={mcqAnswers} />
              ) : (
                <CodeReview item={item} codeState={codeState} />
              )}
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  )
}

function McqReview({
  item,
  mcqAnswers,
}: {
  item: Extract<Item, { kind: "mcq" }>
  mcqAnswers: Record<string, number>
}) {
  const q = item.question
  const ans = item.id in mcqAnswers ? mcqAnswers[item.id] : null
  return (
    <>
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
                  isCorrect && "bg-[color:var(--color-success)] text-background",
                  !isCorrect && isPicked && "bg-destructive text-background"
                )}
              >
                {isCorrect ? <Check className="h-3 w-3" /> : LETTERS[idx]}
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
    </>
  )
}

function CodeReview({
  item,
  codeState,
}: {
  item: Extract<Item, { kind: "code" }>
  codeState: Record<string, CodeState>
}) {
  const c = item.challenge
  const state = codeState[c.id]
  const result = state?.result ?? null
  const passedTests = result?.tests.filter((t) => t.passed).length ?? 0

  return (
    <>
      <p className="text-[13px] leading-relaxed text-muted-foreground">
        {c.brief}
      </p>
      {!result ? (
        <p className="rounded-md border border-border/50 bg-secondary/30 px-3.5 py-2.5 text-[13px] text-muted-foreground">
          Not submitted. The starter code was never tested.
        </p>
      ) : result.error ? (
        <pre className="overflow-auto rounded-md border border-destructive/40 bg-destructive/8 p-3 text-[12px] leading-relaxed text-destructive">
          <code>{result.error}</code>
        </pre>
      ) : (
        <div className="space-y-1.5">
          <p className="text-[13px] text-muted-foreground">
            {passedTests} of {result.tests.length} test cases passed.
          </p>
          {result.checks.map((ck, i) => (
            <MiniRow key={`ck-${i}`} passed={ck.passed} label={ck.label} />
          ))}
          {result.tests.map((tt, i) => (
            <MiniRow key={`tt-${i}`} passed={tt.passed} label={tt.name} />
          ))}
        </div>
      )}
      <div className="border-t border-border/60 pt-3">
        <p className="mb-2 text-[11px] uppercase tracking-wider text-muted-foreground">
          What was asked
        </p>
        <ul className="space-y-1.5">
          {c.requirements.map((req, i) => (
            <li
              key={i}
              className="flex items-start gap-2.5 text-[13px] leading-relaxed text-foreground/80"
            >
              <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-primary/70" />
              <span>{req}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

function MiniRow({ passed, label }: { passed: boolean; label: string }) {
  return (
    <div
      className={cn(
        "flex items-center gap-2.5 rounded-md border px-3 py-2 text-[12.5px]",
        passed
          ? "border-[color:var(--color-success)]/30 bg-[color:var(--color-success)]/8"
          : "border-destructive/30 bg-destructive/8"
      )}
    >
      <span
        className={cn(
          "flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-background",
          passed ? "bg-[color:var(--color-success)]" : "bg-destructive"
        )}
      >
        {passed ? <Check className="h-2.5 w-2.5" /> : <X className="h-2.5 w-2.5" />}
      </span>
      <span className="font-mono text-foreground/85">{label}</span>
    </div>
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
