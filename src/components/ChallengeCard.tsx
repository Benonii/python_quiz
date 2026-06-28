import { useEffect, useMemo, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  Check,
  ChevronDown,
  Lightbulb,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  Terminal,
  X,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CodeEditor } from "@/components/CodeEditor"
import { cn } from "@/lib/utils"
import type { Challenge } from "@/data/challenges"
import {
  type GradeResult,
  type RunResult,
  gradeChallenge,
  isSolved,
  loadPython,
  runUserCode,
} from "@/lib/python"

interface ChallengeCardProps {
  challenge: Challenge
  index: number
  total: number
  code: string
  onCodeChange: (code: string) => void
  result: GradeResult | null
  onResult: (result: GradeResult) => void
}

type LastAction = "run" | "submit" | null

export function ChallengeCard({
  challenge,
  index,
  total,
  code,
  onCodeChange,
  result,
  onResult,
}: ChallengeCardProps) {
  const [pyReady, setPyReady] = useState(false)
  const [pyError, setPyError] = useState<string | null>(null)
  const [running, setRunning] = useState<false | "run" | "submit">(false)
  const [runResult, setRunResult] = useState<RunResult | null>(null)
  const [lastAction, setLastAction] = useState<LastAction>(null)
  const [showHint, setShowHint] = useState(false)

  const solved = isSolved(result)

  // Warm up Pyodide as soon as a challenge is on screen.
  useEffect(() => {
    let alive = true
    loadPython().then(
      () => alive && setPyReady(true),
      (err: unknown) =>
        alive && setPyError(err instanceof Error ? err.message : String(err))
    )
    return () => {
      alive = false
    }
  }, [])

  async function handleRun() {
    setRunning("run")
    setLastAction("run")
    try {
      const res = await runUserCode(code, challenge.tests[0]?.call ?? "")
      setRunResult(res)
    } catch (err) {
      setRunResult({
        stdout: "",
        error: err instanceof Error ? err.message : String(err),
        preview: null,
        call: null,
      })
    } finally {
      setRunning(false)
    }
  }

  async function handleSubmit() {
    setRunning("submit")
    setLastAction("submit")
    try {
      const res = await gradeChallenge(challenge, code)
      onResult(res)
    } catch (err) {
      onResult({
        ok: false,
        stdout: "",
        error: err instanceof Error ? err.message : String(err),
        tests: [],
        checks: [],
      })
    } finally {
      setRunning(false)
    }
  }

  function handleReset() {
    onCodeChange(challenge.starterCode)
    setRunResult(null)
    setLastAction(null)
  }

  // The console shows whatever the most recent action produced.
  const consoleOut = useMemo(() => {
    if (lastAction === "submit" && result)
      return { stdout: result.stdout, error: result.error, preview: null, call: null }
    if (lastAction === "run" && runResult)
      return {
        stdout: runResult.stdout,
        error: runResult.error,
        preview: runResult.preview,
        call: runResult.call,
      }
    return null
  }, [lastAction, result, runResult])

  const passedTests = result?.tests.filter((t) => t.passed).length ?? 0
  const totalTests = result?.tests.length ?? challenge.tests.length

  return (
    <Card className="overflow-hidden border-border/80 shadow-[0_1px_0_0_rgba(255,255,255,0.02)_inset,0_24px_60px_-30px_rgba(0,0,0,0.6)]">
      <CardContent className="px-6 pb-6 pt-7 sm:px-9 sm:pb-9 sm:pt-10">
        <div className="mb-6 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Challenge{" "}
            <span className="text-foreground">
              {String(index + 1).padStart(2, "0")}
            </span>{" "}
            / {String(total).padStart(2, "0")}
          </span>
          <div className="flex items-center gap-2">
            {solved && (
              <Badge variant="success">
                <Check className="h-3 w-3" /> solved
              </Badge>
            )}
            <Badge variant="outline">{challenge.concept}</Badge>
          </div>
        </div>

        <h2 className="text-balance text-xl font-medium leading-snug text-foreground sm:text-2xl">
          {challenge.title}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {challenge.brief}
        </p>

        {/* Requirements */}
        <div className="mt-6 rounded-lg border border-border/60 bg-secondary/30 p-4">
          <p className="mb-3 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            Requirements
          </p>
          <ul className="space-y-2">
            {challenge.requirements.map((req, i) => (
              <li key={i} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-foreground/85">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-primary/70" />
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Editor panel with window chrome */}
        <div className="mt-6 overflow-hidden rounded-lg border border-border/70 bg-[oklch(0.1_0_0)]">
          <div className="flex items-center justify-between border-b border-border/60 bg-secondary/40 px-3.5 py-2">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[oklch(0.62_0.21_27)]/60" />
              <span className="h-2.5 w-2.5 rounded-full bg-[oklch(0.82_0.12_75)]/60" />
              <span className="h-2.5 w-2.5 rounded-full bg-[oklch(0.7_0.17_152)]/60" />
              <span className="ml-2 text-[11px] text-muted-foreground">solution.py</span>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>
          <CodeEditor value={code} onChange={onCodeChange} />
        </div>

        {/* Action row */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            onClick={handleRun}
            disabled={!pyReady || running !== false}
          >
            {running === "run" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            Run
          </Button>
          <Button onClick={handleSubmit} disabled={!pyReady || running !== false}>
            {running === "submit" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Check className="h-4 w-4" />
            )}
            Submit &amp; test
          </Button>

          <span className="ml-auto text-[11px] uppercase tracking-wider text-muted-foreground">
            {pyError
              ? "Python failed to load"
              : !pyReady
                ? "Starting Python…"
                : `${challenge.tests.length} test cases`}
          </span>
        </div>

        {/* Hint */}
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setShowHint((s) => !s)}
            className="flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            {showHint ? "Hide hint" : "Need a hint?"}
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 transition-transform",
                showHint && "rotate-180"
              )}
            />
          </button>
          <AnimatePresence initial={false}>
            {showHint && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                className="overflow-hidden"
              >
                <p className="mt-2 rounded-md border border-border/50 bg-secondary/30 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-muted-foreground">
                  {challenge.hint}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Console output — always shown after a Run, even when there's nothing
            printed, so the button gives visible feedback. */}
        <AnimatePresence initial={false}>
          {consoleOut && (consoleOut.stdout || consoleOut.error || lastAction === "run") && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-5">
                <p className="mb-2 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                  <Terminal className="h-3 w-3" /> Output
                </p>
                <pre className="max-h-56 overflow-auto rounded-md border border-border/60 bg-[oklch(0.1_0_0)] p-3.5 text-[12.5px] leading-relaxed">
                  {consoleOut.stdout && (
                    <code className="text-foreground/85">{consoleOut.stdout}</code>
                  )}
                  {consoleOut.error && (
                    <code className="text-destructive">{consoleOut.error}</code>
                  )}
                  {!consoleOut.error && consoleOut.preview !== null && (
                    <code className="text-foreground/85">
                      {consoleOut.stdout ? "\n" : ""}
                      <span className="text-muted-foreground">{consoleOut.call} → </span>
                      <span className="text-[color:var(--color-success)]">
                        {consoleOut.preview}
                      </span>
                    </code>
                  )}
                  {!consoleOut.stdout &&
                    !consoleOut.error &&
                    consoleOut.preview === null && (
                      <code className="text-muted-foreground">
                        Ran with no output. Call your function at the bottom — e.g.{" "}
                        print({challenge.functionName}(…)) — or hit “Submit &amp; test”
                        to check it against the tests.
                      </code>
                    )}
                </pre>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Grade results */}
        <AnimatePresence initial={false}>
          {result && lastAction === "submit" && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="mt-6 space-y-4"
            >
              {solved && (
                <motion.div
                  initial={{ scale: 0.96, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 320, damping: 22 }}
                  className="flex items-center gap-3 rounded-lg border border-[color:var(--color-success)]/40 bg-[color:var(--color-success)]/10 px-4 py-3.5"
                >
                  <Sparkles className="h-5 w-5 text-[color:var(--color-success)]" />
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      All tests passed — nice work.
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Your solution meets every requirement.
                    </p>
                  </div>
                </motion.div>
              )}

              {!solved && !result.error && (
                <p className="text-sm text-muted-foreground">
                  {passedTests} of {totalTests} test cases passing. Keep going.
                </p>
              )}

              {/* Readability / structure checks */}
              {result.checks.length > 0 && (
                <div className="space-y-1.5">
                  {result.checks.map((c, i) => (
                    <ResultRow key={`check-${i}`} passed={c.passed} label={c.label} />
                  ))}
                </div>
              )}

              {/* Test cases */}
              {result.tests.length > 0 && (
                <div className="space-y-1.5">
                  {result.tests.map((test, i) => (
                    <motion.div
                      key={`test-${i}`}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <ResultRow passed={test.passed} label={test.name}>
                        {!test.passed && (
                          <div className="mt-1.5 space-y-0.5 text-[11.5px] text-muted-foreground">
                            {test.error ? (
                              <p className="text-destructive/90">{test.error}</p>
                            ) : (
                              <>
                                <p>
                                  expected{" "}
                                  <code className="text-foreground/80">
                                    {test.expected}
                                  </code>
                                </p>
                                <p>
                                  got{" "}
                                  <code className="text-destructive/90">
                                    {test.got ?? "nothing"}
                                  </code>
                                </p>
                              </>
                            )}
                          </div>
                        )}
                      </ResultRow>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  )
}

function ResultRow({
  passed,
  label,
  children,
}: {
  passed: boolean
  label: string
  children?: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "rounded-md border px-3.5 py-2.5 text-[13px] transition-colors",
        passed
          ? "border-[color:var(--color-success)]/30 bg-[color:var(--color-success)]/8"
          : "border-destructive/30 bg-destructive/8"
      )}
    >
      <div className="flex items-center gap-2.5">
        <span
          className={cn(
            "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-background",
            passed
              ? "bg-[color:var(--color-success)]"
              : "bg-destructive"
          )}
        >
          {passed ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
        </span>
        <span className="font-mono text-foreground/85">{label}</span>
      </div>
      {children}
    </div>
  )
}
