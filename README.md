# Python · Phase 1 Quiz

A single-page web quiz for testing understanding of the 22 fundamental Python
concepts taught in Phase 1: variables and types, control flow, functions and
scope, data structures, modules, files, error handling, and JSON.

Two modes, switched with a tab on the start screen:

- **Basic** — 31 multiple-choice questions, one fact each. Options are shuffled
  on every attempt so the correct answer doesn't sit in the same slot twice.
- **Advanced** — 10 trickier multiple-choice questions that each combine several
  Phase 1 concepts, then 5 hands-on coding challenges. The student writes real
  Python in an in-browser IDE (CodeMirror), hits **Run** to see output, and
  **Submit** to grade their code against hidden test cases. Code runs entirely
  client-side via Pyodide (CPython on WebAssembly) — no backend. A solution
  counts as solved only when it runs without errors, defines the required
  function *with a docstring*, and passes every test case.

Past attempts (score and time taken) are saved per mode to `localStorage` and
shown on each start screen.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- shadcn-style components (`Button`, `Card`, `Badge`, `Progress`, `RadioGroup`)
- Framer Motion for question transitions and accordion expand/collapse
- CodeMirror 6 (`@uiw/react-codemirror` + `@codemirror/lang-python`) for the editor
- Pyodide (loaded lazily from the jsDelivr CDN) to run and grade Python
- Bun as the package manager / dev server

## Scripts

```bash
bun install      # install dependencies
bun run dev      # start the dev server
bun run build    # type-check + production build to dist/
bun run preview  # serve the production build locally
bun run lint     # eslint
```

## Layout

```
src/
  App.tsx                  # mode shell: Basic vs Advanced (Advanced is lazy-loaded)
  quiz/
    BasicQuiz.tsx          # basic flow (start / quiz / results), auto-advance MCQs
    AdvancedQuiz.tsx       # advanced flow: MCQs + coding challenges + results
  data/
    questions.ts           # basic question bank + shared Question/Difficulty types
    advancedQuestions.ts   # 10 multi-concept advanced MCQs
    challenges.ts          # 5 coding challenges (brief, requirements, tests, starter)
  components/
    QuestionCard.tsx       # controlled one-question MCQ view
    ChallengeCard.tsx      # IDE-like challenge: requirements, editor, run/submit, results
    CodeEditor.tsx         # CodeMirror 6 wrapper themed to the palette
    ResultsView.tsx        # basic-quiz score + collapsible review
    QuizHeader.tsx         # shared header + progress bar
    ModeTabs.tsx           # Basic / Advanced toggle
    PreviousAttempts.tsx   # shared attempt-history list
    ui/                    # local shadcn components
  lib/
    python.ts              # lazy Pyodide loader + code runner + challenge grader
    shuffle.ts             # per-attempt option shuffler
    storage.ts             # per-mode localStorage attempt history + formatters
    utils.ts               # cn() helper
```

## Adding questions

Append an object to the `questions` array in `src/data/questions.ts`:

```ts
{
  id: 32,
  concept: "Lists",
  difficulty: "easy",
  prompt: "What does len([1, 2, 3]) return?",
  options: ["2", "3", "[1, 2, 3]", "None"],
  correctIndex: 1,
  explanation: "len returns how many items are in the list.",
}
```

`code` is optional — when present, it's rendered as a monospaced code block
above the options. Advanced MCQs live in `src/data/advancedQuestions.ts` and use
the same shape.

## Adding coding challenges

Append an object to the `challenges` array in `src/data/challenges.ts`:

```ts
{
  id: "reverse-words",
  title: "Reverse the words",
  concept: "Strings · lists · methods",
  difficulty: "medium",
  brief: "Return the words of a sentence in reverse order.",
  requirements: [
    "Define a function called reverse_words(sentence).",
    "Return the words joined back together, in reverse order.",
    "Give the function a docstring.",
  ],
  functionName: "reverse_words",
  requireDocstring: true,
  starterCode: 'def reverse_words(sentence):\n    """...\"""\n    pass\n',
  hint: "sentence.split() gives a list; reverse it, then \" \".join(...) it.",
  tests: [
    { name: 'reverse_words("a b c")', call: 'reverse_words("a b c")', expected: '"c b a"' },
  ],
}
```

Each test's `call` is a Python expression evaluated against the student's code;
`expected` is a Python literal compared with `==`. Grading (running the code,
checking the function + docstring exist, comparing each test) happens in
`src/lib/python.ts` via Pyodide.
