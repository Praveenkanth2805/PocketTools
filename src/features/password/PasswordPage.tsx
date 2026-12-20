import { useState } from "react";
import { Check, Copy, LockKeyhole, RefreshCw } from "lucide-react";
import { Panel } from "../../components/layout/Panel";

export function PasswordPage() {
  const [length, setLength] = useState(16);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);

  const generate = () => {
    let chars = "";

    if (upper) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (lower) chars += "abcdefghijklmnopqrstuvwxyz";
    if (numbers) chars += "0123456789";
    if (symbols) chars += "!@#$%^&*()-_=+[]{}";

    if (!chars) return;

    const random = new Uint32Array(length);
    crypto.getRandomValues(random);

    setPassword(
      Array.from(random, (n) => chars[n % chars.length]).join("")
    );
  };

  return (
    <Panel>
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600"><LockKeyhole size={21} /></span>
        <div><h2 className="font-bold">Create a password</h2><p className="text-xs text-slate-500">Choose what to include.</p></div>
      </div>

      <label className="mb-2 block text-sm">
        Length: {length}
      </label>

      <input
        type="range"
        min="6"
        max="64"
        value={length}
        onChange={(e) => setLength(Number(e.target.value))}
        className="mb-4 w-full"
      />

      <div className="grid grid-cols-2 gap-2 text-sm">
        <label className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3">
          <input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} />
          Uppercase
        </label>

        <label className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3">
          <input type="checkbox" checked={lower} onChange={(e) => setLower(e.target.checked)} />
          Lowercase
        </label>

        <label className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3">
          <input type="checkbox" checked={numbers} onChange={(e) => setNumbers(e.target.checked)} />
          Numbers
        </label>

        <label className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3">
          <input type="checkbox" checked={symbols} onChange={(e) => setSymbols(e.target.checked)} />
          Symbols
        </label>
      </div>

      <button
        onClick={generate}
        disabled={!upper && !lower && !numbers && !symbols}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <RefreshCw size={16} />
        Generate Password
      </button>

      {password && (
        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="break-all font-mono text-base leading-7 text-slate-900">{password}</p>

          <button
            onClick={async () => {
              try {
                if (navigator.clipboard?.writeText) {
                  await navigator.clipboard.writeText(password);
                } else {
                  const area = document.createElement("textarea");
                  area.value = password;
                  area.style.position = "fixed";
                  area.style.opacity = "0";
                  document.body.appendChild(area);
                  area.select();
                  const ok = document.execCommand("copy");
                  area.remove();
                  if (!ok) throw new Error("Copy failed");
                }
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1600);
              } catch {
                setCopied(false);
              }
            }}
            className="mt-3 flex items-center gap-2 rounded-lg bg-white px-3 py-2 font-sans text-sm font-semibold text-indigo-600 shadow-sm"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? "Copied" : "Copy password"}
          </button>
        </div>
      )}

      <p className="mt-4 text-xs text-slate-500">
        Passwords are generated locally and are not automatically saved.
      </p>
    </Panel>
  );
}
