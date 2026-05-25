export type Difficulty = "easy" | "medium" | "hard"

export interface Question {
  id: number
  concept: string
  difficulty: Difficulty
  prompt: string
  code?: string
  options: string[]
  correctIndex: number
  explanation: string
}

export const questions: Question[] = [
  {
    id: 1,
    concept: "Variables & types",
    difficulty: "easy",
    prompt: "Which line correctly creates a variable named age with the value 12?",
    options: ["age == 12", "age := 12", "age = 12", "int age = 12"],
    correctIndex: 2,
    explanation:
      "In Python you assign a value to a variable using a single equals sign. Double equals (==) is for comparison, and Python doesn't need a type before the name.",
  },
  {
    id: 2,
    concept: "Strings, ints, floats, bools",
    difficulty: "easy",
    prompt: "What type of value is 3.14 in Python?",
    options: ["int", "float", "str", "bool"],
    correctIndex: 1,
    explanation:
      "Numbers with a decimal point are floats. Whole numbers like 3 would be ints.",
  },
  {
    id: 3,
    concept: "Strings, ints, floats, bools",
    difficulty: "easy",
    prompt: "Which of these is a valid boolean in Python?",
    options: ["true", "TRUE", "True", "\"true\""],
    correctIndex: 2,
    explanation:
      "Python booleans are written with a capital T or F: True and False.",
  },
  {
    id: 4,
    concept: "Type conversion",
    difficulty: "medium",
    prompt: "What does int(\"7\") + 3 produce?",
    options: ["\"73\"", "10", "\"10\"", "Error"],
    correctIndex: 1,
    explanation:
      "int(\"7\") converts the string \"7\" into the integer 7, then 7 + 3 is 10.",
  },
  {
    id: 5,
    concept: "Type conversion",
    difficulty: "medium",
    prompt: "What is the result of str(5) + \"!\"?",
    options: ["6", "\"5!\"", "5!", "Error"],
    correctIndex: 1,
    explanation:
      "str(5) turns the int 5 into the string \"5\", and \"5\" + \"!\" joins them to give \"5!\".",
  },
  {
    id: 6,
    concept: "If / elif / else",
    difficulty: "easy",
    code: `x = 8
if x > 10:
    print("big")
elif x > 5:
    print("medium")
else:
    print("small")`,
    prompt: "What does this code print?",
    options: ["big", "medium", "small", "nothing"],
    correctIndex: 1,
    explanation:
      "x is 8. The first check x > 10 is False, but x > 5 is True, so \"medium\" is printed.",
  },
  {
    id: 7,
    concept: "If / elif / else",
    difficulty: "medium",
    prompt: "Which symbol checks if two values are equal in an if statement?",
    options: ["=", "==", "===", "!="],
    correctIndex: 1,
    explanation:
      "A single = assigns. Double == checks equality. != checks not-equal.",
  },
  {
    id: 8,
    concept: "For loops",
    difficulty: "easy",
    code: `for i in range(3):
    print(i)`,
    prompt: "What gets printed?",
    options: ["1 2 3", "0 1 2", "0 1 2 3", "3"],
    correctIndex: 1,
    explanation:
      "range(3) gives the numbers 0, 1, 2 (it stops before 3).",
  },
  {
    id: 9,
    concept: "For loops",
    difficulty: "medium",
    code: `total = 0
for n in [1, 2, 3, 4]:
    total = total + n
print(total)`,
    prompt: "What gets printed?",
    options: ["4", "10", "1234", "0"],
    correctIndex: 1,
    explanation: "The loop adds each number to total: 1+2+3+4 = 10.",
  },
  {
    id: 10,
    concept: "While loops",
    difficulty: "medium",
    code: `n = 3
while n > 0:
    print(n)
    n = n - 1`,
    prompt: "What is the output?",
    options: ["3 2 1", "3 2 1 0", "1 2 3", "infinite loop"],
    correctIndex: 0,
    explanation:
      "The loop prints n, then subtracts 1, stopping when n is 0. So it prints 3, 2, 1.",
  },
  {
    id: 11,
    concept: "While loops",
    difficulty: "hard",
    prompt:
      "What is the main risk of a while loop if you forget to update the condition variable inside?",
    options: [
      "It runs only once",
      "It never starts",
      "It runs forever (infinite loop)",
      "It deletes your variables",
    ],
    correctIndex: 2,
    explanation:
      "If the condition never becomes False, the loop keeps running forever. That's called an infinite loop.",
  },
  {
    id: 12,
    concept: "Defining functions",
    difficulty: "easy",
    prompt: "Which keyword is used to define a function in Python?",
    options: ["function", "def", "func", "define"],
    correctIndex: 1,
    explanation:
      "Python uses the keyword def, like: def my_function():",
  },
  {
    id: 13,
    concept: "Parameters & return values",
    difficulty: "medium",
    code: `def add(a, b):
    return a + b

x = add(2, 5)
print(x)`,
    prompt: "What gets printed?",
    options: ["None", "2 5", "7", "ab"],
    correctIndex: 2,
    explanation:
      "add(2, 5) returns 2 + 5 = 7, which is stored in x and printed.",
  },
  {
    id: 14,
    concept: "Parameters & return values",
    difficulty: "medium",
    code: `def greet(name):
    print("Hi " + name)

result = greet("Kidus")
print(result)`,
    prompt: "What is printed?",
    options: ["Hi Kidus\\nHi Kidus", "Hi Kidus\\nNone", "None", "Error"],
    correctIndex: 1,
    explanation:
      "greet prints \"Hi Kidus\" but doesn't return anything, so result is None.",
  },
  {
    id: 15,
    concept: "Default arguments",
    difficulty: "medium",
    code: `def power(base, exp=2):
    return base ** exp

print(power(5))`,
    prompt: "What gets printed?",
    options: ["5", "10", "25", "Error"],
    correctIndex: 2,
    explanation:
      "exp defaults to 2, so power(5) returns 5 ** 2 which is 25.",
  },
  {
    id: 16,
    concept: "Local vs global scope",
    difficulty: "hard",
    code: `x = 10

def change():
    x = 5
    print(x)

change()
print(x)`,
    prompt: "What does this print?",
    options: ["5 5", "10 10", "5 10", "10 5"],
    correctIndex: 2,
    explanation:
      "Inside change(), x = 5 creates a new local variable. The global x stays 10. So you see 5 then 10.",
  },
  {
    id: 17,
    concept: "Doc strings",
    difficulty: "easy",
    prompt: "What is a docstring used for?",
    options: [
      "To run code faster",
      "To describe what a function does",
      "To store passwords",
      "To import other files",
    ],
    correctIndex: 1,
    explanation:
      "A docstring is a triple-quoted string at the top of a function that explains what it does.",
  },
  {
    id: 18,
    concept: "Lists",
    difficulty: "easy",
    code: `fruits = ["apple", "banana", "cherry"]
print(fruits[1])`,
    prompt: "What is printed?",
    options: ["apple", "banana", "cherry", "Error"],
    correctIndex: 1,
    explanation:
      "Lists start counting at 0, so fruits[0] is \"apple\" and fruits[1] is \"banana\".",
  },
  {
    id: 19,
    concept: "Lists",
    difficulty: "medium",
    code: `nums = [1, 2, 3]
nums.append(4)
print(nums)`,
    prompt: "What is printed?",
    options: ["[1, 2, 3]", "[4, 1, 2, 3]", "[1, 2, 3, 4]", "Error"],
    correctIndex: 2,
    explanation:
      "append adds the new value to the end of the list.",
  },
  {
    id: 20,
    concept: "Dictionaries",
    difficulty: "medium",
    code: `student = {"name": "Kidus", "age": 12}
print(student["name"])`,
    prompt: "What is printed?",
    options: ["name", "Kidus", "12", "Error"],
    correctIndex: 1,
    explanation:
      "In a dictionary, you look up a value using its key. \"name\" gives back \"Kidus\".",
  },
  {
    id: 21,
    concept: "Dictionaries",
    difficulty: "medium",
    prompt:
      "Which symbol is used to separate the keys and values in a dictionary?",
    options: [",", ":", ";", "="],
    correctIndex: 1,
    explanation:
      "Dictionaries use the colon: {\"name\": \"Kidus\"}. The comma separates entries.",
  },
  {
    id: 22,
    concept: "Tuples",
    difficulty: "medium",
    prompt: "What is the main difference between a tuple and a list?",
    options: [
      "Tuples can only hold numbers",
      "Tuples are written with curly braces",
      "Tuples can't be changed after they are made",
      "Tuples are always empty",
    ],
    correctIndex: 2,
    explanation:
      "Tuples are immutable — once you make one, you can't add, remove, or change its items. Lists can be changed.",
  },
  {
    id: 23,
    concept: "List comprehensions",
    difficulty: "hard",
    code: `squares = [n * n for n in range(4)]
print(squares)`,
    prompt: "What is printed?",
    options: [
      "[0, 1, 2, 3]",
      "[1, 4, 9, 16]",
      "[0, 1, 4, 9]",
      "[0, 2, 4, 6]",
    ],
    correctIndex: 2,
    explanation:
      "range(4) is 0,1,2,3. Squaring each gives 0, 1, 4, 9.",
  },
  {
    id: 24,
    concept: "Nested structures",
    difficulty: "hard",
    code: `data = {"scores": [10, 20, 30]}
print(data["scores"][2])`,
    prompt: "What is printed?",
    options: ["10", "20", "30", "Error"],
    correctIndex: 2,
    explanation:
      "data[\"scores\"] is the list [10, 20, 30]. Index 2 of that list is 30.",
  },
  {
    id: 25,
    concept: "Common methods",
    difficulty: "medium",
    code: `name = "Kidus"
print(name.upper())`,
    prompt: "What is printed?",
    options: ["kidus", "KIDUS", "Kidus", "Error"],
    correctIndex: 1,
    explanation:
      ".upper() is a string method that returns the text in ALL CAPS.",
  },
  {
    id: 26,
    concept: "Common methods",
    difficulty: "medium",
    code: `nums = [3, 1, 2]
nums.sort()
print(nums)`,
    prompt: "What is printed?",
    options: ["[3, 1, 2]", "[1, 2, 3]", "[3, 2, 1]", "None"],
    correctIndex: 1,
    explanation:
      "sort() rearranges the list from smallest to largest, in place.",
  },
  {
    id: 27,
    concept: "Importing modules",
    difficulty: "easy",
    prompt: "How do you use Python's math module in your file?",
    options: [
      "include math",
      "import math",
      "use math",
      "open math",
    ],
    correctIndex: 1,
    explanation:
      "You bring a module into your program with the import keyword.",
  },
  {
    id: 28,
    concept: "Writing your own modules",
    difficulty: "medium",
    prompt:
      "You wrote helpers.py with a function say_hi(). How do you call it from main.py (same folder)?",
    options: [
      "import helpers; helpers.say_hi()",
      "load helpers.say_hi()",
      "helpers.say_hi()",
      "run helpers().say_hi",
    ],
    correctIndex: 0,
    explanation:
      "You import the file by name (without .py) and then call functions on it: helpers.say_hi().",
  },
  {
    id: 29,
    concept: "Reading / writing files",
    difficulty: "medium",
    prompt: "Which mode opens a file just for reading?",
    options: ["\"w\"", "\"r\"", "\"a\"", "\"x\""],
    correctIndex: 1,
    explanation:
      "\"r\" is read, \"w\" is write (overwrites), \"a\" is append.",
  },
  {
    id: 30,
    concept: "try / except",
    difficulty: "medium",
    code: `try:
    n = int("abc")
except ValueError:
    print("oops")`,
    prompt: "What is printed?",
    options: ["abc", "0", "oops", "Error stops the program"],
    correctIndex: 2,
    explanation:
      "int(\"abc\") fails with a ValueError. The except block catches it and prints \"oops\" instead of crashing.",
  },
  {
    id: 31,
    concept: "JSON basics",
    difficulty: "medium",
    prompt:
      "Which function turns a Python dictionary into a JSON string?",
    options: [
      "json.parse()",
      "json.loads()",
      "json.dumps()",
      "json.read()",
    ],
    correctIndex: 2,
    explanation:
      "json.dumps() dumps a Python object into a JSON-formatted string. json.loads() goes the other way.",
  },
]
