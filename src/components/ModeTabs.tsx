import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

export type QuizMode = "basic" | "advanced"

interface ModeTabsProps {
  mode: QuizMode
  onChange: (mode: QuizMode) => void
}

const TABS: { value: QuizMode; label: string }[] = [
  { value: "basic", label: "Basic" },
  { value: "advanced", label: "Advanced" },
]

export function ModeTabs({ mode, onChange }: ModeTabsProps) {
  return (
    <div className="mx-auto flex w-fit items-center gap-1 rounded-full border border-border/70 bg-secondary/40 p-1">
      {TABS.map((tab) => {
        const active = tab.value === mode
        return (
          <button
            key={tab.value}
            type="button"
            onClick={() => onChange(tab.value)}
            className={cn(
              "relative rounded-full px-5 py-1.5 text-xs font-medium uppercase tracking-wider transition-colors",
              active ? "text-background" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {active && (
              <motion.span
                layoutId="mode-tab-indicator"
                className="absolute inset-0 rounded-full bg-foreground"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        )
      })}
    </div>
  )
}
