import type { Challenge } from "@/data/challenges"

// We run the student's Python in the browser with Pyodide (CPython compiled to
// WebAssembly). Pyodide is large, so it's loaded lazily from the jsDelivr CDN
// the first time a coding challenge needs it — never on the basic quiz path.

const PYODIDE_VERSION = "v314.0.1"
const INDEX_URL = `https://cdn.jsdelivr.net/pyodide/${PYODIDE_VERSION}/full/`

interface PyodideInterface {
  runPythonAsync: (code: string) => Promise<unknown>
  loadPackage: (name: string) => Promise<unknown>
  globals: { set: (name: string, value: unknown) => void }
}

declare global {
  interface Window {
    loadPyodide?: (config: { indexURL: string }) => Promise<PyodideInterface>
  }
}

export interface TestResult {
  name: string
  call: string
  passed: boolean
  expected: string
  got: string | null
  error: string | null
}

export interface CheckResult {
  label: string
  passed: boolean
}

export interface GradeResult {
  /** True when the code ran without raising an error. */
  ok: boolean
  stdout: string
  /** A traceback string when the code crashed or failed to parse. */
  error: string | null
  tests: TestResult[]
  checks: CheckResult[]
}

export interface RunResult {
  stdout: string
  error: string | null
  /** repr() of the function's return value on a sample input, if it could be called. */
  preview: string | null
  /** The sample call that produced the preview (e.g. 'count_vowels("hello")'). */
  call: string | null
}

let pyodidePromise: Promise<PyodideInterface> | null = null

function injectScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[data-pyodide]`
    )
    if (existing) {
      existing.addEventListener("load", () => resolve())
      existing.addEventListener("error", () =>
        reject(new Error("Failed to load Pyodide"))
      )
      return
    }
    const script = document.createElement("script")
    script.src = src
    script.async = true
    script.dataset.pyodide = "true"
    script.addEventListener("load", () => resolve())
    script.addEventListener("error", () =>
      reject(new Error("Failed to load Pyodide"))
    )
    document.head.appendChild(script)
  })
}

/** Loads (once) and returns the Pyodide runtime. */
export function loadPython(): Promise<PyodideInterface> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      if (!window.loadPyodide) {
        await injectScript(`${INDEX_URL}pyodide.js`)
      }
      if (!window.loadPyodide) {
        throw new Error("Pyodide did not register a loader")
      }
      return window.loadPyodide({ indexURL: INDEX_URL })
    })()
  }
  return pyodidePromise
}

// Pyodide is single-threaded — serialise runs so two challenges can't execute
// against the interpreter at the same time.
let queue: Promise<unknown> = Promise.resolve()
function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn)
  queue = run.then(
    () => undefined,
    () => undefined
  )
  return run
}

const GRADE_HARNESS = `
import ast, io, contextlib, traceback, json

def __grade(user_code, tests, func_name, require_docstring):
    out = {"ok": False, "stdout": "", "error": None, "tests": [], "checks": []}
    try:
        tree = ast.parse(user_code)
    except SyntaxError:
        out["error"] = traceback.format_exc()
        return out

    funcs = {n.name: n for n in tree.body if isinstance(n, ast.FunctionDef)}
    checks = [{"label": "Defines a function called " + func_name + "()", "passed": func_name in funcs}]
    if require_docstring:
        has_doc = func_name in funcs and ast.get_docstring(funcs[func_name]) is not None
        checks.append({"label": "The function has a docstring", "passed": has_doc})
    out["checks"] = checks

    ns = {}
    buf = io.StringIO()
    try:
        code_obj = compile(user_code, "solution.py", "exec")
        with contextlib.redirect_stdout(buf):
            exec(code_obj, ns)
    except Exception:
        out["stdout"] = buf.getvalue()
        out["error"] = traceback.format_exc()
        return out

    out["stdout"] = buf.getvalue()
    out["ok"] = True
    for t in tests:
        entry = {"name": t["name"], "call": t["call"], "passed": False,
                 "expected": t["expected"], "got": None, "error": None}
        try:
            got = eval(t["call"], dict(ns))
            expected = eval(t["expected"], {})
            entry["got"] = repr(got)
            entry["expected"] = repr(expected)
            entry["passed"] = got == expected
        except Exception as e:
            entry["error"] = "".join(traceback.format_exception_only(type(e), e)).strip()
        out["tests"].append(entry)
    return out

json.dumps(__grade(USER_CODE, json.loads(TESTS_JSON), FUNC_NAME, REQUIRE_DOCSTRING))
`

const RUN_HARNESS = `
import io, contextlib, traceback, json

def __run(user_code, sample_call):
    buf = io.StringIO()
    err = None
    preview = None
    ns = {}
    try:
        code_obj = compile(user_code, "solution.py", "exec")
        with contextlib.redirect_stdout(buf):
            exec(code_obj, ns)
            if sample_call:
                try:
                    preview = repr(eval(sample_call, dict(ns)))
                except Exception:
                    preview = None
    except Exception:
        err = traceback.format_exc()
    return {"stdout": buf.getvalue(), "error": err, "preview": preview,
            "call": sample_call or None}

