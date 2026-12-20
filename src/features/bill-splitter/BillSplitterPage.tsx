import { useState } from "react";
import { Check, Copy, Minus, Plus, Receipt, Users } from "lucide-react";
import { Panel } from "../../components/layout/Panel";

const tipOptions = [0, 5, 10, 15, 20];
const currencies = [
  ["INR", "Indian rupee"],
  ["USD", "US dollar"],
  ["EUR", "Euro"],
  ["GBP", "British pound"],
];

export function BillSplitterPage() {
  const [amount, setAmount] = useState("");
  const [tip, setTip] = useState(10);
  const [people, setPeople] = useState(2);
  const [currency, setCurrency] = useState("INR");
  const [copied, setCopied] = useState(false);

  const subtotal = Math.max(0, Number(amount) || 0);
  const tipAmount = subtotal * tip / 100;
  const total = subtotal + tipAmount;
  const perPerson = total / people;
  const formatMoney = (value: number) => new Intl.NumberFormat(undefined, {
    style: "currency", currency, maximumFractionDigits: 2,
  }).format(value);

  const copySplit = async () => {
    const text = `Bill total: ${formatMoney(total)}\n${people} people: ${formatMoney(perPerson)} each (includes ${tip}% tip)`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand("copy");
        area.remove();
        if (!ok) throw new Error("Copy failed");
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <Panel>
        <div className="mb-5 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-fuchsia-50 text-fuchsia-700"><Receipt size={21} /></span>
          <div><h2 className="font-bold">Split a bill</h2><p className="text-xs text-slate-500">Work out a fair share, including the tip.</p></div>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
          <label className="block min-w-0 text-sm font-semibold text-slate-700">Bill amount
            <input type="number" min="0" step="0.01" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" className="mt-2 w-full border px-3 py-3 text-lg tabular-nums" />
          </label>
          <label className="block text-sm font-semibold text-slate-700">Currency
            <select value={currency} onChange={(event) => setCurrency(event.target.value)} className="mt-2 block border px-3 py-3 text-sm">
              {currencies.map(([code]) => <option key={code} value={code}>{code}</option>)}
            </select>
          </label>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between gap-2"><label className="text-sm font-semibold text-slate-700">Tip</label><span className="text-sm font-semibold text-slate-700">{tip}% <span className="font-normal text-slate-500">({formatMoney(tipAmount)})</span></span></div>
          <div className="grid grid-cols-5 gap-2" role="group" aria-label="Choose tip percentage">
            {tipOptions.map((value) => <button key={value} type="button" aria-pressed={tip === value} onClick={() => setTip(value)} className={`min-h-11 rounded-xl border text-sm font-semibold transition ${tip === value ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>{value}%</button>)}
          </div>
          <label className="mt-3 flex items-center gap-3 text-sm text-slate-600">Custom tip
            <input type="number" min="0" max="100" step="1" inputMode="numeric" value={tip} onChange={(event) => setTip(Math.min(100, Math.max(0, Number(event.target.value) || 0)))} className="w-24 border px-3 py-2 text-right" />
            <span>%</span>
          </label>
        </div>

        <div className="mt-5 flex items-center justify-between rounded-2xl border border-slate-200 px-3 py-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700"><Users size={18} className="text-slate-400" /> People</div>
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Remove one person" disabled={people <= 1} onClick={() => setPeople((count) => Math.max(1, count - 1))} className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 disabled:opacity-40"><Minus size={17} /></button>
            <span aria-live="polite" className="min-w-6 text-center text-lg font-bold tabular-nums">{people}</span>
            <button type="button" aria-label="Add one person" onClick={() => setPeople((count) => Math.min(100, count + 1))} className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700"><Plus size={17} /></button>
          </div>
        </div>

        <div className="mt-5 rounded-2xl bg-slate-950 p-5 text-white sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Each person pays</p>
          <p className="mt-2 break-all text-4xl font-bold tabular-nums tracking-tight sm:text-5xl">{formatMoney(perPerson)}</p>
          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-sm">
            <div><p className="text-slate-400">Bill + tip</p><p className="mt-1 font-semibold tabular-nums">{formatMoney(total)}</p></div>
            <div><p className="text-slate-400">Per person</p><p className="mt-1 font-semibold tabular-nums">{people} × {formatMoney(perPerson)}</p></div>
          </div>
        </div>

        <button type="button" onClick={copySplit} className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
          {copied ? <Check size={17} /> : <Copy size={17} />}{copied ? "Split copied" : "Copy split"}
        </button>
      </Panel>
    </div>
  );
}
