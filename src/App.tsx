import { Suspense, lazy, useState } from "react"
import { BasicQuiz } from "@/quiz/BasicQuiz"
import type { QuizMode } from "@/components/ModeTabs"

// The advanced quiz pulls in the CodeMirror editor — load it only when needed
// so the basic quiz stays lightweight.
const AdvancedQuiz = lazy(() =>
  import("@/quiz/AdvancedQuiz").then((m) => ({ default: m.AdvancedQuiz }))
)

function App() {
  const [mode, setMode] = useState<QuizMode>("basic")

  if (mode === "basic") {
    return <BasicQuiz mode={mode} onModeChange={setMode} />
  }

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
          Loading the editor…
        </div>
      }
    >
      <AdvancedQuiz mode={mode} onModeChange={setMode} />
    </Suspense>
  )
}

export default App
