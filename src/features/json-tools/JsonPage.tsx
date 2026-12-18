import { useState } from "react";
import { Braces, Check, Copy, Minimize2, WandSparkles } from "lucide-react";
import { Panel } from "../../components/layout/Panel";

export function JsonPage() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const convert = (compact: boolean) => {
    try {
      const parsed: unknown = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, compact ? undefined : 2));
      setError("");
      setCopied(false);
    } catch (caught) {
      setOutput("");
      setError(caught instanceof Error ? caught.message : "Invalid JSON.");
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setError("Clipboard access is unavailable in this browser.");
    }
  };

  return (
    <div className="space-y-4">
      <Panel>
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-700"><Braces size={21} /></span>
          <div><h2 className="font-bold">Format and validate JSON</h2><p className="text-xs text-slate-500">JSON is processed locally in your browser.</p></div>
        </div>
        <textarea value={input} onChange={(event) => { setInput(event.target.value); setError(""); setOutput(""); }} placeholder={'Paste JSON here...\n{"name":"PocketTools"}'} aria-label="JSON input" spellCheck={false} className="min-h-52 w-full resize-y border p-3 font-mono text-sm leading-6" />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button onClick={() => convert(false)} disabled={!input.trim()} className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-45"><WandSparkles size={17} /> Format</button>
          <button onClick={() => convert(true)} disabled={!input.trim()} className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-45"><Minimize2 size={17} /> Minify</button>
        </div>
        {error && <p role="alert" className="mt-3 rounded-xl border border-rose-100 bg-rose-50 px-3 py-2.5 text-sm text-rose-700">{error}</p>}
      </Panel>

      {output && <Panel>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-bold">Result</h2>
          <button onClick={copy} className="flex items-center gap-2 rounded-xl bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100">{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? "Copied" : "Copy"}</button>
        </div>
        <pre className="max-h-[55vh] overflow-auto rounded-xl bg-slate-950 p-4 text-sm leading-6 text-slate-100"><code>{output}</code></pre>
      </Panel>}
    </div>
  );
}
