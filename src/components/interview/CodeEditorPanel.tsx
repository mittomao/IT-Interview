"use client";

import { useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { java } from "@codemirror/lang-java";
import { sql } from "@codemirror/lang-sql";
import { go } from "@codemirror/lang-go";
import type { CodeLanguage } from "@/types/interview";

const LANGUAGE_OPTIONS: ReadonlyArray<{
  value: CodeLanguage;
  label: string;
}> = [
  { value: "typescript", label: "TypeScript" },
  { value: "javascript", label: "JavaScript" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java" },
  { value: "sql", label: "SQL" },
  { value: "go", label: "Go" },
];

function getLanguageExtension(lang: CodeLanguage) {
  switch (lang) {
    case "typescript":
      return javascript({ typescript: true });
    case "javascript":
      return javascript();
    case "python":
      return python();
    case "java":
      return java();
    case "sql":
      return sql();
    case "go":
      return go();
  }
}

interface CodeEditorPanelProps {
  code: string;
  language: CodeLanguage;
  disabled?: boolean;
  onChangeCode: (value: string) => void;
  onChangeLanguage: (lang: CodeLanguage) => void;
  onClear: () => void;
}

export function CodeEditorPanel({
  code,
  language,
  disabled = false,
  onChangeCode,
  onChangeLanguage,
  onClear,
}: CodeEditorPanelProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-950 dark:border-zinc-800">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-zinc-300">
        <div className="flex items-center gap-2">
          <span className="font-medium text-zinc-200">Code Editor</span>
          <select
            value={language}
            disabled={disabled}
            onChange={(e) => onChangeLanguage(e.target.value as CodeLanguage)}
            className="rounded-md border border-zinc-700 bg-zinc-800 px-2 py-1 text-xs text-zinc-100 outline-none"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          {code.trim().length > 0 && (
            <button
              type="button"
              disabled={disabled}
              onClick={onClear}
              className="text-xs text-zinc-400 hover:text-zinc-200 disabled:opacity-50"
            >
              Xóa code
            </button>
          )}
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            title={expanded ? "Thu gọn" : "Mở rộng"}
            className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200"
          >
            {expanded ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">
              {expanded ? "Thu gọn" : "Mở rộng"}
            </span>
          </button>
        </div>
      </div>

      <CodeMirror
        value={code}
        height={expanded ? "380px" : "210px"}
        theme="dark"
        editable={!disabled}
        extensions={[getLanguageExtension(language)]}
        onChange={(val) => onChangeCode(val)}
        placeholder="// Viết code hoặc câu truy vấn SQL của bạn tại đây (sẽ được gửi kèm câu trả lời)..."
      />
    </div>
  );
}
