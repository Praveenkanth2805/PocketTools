import { useState } from "react";
import { Copy, RefreshCw } from "lucide-react";
import { Panel } from "../../components/layout/Panel";

export function PasswordPage() {
  const [length, setLength] = useState(16);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [password, setPassword] = useState("");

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
      <h2 className="mb-4 font-bold">Password settings</h2>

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

      <div className="grid grid-cols-2 gap-3 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} />
          Uppercase
        </label>

        <label className="flex items-center gap-2">
          <input type="checkbox" checked={lower} onChange={(e) => setLower(e.target.checked)} />
          Lowercase
        </label>

        <label className="flex items-center gap-2">
          <input type="checkbox" checked={numbers} onChange={(e) => setNumbers(e.target.checked)} />
          Numbers
        </label>

        <label className="flex items-center gap-2">
          <input type="checkbox" checked={symbols} onChange={(e) => setSymbols(e.target.checked)} />
          Symbols
        </label>
      </div>

      <button
        onClick={generate}
        className="mt-5 flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white"
      >
        <RefreshCw size={16} />
        Generate Password
      </button>

      {password && (
        <div className="mt-5 break-all rounded-xl bg-slate-100 p-4 font-mono text-sm">
          {password}

          <button
            onClick={() => navigator.clipboard.writeText(password)}
            className="mt-3 flex items-center gap-2 font-sans text-sm font-semibold text-indigo-600"
          >
            <Copy size={16} />
            Copy password
          </button>
        </div>
      )}

      <p className="mt-4 text-xs text-slate-500">
        Passwords are generated locally and are not automatically saved.
      </p>
    </Panel>
  );
}