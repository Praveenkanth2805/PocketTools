import { useState } from "react";
import { Copy } from "lucide-react";
import { Panel } from "../../components/layout/Panel";

export function TextPage() {
  const [text, setText] = useState("");
  const [output, setOutput] = useState("");

  const transform = (action: string) => {
    if (action === "upper") setOutput(text.toUpperCase());
    if (action === "lower") setOutput(text.toLowerCase());
    if (action === "reverse") setOutput(text.split("").reverse().join(""));
    if (action === "trim") setOutput(text.replace(/\s+/g, " ").trim());
    if (action === "sort") {
      setOutput(
        text.split("\n").sort((a, b) => a.localeCompare(b)).join("\n")
      );
    }
    if (action === "duplicate") {
      setOutput([...new Set(text.split("\n"))].join("\n"));
    }
  };

  const actions = [
    ["Uppercase", "upper"],
    ["Lowercase", "lower"],
    ["Reverse", "reverse"],
    ["Clean spaces", "trim"],
    ["Sort lines", "sort"],
    ["Remove duplicates", "duplicate"],
  ];

  return (
    <Panel>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Enter or paste your text..."
        className="min-h-40 w-full rounded-xl border p-3 text-sm"
      />

      <div className="my-3 flex flex-wrap gap-2 text-xs text-slate-500">
        <span>{text.trim() ? text.trim().split(/\s+/).length : 0} words</span>
        <span>•</span>
        <span>{text.length} characters</span>
        <span>•</span>
        <span>{text.split("\n").length} lines</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {actions.map(([label, action]) => (
          <button
            key={action}
            onClick={() => transform(action)}
            className="rounded-lg border px-3 py-2 text-xs font-semibold hover:bg-slate-50"
          >
            {label}
          </button>
        ))}
      </div>

      {output && (
        <div className="mt-5">
          <h3 className="mb-2 text-sm font-bold">Result</h3>

          <textarea
            readOnly
            value={output}
            className="min-h-32 w-full rounded-xl border bg-slate-50 p-3 text-sm"
          />

          <button
            onClick={() => navigator.clipboard.writeText(output)}
            className="mt-2 flex items-center gap-2 text-sm font-semibold text-indigo-600"
          >
            <Copy size={16} />
            Copy result
          </button>
        </div>
      )}
    </Panel>
  );
}