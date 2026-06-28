import type { Question } from "@/data/questions"

// Advanced multiple-choice questions. Each one deliberately combines several
// Phase 1 concepts (loops + dicts, functions + defaults + floats, etc.) so the
// student has to trace real code rather than recall a single fact. Nothing here
// uses anything outside Phase 1.
export const advancedQuestions: Question[] = [
  {
    id: 101,
    concept: "Loops + dictionaries",
    difficulty: "medium",
    code: `votes = ["a", "b", "a", "c", "a", "b"]
counts = {}
for v in votes:
    if v in counts:
        counts[v] = counts[v] + 1
    else:
        counts[v] = 1
print(counts["a"], counts["b"])`,
    prompt: "What does this code print?",
    options: ["3 2", "2 3", "3 3", "6 6"],
    correctIndex: 0,
    explanation:
      "The loop counts how often each letter appears. \"a\" shows up 3 times and \"b\" shows up 2 times, so it prints 3 2.",
  },
  {
    id: 102,
    concept: "Functions + defaults + floats",
    difficulty: "hard",
    code: `def total(prices, tax=0.1):
    result = 0
    for p in prices:
        result = result + p + p * tax
    return result

print(total([10, 20]))`,
    prompt: "What gets printed?",
    options: ["30", "33.0", "33", "Error"],
    correctIndex: 1,
    explanation:
      "tax defaults to 0.1. For 10 you add 10 + 1.0, for 20 you add 20 + 2.0. The total is 33.0 — a float, because multiplying by 0.1 produces a float.",
  },
  {
    id: 103,
    concept: "Comprehensions + len",
    difficulty: "hard",
    code: `words = ["hi", "code", "ok", "python"]
short = [w for w in words if len(w) <= 2]
print(short, len(short))`,
    prompt: "What is printed?",
    options: [
      "['hi', 'ok'] 2",
      "['hi', 'ok'] 4",
      "['code', 'python'] 2",
      "['hi', 'ok'] 0",
    ],
    correctIndex: 0,
    explanation:
      "The comprehension keeps only words with 2 or fewer letters: \"hi\" and \"ok\". That list has 2 items, so it prints ['hi', 'ok'] 2.",
  },
  {
    id: 104,
    concept: "Nested structures",
    difficulty: "hard",
    code: `data = {"users": [{"name": "Ada", "age": 9},
                  {"name": "Liu", "age": 12}]}
print(data["users"][1]["name"], data["users"][0]["age"])`,
    prompt: "What is printed?",
    options: ["Liu 9", "Ada 12", "Liu 12", "Ada 9"],
    correctIndex: 0,
    explanation:
      "data[\"users\"] is a list of two dicts. [1][\"name\"] is the second user's name (\"Liu\") and [0][\"age\"] is the first user's age (9).",
  },
  {
    id: 105,
    concept: "Functions calling functions",
    difficulty: "medium",
    code: `def double(n):
    return n * 2

def apply_twice(n):
    return double(double(n))

print(apply_twice(3))`,
    prompt: "What gets printed?",
    options: ["6", "9", "12", "18"],
    correctIndex: 2,
    explanation:
      "double(3) is 6, and double(6) is 12. apply_twice runs double on the result of double, so the answer is 12.",
  },
  {
    id: 106,
    concept: "While loops + accumulation",
    difficulty: "hard",
    code: `n = 1
result = 1
while n <= 4:
    result = result * n
    n = n + 1
print(result)`,
    prompt: "What is the output?",
    options: ["10", "24", "16", "120"],
    correctIndex: 1,
    explanation:
      "This multiplies 1 × 1 × 2 × 3 × 4 = 24 (the factorial of 4). The loop stops once n becomes 5.",
  },
  {
    id: 107,
    concept: "try / except + conversion",
    difficulty: "hard",
    code: `values = ["3", "x", "5"]
total = 0
for v in values:
    try:
        total = total + int(v)
    except ValueError:
        total = total + 0
print(total)`,
    prompt: "What is printed?",
    options: ["8", "Error", "35", "0"],
    correctIndex: 0,
    explanation:
      "int(\"3\") and int(\"5\") add 3 and 5. int(\"x\") raises a ValueError, which is caught and adds 0 instead of crashing. 3 + 5 = 8.",
  },
  {
    id: 108,
    concept: "Tuples + loops",
    difficulty: "hard",
    code: `pairs = [(1, 2), (3, 4), (5, 6)]
total = 0
for a, b in pairs:
    total = total + a * b
print(total)`,
    prompt: "What is printed?",
    options: ["44", "21", "12", "9"],
    correctIndex: 0,
    explanation:
      "Each tuple is unpacked into a and b, then multiplied: 1×2 + 3×4 + 5×6 = 2 + 12 + 30 = 44.",
  },
  {
    id: 109,
    concept: "Dictionaries + methods",
    difficulty: "medium",
    code: `person = {"name": "Sam", "age": 12}
print(person.get("name"), person.get("city"))`,
    prompt: "What is printed?",
    options: ["Sam None", "Sam city", "Sam Error", "None 12"],
    correctIndex: 0,
    explanation:
      ".get() returns the value for a key, or None when the key is missing. \"name\" is there, so you get \"Sam\"; \"city\" is not, so you get None.",
  },
  {
    id: 110,
    concept: "Comprehensions + conditions",
    difficulty: "hard",
    code: `nums = [n for n in range(10) if n % 2 == 0]
print(nums[3])`,
    prompt: "What is printed?",
    options: ["6", "8", "3", "4"],
    correctIndex: 0,
    explanation:
      "The comprehension keeps even numbers from 0 to 9: [0, 2, 4, 6, 8]. Index 3 of that list is 6.",
  },
]
