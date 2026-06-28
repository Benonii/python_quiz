import { useMemo } from "react"
import CodeMirror from "@uiw/react-codemirror"
import { python } from "@codemirror/lang-python"
import { EditorView } from "@codemirror/view"
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language"
import { tags as t } from "@lezer/highlight"

interface CodeEditorProps {
  value: string
  onChange: (value: string) => void
  editable?: boolean
}

// A dark theme tuned to the app's oklch palette so the editor sits inside the
// same visual world as the rest of the quiz.
const editorTheme = EditorView.theme(
  {
    "&": {
      backgroundColor: "transparent",
      color: "oklch(0.92 0 0)",
      fontSize: "13px",
    },
    ".cm-content": {
      fontFamily:
        '"Roboto Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
      padding: "14px 0",
      caretColor: "oklch(0.66 0.18 256)",
    },
    ".cm-scroller": { lineHeight: "1.7" },
    "&.cm-focused": { outline: "none" },
    ".cm-cursor, .cm-dropCursor": {
      borderLeftColor: "oklch(0.66 0.18 256)",
      borderLeftWidth: "2px",
    },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection":
      {
        backgroundColor: "oklch(0.66 0.18 256 / 0.22)",
      },
    ".cm-gutters": {
      backgroundColor: "transparent",
      color: "oklch(0.45 0 0)",
      border: "none",
      paddingRight: "6px",
    },
    ".cm-activeLine": { backgroundColor: "oklch(1 0 0 / 0.025)" },
    ".cm-activeLineGutter": {
      backgroundColor: "transparent",
      color: "oklch(0.7 0 0)",
    },
    ".cm-lineNumbers .cm-gutterElement": { padding: "0 3px 0 12px" },
    ".cm-matchingBracket, &.cm-focused .cm-matchingBracket": {
      backgroundColor: "oklch(0.66 0.18 256 / 0.2)",
      outline: "1px solid oklch(0.66 0.18 256 / 0.4)",
    },
    ".cm-selectionMatch": { backgroundColor: "oklch(1 0 0 / 0.06)" },
  },
  { dark: true }
)

const highlightStyle = HighlightStyle.define([
  { tag: t.comment, color: "oklch(0.55 0 0)", fontStyle: "italic" },
  { tag: [t.keyword, t.controlKeyword, t.moduleKeyword], color: "oklch(0.72 0.16 290)" },
  { tag: [t.definitionKeyword, t.operatorKeyword], color: "oklch(0.72 0.16 290)" },
  { tag: [t.string, t.special(t.string)], color: "oklch(0.76 0.15 150)" },
  { tag: [t.number, t.bool, t.null], color: "oklch(0.82 0.12 75)" },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "oklch(0.74 0.13 230)" },
  { tag: [t.definition(t.variableName)], color: "oklch(0.92 0 0)" },
  { tag: t.variableName, color: "oklch(0.9 0 0)" },
  { tag: [t.operator, t.punctuation, t.bracket], color: "oklch(0.62 0 0)" },
  { tag: [t.propertyName], color: "oklch(0.74 0.13 230)" },
  { tag: [t.self, t.atom], color: "oklch(0.74 0.12 30)" },
])

export function CodeEditor({ value, onChange, editable = true }: CodeEditorProps) {
  const extensions = useMemo(
    () => [python(), syntaxHighlighting(highlightStyle), EditorView.lineWrapping],
    []
  )

  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      theme={editorTheme}
      extensions={extensions}
      editable={editable}
      basicSetup={{
        lineNumbers: true,
        foldGutter: false,
        highlightActiveLine: true,
        highlightActiveLineGutter: true,
        autocompletion: false,
        searchKeymap: false,
        indentOnInput: true,
        bracketMatching: true,
        closeBrackets: true,
      }}
    />
  )
}
