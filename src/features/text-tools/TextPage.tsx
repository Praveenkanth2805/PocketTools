import { useState } from "react";
import { Copy, Type } from "lucide-react";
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
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700"><Type size={20} /></span>
        <div><h2 className="font-bold">Transform text</h2><p className="text-xs text-slate-500">Your text stays on this device.</p></div>
      </div>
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
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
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
