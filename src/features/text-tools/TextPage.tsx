
import { useEffect, useMemo, useState } from "react";
import {
  AlignLeft,
  ArrowDownAZ,
  ArrowLeftRight,
  Check,
  Clock3,
  Copy,
  Download,
  Eraser,
  FileText,
  Hash,
  ListFilter,
  RotateCcw,
  Sparkles,
  Type,
  WholeWord,
  X,
} from "lucide-react";
import { Panel } from "../../components/layout/Panel";

type Action =
  | "upper"
  | "lower"
  | "title"
  | "sentence"
  | "reverse"
  | "trim"
  | "sort"
  | "unique"
  | "slug"
  | "blank"
  | "reverseLines"
  | "numberLines";

type ActionItem = {
  label: string;
  key: Action;
  icon: typeof Type;
};

const actions: { title: string; items: ActionItem[] }[] = [
  {
    title: "Case conversion",
    items: [
      { label: "UPPERCASE", key: "upper", icon: Type },
      { label: "lowercase", key: "lower", icon: Type },
      { label: "Title Case", key: "title", icon: WholeWord },
      { label: "Sentence case", key: "sentence", icon: AlignLeft },
    ],
  },
  {
    title: "Text formatting",
    items: [
      { label: "Reverse text", key: "reverse", icon: ArrowLeftRight },
      { label: "Clean spacing", key: "trim", icon: AlignLeft },
      { label: "Remove blank lines", key: "blank", icon: Eraser },
      { label: "Create slug", key: "slug", icon: Hash },
    ],
  },
  {
    title: "Line operations",
    items: [
      { label: "Sort lines A–Z", key: "sort", icon: ArrowDownAZ },
      { label: "Remove duplicates", key: "unique", icon: ListFilter },
      { label: "Reverse lines", key: "reverseLines", icon: ArrowLeftRight },
      { label: "Number lines", key: "numberLines", icon: Hash },
    ],
  },
];

function splitGraphemes(value: string) {
  if (typeof Intl.Segmenter !== "undefined") {
    return Array.from(
      new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(value),
      ({ segment }) => segment
    );
  }

  return Array.from(value);
}

function transformText(value: string, action: Action): string {
  switch (action) {
    case "upper":
      return value.toLocaleUpperCase();

    case "lower":
      return value.toLocaleLowerCase();

    case "title":
      return value
        .toLocaleLowerCase()
        .replace(/(^|[\s-])(\p{L})/gu, (_, boundary, letter) =>
          boundary + letter.toLocaleUpperCase()
        );

    case "sentence":
      return value
        .toLocaleLowerCase()
        .replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (_, boundary, letter) =>
          boundary + letter.toLocaleUpperCase()
        );

    case "reverse":
      return splitGraphemes(value).reverse().join("");

    case "trim":
      return value
        .split("\n")
        .map((line) => line.replace(/[\t ]+/g, " ").trim())
        .join("\n")
        .trim();

    case "sort":
      return value
        .split(/\r?\n/)
        .filter((line) => line.trim())
        .sort((a, b) => a.localeCompare(b))
        .join("\n");

    case "unique":
      return Array.from(
        new Set(value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean))
      ).join("\n");

    case "slug":
      return value
        .normalize("NFD")
        .replace(/(\p{Script=Latin})\p{M}+/gu, "$1")
        .toLocaleLowerCase()
        .trim()
        .replace(/[^\p{L}\p{N}]+/gu, "-")
        .replace(/^-+|-+$/g, "");

    case "blank":
      return value
        .split(/\r?\n/)
        .filter((line) => line.trim())
        .join("\n");

    case "reverseLines":
      return value.split(/\r?\n/).reverse().join("\n");

    case "numberLines":
      return value
        .split(/\r?\n/)
        .map((line, index) => `${index + 1}. ${line}`)
        .join("\n");
  }
}