json.dumps(__run(USER_CODE, SAMPLE_CALL))
`

/**
 * Runs the student's code and returns whatever it printed (and any error).
 * If `sampleCall` is given and the code defines that function, it's also called
 * once so the student can preview the return value — handy because these
 * challenges define a function that the file itself never calls.
 */
export function runUserCode(
  code: string,
  sampleCall = ""
): Promise<RunResult> {
  return withLock(async () => {
    const py = await loadPython()
    py.globals.set("USER_CODE", code)
    py.globals.set("SAMPLE_CALL", sampleCall)
    const json = (await py.runPythonAsync(RUN_HARNESS)) as string
    return JSON.parse(json) as RunResult
  })
}

/** Runs the code against a challenge's checks and test cases. */
export function gradeChallenge(
  challenge: Challenge,
  code: string
): Promise<GradeResult> {
  return withLock(async () => {
    const py = await loadPython()
    py.globals.set("USER_CODE", code)
    py.globals.set("TESTS_JSON", JSON.stringify(challenge.tests))
    py.globals.set("FUNC_NAME", challenge.functionName)
    py.globals.set("REQUIRE_DOCSTRING", challenge.requireDocstring)
    const json = (await py.runPythonAsync(GRADE_HARNESS)) as string
    return JSON.parse(json) as GradeResult
  })
}

export interface LintIssue {
  /** 1-based line numbers, 0-based columns. */
  line: number
  col: number
  endLine: number
  endCol: number
  severity: "error" | "warning"
  message: string
}

// pyflakes is fetched from PyPI on first lint. If that fails (offline), linting
// falls back to syntax errors only.
let pyflakesPromise: Promise<boolean> | null = null
function loadPyflakes(py: PyodideInterface): Promise<boolean> {
  if (!pyflakesPromise) {
    pyflakesPromise = (async () => {
      try {
        await py.loadPackage("micropip")
        await py.runPythonAsync(
          "import micropip\nawait micropip.install('pyflakes')"
        )
        return true
      } catch {
        return false
      }
    })()
  }
  return pyflakesPromise
}

const LINT_HARNESS = `
import ast, json

def __lint(src, use_pyflakes):
    try:
        tree = compile(src, "solution.py", "exec", ast.PyCF_ONLY_AST)
    except SyntaxError as e:
        line = e.lineno or 1
        col = max((e.offset or 1) - 1, 0)
        end_line = e.end_lineno or line
        end_col = (e.end_offset - 1) if e.end_offset and e.end_offset > 0 else col + 1
        if (end_line, end_col) <= (line, col):
            end_line, end_col = line, col + 1
        return [{"line": line, "col": col, "endLine": end_line, "endCol": end_col,
                 "severity": "error", "message": "SyntaxError: " + (e.msg or "invalid syntax")}]
    if not use_pyflakes:
        return []
    from pyflakes import checker, messages as m
    errors = (m.UndefinedName, m.UndefinedLocal, m.UndefinedExport,
              m.ReturnOutsideFunction, m.YieldOutsideFunction,
              m.ContinueOutsideLoop, m.BreakOutsideLoop,
              m.DuplicateArgument, m.TooManyExpressionsInStarredAssignment)
    lines = src.splitlines()
    out = []
    for msg in checker.Checker(tree, filename="solution.py").messages:
        if isinstance(msg, m.UnusedImport):
            end_col = len(lines[msg.lineno - 1]) if msg.lineno <= len(lines) else msg.col + 1
        else:
            end_col = msg.col + (len(str(msg.message_args[0])) if msg.message_args else 1)
        out.append({"line": msg.lineno, "col": msg.col, "endLine": msg.lineno,
                    "endCol": end_col,
                    "severity": "error" if isinstance(msg, errors) else "warning",
                    "message": msg.message % msg.message_args})
    return out

json.dumps(__lint(USER_CODE, USE_PYFLAKES))
`

/** Static checks: syntax errors, undefined names, unused imports/variables. */
export function lintPython(code: string): Promise<LintIssue[]> {
  return withLock(async () => {
    const py = await loadPython()
    const usePyflakes = await loadPyflakes(py)
    py.globals.set("USER_CODE", code)
    py.globals.set("USE_PYFLAKES", usePyflakes)
    const json = (await py.runPythonAsync(LINT_HARNESS)) as string
    return JSON.parse(json) as LintIssue[]
  })
}

/** A challenge counts as solved when it ran, every check passes, and every test passes. */
export function isSolved(result: GradeResult | null): boolean {
  if (!result || !result.ok) return false
  return (
    result.checks.every((c) => c.passed) &&
    result.tests.length > 0 &&
    result.tests.every((t) => t.passed)
  )
}
