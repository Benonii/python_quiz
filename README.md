# Python · Phase 1 Quiz

A single-page web quiz for testing understanding of the 22 fundamental Python
concepts taught in Phase 1: variables and types, control flow, functions and
scope, data structures, modules, files, error handling, and JSON.

31 multiple-choice questions. Answer options are shuffled on every attempt so
the correct answer doesn't sit in the same slot twice. Past attempts (score
and time taken) are saved to `localStorage` and shown on the start screen.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- shadcn-style components (`Button`, `Card`, `Badge`, `Progress`, `RadioGroup`)
- Framer Motion for question transitions and accordion expand/collapse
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
  App.tsx                  # phase routing (start / quiz / results), timing, storage wiring
  data/questions.ts        # question bank (concept tag, options, correct index, explanation)
  components/
    QuestionCard.tsx       # one-question view with auto-advance after selection
    ResultsView.tsx        # score, stats, collapsible review of wrong answers
    ui/                    # local shadcn components
  lib/
    shuffle.ts             # per-attempt option shuffler
    storage.ts             # localStorage attempt history + formatters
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
above the options.
