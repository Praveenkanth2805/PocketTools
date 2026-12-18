import { useMemo, useState } from "react";
import { Check, Copy, Eraser, Type } from "lucide-react";
import { Panel } from "../../components/layout/Panel";

type Action = "upper" | "lower" | "title" | "sentence" | "reverse" | "trim" | "sort" | "unique" | "slug";

function splitGraphemes(text: string) {
  if (typeof Intl.Segmenter === "undefined") return Array.from(text);
  return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text), ({ segment }) => segment);
}

const actions: { label: string; key: Action }[] = [
  { label: "UPPERCASE", key: "upper" },
  { label: "lowercase", key: "lower" },
  { label: "Title Case", key: "title" },
  { label: "Sentence case", key: "sentence" },
  { label: "Reverse", key: "reverse" },
  { label: "Clean spacing", key: "trim" },
  { label: "Sort lines", key: "sort" },
  { label: "Remove duplicate lines", key: "unique" },
  { label: "Create slug", key: "slug" },
];

function transformText(text: string, action: Action) {
  switch (action) {
    case "upper": return text.toLocaleUpperCase();
    case "lower": return text.toLocaleLowerCase();
    case "title": return text.toLocaleLowerCase().replace(/(^|\s)\p{L}/gu, (letter) => letter.toLocaleUpperCase());
    case "sentence": return text.toLocaleLowerCase().replace(/(^|[.!?]\s+)(\p{L})/gu, (_match, boundary: string, letter: string) => boundary + letter.toLocaleUpperCase());
    case "reverse": return splitGraphemes(text).reverse().join("");
    case "trim": return text.split("\n").map((line) => line.replace(/[\t ]+/g, " ").trim()).join("\n").trim();
    case "sort": return text.split("\n").filter((line) => line.trim()).sort((a, b) => a.localeCompare(b)).join("\n");
    case "unique": return Array.from(new Set(text.split("\n").map((line) => line.trim()).filter(Boolean))).join("\n");
    case "slug": return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
  }
}

export function TextPage() {
  const [text, setText] = useState("");
  const [output, setOutput] = useState("");
  const [hasOutput, setHasOutput] = useState(false);
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    const words = text.trim() ? text.trim().split(/\s+/u).length : 0;
    const graphemes = splitGraphemes(text).length;
    return { words, graphemes, lines: text ? text.split("\n").length : 0 };
  }, [text]);

  const copyOutput = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-4">
      <Panel>
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 text-cyan-700"><Type size={20} /></span>
          <div><h2 className="font-bold">Transform text</h2><p className="text-xs text-slate-500">Formatting and analysis happen on your device.</p></div>
        </div>
        <textarea
          value={text}
          onChange={(event) => { setText(event.target.value); setHasOutput(false); setCopied(false); }}
          placeholder="Type or paste your text here..."
          aria-label="Text to transform"
          className="min-h-40 w-full resize-y border p-3 text-sm leading-6"
        />
        <div className="my-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
          <span>{stats.words} words</span><span aria-hidden="true">&middot;</span>
          <span>{stats.graphemes} characters</span><span aria-hidden="true">&middot;</span>
          <span>{stats.lines} lines</span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {actions.map(({ label, key }) => (
            <button key={key} type="button" onClick={() => { setOutput(transformText(text, key)); setHasOutput(true); setCopied(false); }}
              className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 active:scale-[.98]">
              {label}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => { setText(""); setOutput(""); setHasOutput(false); }} className="mt-3 flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100">
          <Eraser size={15} /> Clear text
        </button>
      </Panel>

      {hasOutput && <Panel>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-bold">Result</h2>
          <button type="button" onClick={copyOutput} disabled={!output} className="flex items-center gap-2 rounded-xl bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-50">
            {copied ? <Check size={16} /> : <Copy size={16} />}{copied ? "Copied" : "Copy"}
          </button>
        </div>
        <textarea readOnly value={output} aria-label="Transformed result" className="min-h-32 w-full resize-y border bg-slate-50 p-3 text-sm leading-6" />
      </Panel>}
    </div>
  );
}