export function TextPage() {
  const [text, setText] = useState("");
  const [output, setOutput] = useState("");
  const [hasOutput, setHasOutput] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeAction, setActiveAction] = useState<Action | null>(null);

  useEffect(() => {
    if (!copied) return;

    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const stats = useMemo(() => {
    const words = text.trim() ? text.trim().split(/\s+/u).length : 0;
    const characters = splitGraphemes(text).length;
    const withoutSpaces = splitGraphemes(text.replace(/\s/gu, "")).length;
    const lines = text ? text.split(/\r\n|\r|\n/).length : 0;
    const paragraphs = text.trim()
      ? text.trim().split(/\n\s*\n/).filter(Boolean).length
      : 0;
    const readingTime = words === 0 ? 0 : Math.ceil(words / 200);

    return {
      words,
      characters,
      withoutSpaces,
      lines,
      paragraphs,
      readingTime,
    };
  }, [text]);

  const runAction = (action: Action) => {
    setOutput(transformText(text, action));
    setActiveAction(action);
    setHasOutput(true);
    setCopied(false);
  };

  const copyText = async (value: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const area = document.createElement("textarea");
        area.value = value;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();

        const success = document.execCommand("copy");
        area.remove();

        if (!success) throw new Error("Copy failed");
      }

      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const downloadText = () => {
    const blob = new Blob([output], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "pockettools-text.txt";
    link.click();

    URL.revokeObjectURL(url);
  };

  const clearAll = () => {
    setText("");
    setOutput("");
    setHasOutput(false);
    setActiveAction(null);
    setCopied(false);
  };

  const useResult = () => {
    setText(output);
    setOutput("");
    setHasOutput(false);
    setActiveAction(null);
    setCopied(false);
  };

  return (
    <div className="space-y-5">
      <Panel>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700">
              <Type size={21} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Text Toolkit</h2>
              <p className="text-xs text-slate-500">
                Transform, format and analyze your text.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={clearAll}
            disabled={!text && !hasOutput}
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
          >
            <Eraser size={15} />
            Clear all
          </button>
        </div>

        <div className="mb-2 flex items-center justify-between">
          <label htmlFor="text-input" className="text-sm font-semibold text-slate-700">
            Your text
          </label>
          <button
            type="button"
            onClick={() => copyText(text)}
            disabled={!text}
            className="flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600 disabled:opacity-40"
          >
            <Copy size={13} />
            Copy input
          </button>
        </div>

        <textarea
          id="text-input"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setHasOutput(false);
            setActiveAction(null);
            setCopied(false);
          }}
          placeholder="Type or paste your text here..."
          aria-label="Text to transform"
          spellCheck={false}
          className="min-h-48 w-full resize-y rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-sm leading-7 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
        />

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: "Words", value: stats.words, icon: WholeWord },
            { label: "Characters", value: stats.characters, icon: Type },
            { label: "No spaces", value: stats.withoutSpaces, icon: Hash },
            { label: "Lines", value: stats.lines, icon: AlignLeft },
            { label: "Paragraphs", value: stats.paragraphs, icon: FileText },
            { label: "Reading time", value: `${stats.readingTime} min`, icon: Clock3 },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-xl border border-slate-100 bg-white p-3">
              <div className="mb-1 flex items-center gap-1.5 text-slate-400">
                <Icon size={13} />
                <span className="text-[10px] font-medium">{label}</span>
              </div>
              <p className="text-lg font-bold tabular-nums text-slate-800">{value}</p>
            </div>
          ))}
        </div>
      </Panel>

      <Panel>
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Sparkles size={19} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Text transformations</h2>
            <p className="text-xs text-slate-500">
              Choose an operation to transform your text.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {actions.map((group) => (
            <div key={group.title}>
              <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                {group.title}
              </h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {group.items.map(({ label, key, icon: Icon }) => {
                  const active = activeAction === key && hasOutput;

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => runAction(key)}
                      className={`flex min-h-12 items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition active:scale-[.98] ${
                        active
                          ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:bg-indigo-50/60 hover:text-indigo-700"
                      }`}
                    >
                      <Icon size={16} className="shrink-0" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Panel>

      {hasOutput && (
        <Panel>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-slate-900">Result</h2>
                <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">
                  Ready
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {activeAction
                  ? actions.flatMap((group) => group.items).find((item) => item.key === activeAction)?.label
                  : "Transformed text"}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setHasOutput(false);
                setOutput("");
                setActiveAction(null);
              }}
              aria-label="Close result"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={17} />
            </button>
          </div>

          <textarea
            value={output}
            onChange={(event) => {
              setOutput(event.target.value);
              setCopied(false);
            }}
            aria-label="Transformed result"
            spellCheck={false}
            className="min-h-40 w-full resize-y rounded-xl border border-indigo-100 bg-indigo-50/30 p-4 text-sm leading-7 text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
          />

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => copyText(output)}
              disabled={!output}
              className="flex min-h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? "Copied!" : "Copy result"}
            </button>

            <button
              type="button"
              onClick={downloadText}
              className="flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <Download size={15} />
              Download TXT
            </button>

            <button
              type="button"
              onClick={useResult}
              className="flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <RotateCcw size={15} />
              Use as input
            </button>
          </div>
        </Panel>
      )}

      <p className="text-center text-xs text-slate-400">
        <Sparkles size={12} className="mr-1 inline" />
        All text processing happens locally in your browser.
      </p>
    </div>
  );
}
