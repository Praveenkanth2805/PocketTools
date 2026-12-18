import { useEffect, useState } from "react";
import { Delete, Keyboard, RotateCcw } from "lucide-react";
import { Panel } from "../../components/layout/Panel";

type Operator = "+" | "-" | "*" | "/";
const calculate = (left: number, right: number, operator: Operator) => {
  if (operator === "+") return left + right;
  if (operator === "-") return left - right;
  if (operator === "*") return left * right;
  return right === 0 ? NaN : left / right;
};
const clean = (value: number) => Number.isFinite(value) ? String(Number(value.toPrecision(12))) : "Error";
const labels: Record<string, string> = { "+": "+", "-": "\u2212", "*": "\u00d7", "/": "\u00f7", sign: "\u00b1" };

export function CalculatorPage() {
  const [display, setDisplay] = useState("0");
  const [previous, setPrevious] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operator | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [expression, setExpression] = useState("");

  const clear = () => {
    setDisplay("0"); setPrevious(null); setOperator(null); setWaiting(false); setExpression("");
  };

  const press = (key: string) => {
    if (/^\d$/.test(key)) {
      if (waiting && previous === null && !operator) setExpression("");
      setDisplay((current) => waiting || current === "0" || current === "Error" ? key : current.length < 16 ? current + key : current);
      setWaiting(false);
      return;
    }
    if (key === ".") {
      if (waiting || display === "Error") { setDisplay("0."); setWaiting(false); }
      else if (!display.includes(".")) setDisplay(`${display}.`);
      return;
    }
    if (key === "AC") { clear(); return; }
    if (key === "backspace") {
      if (!waiting) setDisplay((current) => current.length <= 1 || (current.length === 2 && current.startsWith("-")) ? "0" : current.slice(0, -1));
      return;
    }
    if (key === "sign") { if (display !== "0" && display !== "Error") setDisplay(String(-Number(display))); return; }
    if (key === "%") { setDisplay(clean(Number(display) / 100)); return; }

    if (["+", "-", "*", "/"].includes(key)) {
      if (display === "Error") { clear(); return; }
      const nextOperator = key as Operator;
      const current = Number(display);
      if (previous !== null && operator && !waiting) {
        const result = calculate(previous, current, operator);
        setDisplay(clean(result));
        setPrevious(result);
        setExpression(`${expression} ${display} ${labels[nextOperator]}`.trim());
      } else if (waiting && operator) {
        setExpression((currentExpression) => currentExpression.replace(/[+\u2212\u00d7\u00f7]\s*$/, labels[nextOperator]));
      } else {
        setPrevious(current);
        setExpression(`${display} ${labels[nextOperator]}`);
      }
      setOperator(nextOperator); setWaiting(true);
      return;
    }
    if (key === "=") {
      if (previous === null || !operator) return;
      const result = calculate(previous, Number(display), operator);
      setExpression(`${expression} ${display} =`.trim());
      setDisplay(clean(result)); setPrevious(null); setOperator(null); setWaiting(true);
    }
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key;
      if (/^\d$/.test(key) || key === ".") { press(key); event.preventDefault(); }
      else if (key === "Enter" || key === "=") { press("="); event.preventDefault(); }
      else if (key === "Escape") clear();
      else if (key === "Backspace") { press("backspace"); event.preventDefault(); }
      else if (["+", "-", "*", "/"].includes(key)) { press(key); event.preventDefault(); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const keys = ["AC", "backspace", "%", "/", "7", "8", "9", "*", "4", "5", "6", "-", "1", "2", "3", "+", "sign", "0", ".", "="];
  return (
    <div className="mx-auto max-w-md">
      <Panel>
        <div className="mb-4 rounded-[1.75rem] bg-slate-950 px-5 py-5 text-right text-white shadow-inner sm:px-6 sm:py-6">
          <p className="min-h-7 overflow-x-auto whitespace-nowrap text-sm tabular-nums text-slate-400" aria-live="polite">{expression || "Ready"}</p>
          <p className="mt-3 min-h-14 overflow-x-auto whitespace-nowrap text-5xl font-semibold tabular-nums tracking-tight sm:text-6xl" aria-live="polite">{display}</p>
        </div>
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {keys.map((key) => {
            const isOperator = ["/", "*", "-", "+", "="].includes(key);
            const isUtility = ["AC", "backspace", "%", "sign"].includes(key);
            return <button key={key} type="button" onClick={() => press(key)} aria-label={key === "backspace" ? "Backspace" : labels[key] || key}
              className={`min-h-[clamp(3.5rem,13vw,4.5rem)] touch-manipulation rounded-2xl border border-transparent text-xl font-semibold transition active:scale-[.96] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 sm:rounded-[1.35rem] ${isOperator && key !== "=" ? "bg-amber-500 text-white shadow-sm hover:bg-amber-600" : key === "=" ? "bg-indigo-600 text-white shadow-sm hover:bg-indigo-700" : isUtility ? "bg-slate-200 text-slate-800 hover:bg-slate-300" : "border-slate-100 bg-slate-50 text-slate-900 hover:bg-slate-100"} ${waiting && operator === key ? "ring-2 ring-amber-300 ring-offset-2" : ""} ${key === "0" ? "col-span-2" : ""}`}>
              {key === "backspace" ? <Delete size={20} className="mx-auto" /> : labels[key] || key}
            </button>;
          })}
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-400">
          <span className="flex items-center gap-1.5"><Keyboard size={14} /> Keyboard supported</span>
          <button onClick={clear} className="flex items-center gap-1.5 font-medium hover:text-indigo-600"><RotateCcw size={13} /> Clear</button>
        </div>
      </Panel>
    </div>
  );
}
