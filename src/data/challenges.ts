import type { Difficulty } from "@/data/questions"

export interface ChallengeTest {
  /** Human-readable label shown to the student. */
  name: string
  /** A Python expression evaluated against the student's code. */
  call: string
  /** A Python literal (the expected return value) shown and compared with ==. */
  expected: string
}

export interface Challenge {
  id: string
  title: string
  concept: string
  difficulty: Difficulty
  /** One or two sentences describing the task. */
  brief: string
  /** Hard requirements the student must satisfy. Shown as a checklist. */
  requirements: string[]
  /** The function the grader looks for + tests against. */
  functionName: string
  /** Whether the function must contain a docstring (a Phase 1 concept). */
  requireDocstring: boolean
  /** Pre-filled editor content. */
  starterCode: string
  /** A nudge revealed on demand. */
  hint: string
  tests: ChallengeTest[]
}

// Five coding challenges, escalating in difficulty. Each pulls together several
// Phase 1 ideas: loops, conditionals, the % operator, lists, dicts, strings &
// methods, functions/return values, error handling, and nested structures.
// Every challenge is graded by *running* the student's code in the browser
// (Pyodide) against the test cases below — plus a check that the required
// function exists and carries a docstring.
export const challenges: Challenge[] = [
  {
    id: "count-vowels",
    title: "Count the vowels",
    concept: "Loops · strings · conditions",
    difficulty: "easy",
    brief:
      "Write a function that counts how many vowels are in a word. Vowels are a, e, i, o and u, in either lowercase or uppercase. You can loop over a word letter by letter, just like a list.",
    requirements: [
      "Define a function called count_vowels(word) that returns a whole number.",
      "Count both lowercase and uppercase vowels (a, e, i, o, u).",
      "Use a loop to look at each letter.",
      "An empty string \"\" should return 0.",
      "Give the function a docstring that says what it does.",
    ],
    functionName: "count_vowels",
    requireDocstring: true,
    starterCode: `def count_vowels(word):
    """Return how many vowels are in word."""
    # Your code here
    return 0
`,
    hint: "Make a string with every vowel in both cases: \"aeiouAEIOU\". Loop over each letter in the word, and if that letter is in your vowel string, add 1 to a counter.",
    tests: [
      { name: "count_vowels(\"hello\")", call: 'count_vowels("hello")', expected: "2" },
      { name: "count_vowels(\"sky\")", call: 'count_vowels("sky")', expected: "0" },
      { name: "count_vowels(\"AEIOU\")", call: 'count_vowels("AEIOU")', expected: "5" },
      { name: "count_vowels(\"Programming\")", call: 'count_vowels("Programming")', expected: "3" },
      { name: "count_vowels(\"\")", call: 'count_vowels("")', expected: "0" },
    ],
  },
  {
    id: "fizzbuzz-list",
    title: "FizzBuzz list",
    concept: "Loops · the % operator · lists",
    difficulty: "medium",
    brief:
      "Build the classic FizzBuzz, but instead of printing, return the answers in a list so they can be checked.",
    requirements: [
      "Define a function called fizzbuzz_list(n) that returns a list with n items.",
      "Count from 1 up to and including n.",
      'For multiples of 3 use the string "Fizz".',
      'For multiples of 5 use the string "Buzz".',
      'For multiples of both 3 and 5 use "FizzBuzz".',
      "Otherwise put the number itself (as an int) in the list.",
      "Give the function a docstring.",
    ],
    functionName: "fizzbuzz_list",
    requireDocstring: true,
    starterCode: `def fizzbuzz_list(n):
    """Return a list from 1 to n with Fizz/Buzz substitutions."""
    result = []
    # Your code here
    return result
`,
    hint: "Loop with range(1, n + 1). Check the both-case (divisible by 3 AND 5) first, then 3, then 5, then else append the number. Use the % operator: a number is a multiple of 3 when number % 3 == 0.",
    tests: [
      { name: "fizzbuzz_list(5)", call: "fizzbuzz_list(5)", expected: '[1, 2, "Fizz", 4, "Buzz"]' },
      { name: "fizzbuzz_list(3)", call: "fizzbuzz_list(3)", expected: '[1, 2, "Fizz"]' },
      { name: "fizzbuzz_list(1)", call: "fizzbuzz_list(1)", expected: "[1]" },
      {
        name: "fizzbuzz_list(15)",
        call: "fizzbuzz_list(15)",
        expected:
          '[1, 2, "Fizz", 4, "Buzz", "Fizz", 7, 8, "Fizz", "Buzz", 11, "Fizz", 13, 14, "FizzBuzz"]',
      },
    ],
  },
  {
    id: "word-frequency",
    title: "Word counter",
    concept: "Dicts · loops",
    difficulty: "medium",
    brief:
      "Count how many times each word appears in a list of words and return the counts as a dictionary.",
    requirements: [
      "Define a function called word_frequency(words) that returns a dictionary.",
      "words is a list of words (strings).",
      "Each key is a word; each value is how many times that word appears in the list.",
      "An empty list [] should return an empty dictionary {}.",
      "Give the function a docstring.",
    ],
    functionName: "word_frequency",
    requireDocstring: true,
    starterCode: `def word_frequency(words):
    """Return a dict of how many times each word appears."""
    counts = {}
    # Your code here
    return counts
`,
    hint: "Loop through the words. If a word is already a key in counts, add 1 to it; otherwise set it to 1. An empty list runs the loop zero times, so it naturally returns {}.",
    tests: [
      {
        name: "the cat sat on the mat",
        call: 'word_frequency(["the", "cat", "sat", "on", "the", "mat"])',
        expected: '{"the": 2, "cat": 1, "sat": 1, "on": 1, "mat": 1}',
      },
      { name: "three his", call: 'word_frequency(["hi", "hi", "hi"])', expected: '{"hi": 3}' },
      { name: "single word", call: 'word_frequency(["solo"])', expected: '{"solo": 1}' },
      { name: "empty list", call: "word_frequency([])", expected: "{}" },
    ],
  },
  {
    id: "average-score",
    title: "Safe average",
    concept: "Functions · lists · error handling",
    difficulty: "medium",
    brief:
      "Find the average of a list of numbers — but don't let an empty list crash your program.",
    requirements: [
      "Define a function called average_score(scores) that returns the average of the numbers.",
      "For a non-empty list, return a float (use division).",
      "If the list is empty, return 0 instead of crashing.",
      "Give the function a docstring.",
    ],
    functionName: "average_score",
    requireDocstring: true,
    starterCode: `def average_score(scores):
    """Return the average of scores, or 0 if the list is empty."""
    # Your code here
    return 0
`,
    hint: "An empty list would make you divide by zero. Guard against it with an if that checks len(scores) == 0 and returns 0 (or wrap the division in try / except). Otherwise add the numbers up in a loop to get a total, then return total / len(scores).",
    tests: [
      { name: "average_score([10, 20, 30])", call: "average_score([10, 20, 30])", expected: "20.0" },
      { name: "average_score([5])", call: "average_score([5])", expected: "5.0" },
      { name: "average_score([2, 3])", call: "average_score([2, 3])", expected: "2.5" },
      { name: "average_score([])", call: "average_score([])", expected: "0" },
    ],
  },
  {
    id: "top-student",
    title: "Top of the class",
    concept: "Nested data · dicts · loops",
    difficulty: "hard",
    brief:
      "Given a list of students (each a dictionary with a name and a score), find the name of the student with the highest score.",
    requirements: [
      "Define a function called top_student(students).",
      "students is a list of dictionaries, each with a \"name\" and a \"score\".",
      "Return the name (a string) of the student with the highest score.",
      "Assume there is at least one student and no ties.",
      "Give the function a docstring.",
    ],
    functionName: "top_student",
    requireDocstring: true,
    starterCode: `def top_student(students):
    """Return the name of the student with the highest score."""
    # Your code here
    pass
`,
    hint: "Track the best so far. Start by assuming the first student is the best, then loop through the rest comparing student[\"score\"] to your current best score, updating the best name when you find a higher one.",
    tests: [
      {
        name: "three students",
        call:
          'top_student([{"name": "Ada", "score": 80}, {"name": "Liu", "score": 95}, {"name": "Sam", "score": 60}])',
        expected: '"Liu"',
      },
      {
        name: "one student",
        call: 'top_student([{"name": "Mo", "score": 50}])',
        expected: '"Mo"',
      },
      {
        name: "highest in the middle",
        call:
          'top_student([{"name": "A", "score": 10}, {"name": "B", "score": 30}, {"name": "C", "score": 20}])',
        expected: '"B"',
      },
    ],
  },
]
