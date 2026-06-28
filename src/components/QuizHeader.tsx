import type { ReactNode } from "react"
import { Progress } from "@/components/ui/progress"

interface QuizHeaderProps {
  subtitle: string
  right?: ReactNode
  /** 0–100; renders a thin progress bar under the header when provided. */
  progress?: number | null
}

export function QuizHeader({ subtitle, right, progress }: QuizHeaderProps) {
  return (
    <header className="border-b border-border/60">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-3 text-sm">
          <span className="flex h-7 w-7 items-center justify-center rounded-md border border-border bg-secondary text-[11px] font-medium text-muted-foreground">
            Py
          </span>
          <div className="leading-tight">
            <p className="text-foreground">Python · Phase 1</p>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
              {subtitle}
            </p>
          </div>
        </div>
        {right}
      </div>
      {progress != null && (
        <Progress
          value={progress}
          className="h-[2px] rounded-none bg-transparent"
          indicatorClassName="bg-primary"
        />
      )}
    </header>
  )
}
