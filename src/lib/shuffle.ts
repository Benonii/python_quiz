import type { Question } from "@/data/questions"

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function shuffleQuestion(q: Question): Question {
  const indices = shuffleArray(q.options.map((_, i) => i))
  const options = indices.map((i) => q.options[i])
  const correctIndex = indices.indexOf(q.correctIndex)
  return { ...q, options, correctIndex }
}

export function shuffleQuestions(questions: Question[]): Question[] {
  return questions.map(shuffleQuestion)
}
