import { useEffect, useRef, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { Question } from "@/data/questions"

interface QuestionCardProps {
  question: Question
  index: number
  total: number
  onAnswer: (selectedIndex: number) => void
}

const LETTERS = ["A", "B", "C", "D", "E"]

export function QuestionCard({
  question,
  index,
  total,
  onAnswer,
}: QuestionCardProps) {
  const [selected, setSelected] = useState<number | null>(null)
  const isAnswered = selected !== null
  const timeoutRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  function handleSelect(i: number) {
    if (isAnswered) return
    setSelected(i)
    timeoutRef.current = window.setTimeout(() => {
      onAnswer(i)
    }, 650)
  }

  return (
    <Card className="overflow-hidden border-border/80 shadow-[0_1px_0_0_rgba(255,255,255,0.02)_inset,0_24px_60px_-30px_rgba(0,0,0,0.6)]">
      <CardContent className="px-6 pb-6 pt-7 sm:px-9 sm:pb-9 sm:pt-10">
        <div className="mb-7 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Question{" "}
            <span className="text-foreground">
              {String(index + 1).padStart(2, "0")}
            </span>{" "}
            / {String(total).padStart(2, "0")}
          </span>
          <Badge variant="outline">{question.concept}</Badge>
        </div>

        <h2 className="text-balance text-xl font-medium leading-snug text-foreground sm:text-2xl">
          {question.prompt}
        </h2>

        {question.code && (
          <pre className="mt-6 overflow-x-auto rounded-md border border-border/70 bg-[oklch(0.1_0_0)] p-4 text-[13px] leading-relaxed text-foreground/90">
            <code>{question.code}</code>
          </pre>
        )}

        <div className="mt-8 grid gap-2.5">
          {question.options.map((opt, i) => {
            const isThisSelected = selected === i
            const isCorrect = i === question.correctIndex
            const showCorrect = isAnswered && isCorrect
            const showWrong = isAnswered && isThisSelected && !isCorrect

            return (
              <button
                key={i}
                type="button"
                disabled={isAnswered}
                onClick={() => handleSelect(i)}
                className={cn(
                  "group flex items-start gap-4 rounded-md border border-border bg-transparent px-4 py-3.5 text-left text-sm transition-all duration-200",
                  "hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  "disabled:cursor-default",
                  showCorrect &&
                    "border-[color:var(--color-success)] bg-[color:var(--color-success)]/8",
                  showWrong &&
                    "border-destructive bg-destructive/8",
                  isAnswered &&
                    !isThisSelected &&
                    !isCorrect &&
                    "opacity-40"
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border text-[11px] font-medium text-muted-foreground transition-colors",
                    "group-hover:border-foreground/50 group-hover:text-foreground",
                    showCorrect &&
                      "border-[color:var(--color-success)] bg-[color:var(--color-success)] text-background",
                    showWrong && "border-destructive bg-destructive text-background"
                  )}
                >
                  {LETTERS[i]}
                </span>
                <span
                  className={cn(
                    "leading-relaxed text-foreground/85",
                    showCorrect && "text-foreground",
                    showWrong && "text-foreground"
                  )}
                >
                  {opt}
                </span>
              </button>
            )
          })}
        </div>

        <div className="mt-9 flex items-center justify-between gap-4">
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
            {question.difficulty}
          </span>
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
            {isAnswered ? "moving on…" : "select an answer"}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
