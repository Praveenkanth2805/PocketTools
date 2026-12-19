
import { useCallback, useEffect, useState } from "react";
import { Delete } from "lucide-react";
import { Panel } from "../../components/layout/Panel";

type Operator = "+" | "-" | "*" | "/";

const calculate = (a: number, b: number, op: Operator) => {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return b === 0 ? NaN : a / b;
  }
};

const clean = (value: number) =>
  Number.isFinite(value) ? String(Number(value.toPrecision(12))) : "Error";

const labels: Record<string, string> = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷",
  sign: "±"
};

const keys = [
  "AC", "sign", "%", "/",
  "7", "8", "9", "*",
  "4", "5", "6", "-",
  "1", "2", "3", "+",
  "0", ".", "backspace", "="
];

export function CalculatorPage() {
  const [display, setDisplay] = useState("0");
  const [previous, setPrevious] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operator | null>(null);
  const [waiting, setWaiting] = useState(false);
  const [expression, setExpression] = useState("");
  const [lastOperation, setLastOperation] = useState<{
    operator: Operator;
    value: number;
  } | null>(null);

  const clear = useCallback(() => {
    setDisplay("0");
    setPrevious(null);
    setOperator(null);
    setWaiting(false);
    setExpression("");
    setLastOperation(null);
  }, []);

  const press = useCallback((key: string) => {
    if (/^\d$/.test(key)) {
      setDisplay((current) =>
        waiting || current === "0" || current === "Error"
          ? key
          : current.length < 16 ? current + key : current
      );
      setWaiting(false);
      setLastOperation(null);
      return;
    }

    if (key === ".") {
      if (waiting || display === "Error") {
        setDisplay("0.");
        setWaiting(false);
      } else if (!display.includes(".")) {
        setDisplay(`${display}.`);
      }
      setLastOperation(null);
      return;
    }

    if (key === "AC") {
      clear();
      return;
    }

    if (key === "backspace") {
      if (!waiting) {
        setDisplay((current) =>
          current === "Error" || current.length <= 1 ||
          (current.length === 2 && current.startsWith("-"))
            ? "0"
            : current.slice(0, -1)
        );
      }
      return;
    }

    if (key === "sign") {
      if (display !== "0" && display !== "Error") {
        setDisplay(String(-Number(display)));
      }
      return;
    }

    if (key === "%") {
      if (display !== "Error") {
        setDisplay(clean(Number(display) / 100));
        setWaiting(false);
      }
      setLastOperation(null);
      return;
    }

    if (["+", "-", "*", "/"].includes(key)) {
      if (display === "Error") {
        clear();
        return;
      }

      const nextOperator = key as Operator;
      const current = Number(display);

      if (previous !== null && operator && !waiting) {
        const result = calculate(previous, current, operator);
        const resultDisplay = clean(result);

        setDisplay(resultDisplay);
        setPrevious(Number.isFinite(result) ? result : null);
        setExpression(`${resultDisplay} ${labels[nextOperator]}`);
      } else if (waiting && operator) {
        setExpression((currentExpression) =>
          currentExpression.replace(/[+\u2212×÷]\s*$/, labels[nextOperator])
        );
      } else {
        setPrevious(current);
        setExpression(`${display} ${labels[nextOperator]}`);
      }

      setOperator(nextOperator);
      setWaiting(true);
      setLastOperation(null);
      return;
    }

    if (key === "=") {
      if (previous !== null && operator) {
        const current = Number(display);
        const result = calculate(previous, current, operator);

        setExpression(`${previous} ${labels[operator]} ${display} =`);
        setDisplay(clean(result));
        setLastOperation({ operator, value: current });
        setPrevious(null);
        setOperator(null);
        setWaiting(true);
      } else if (lastOperation && display !== "Error") {
        const result = calculate(
          Number(display),
          lastOperation.value,
          lastOperation.operator
        );

        setExpression(
          `${display} ${labels[lastOperation.operator]} ${lastOperation.value} =`
        );
        setDisplay(clean(result));
        setWaiting(true);
      }
    }
  }, [display, previous, operator, waiting, lastOperation, clear]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key;

      if (/^\d$/.test(key) || key === ".") {
        press(key);
        event.preventDefault();
      } else if (key === "Enter" || key === "=") {
        press("=");
        event.preventDefault();
      } else if (key === "Escape") {
        clear();
      } else if (key === "Backspace") {
        press("backspace");
        event.preventDefault();
      } else if (["+", "-", "*", "/"].includes(key)) {
        press(key);
        event.preventDefault();
      } else if (key === "%") {
        press("%");
        event.preventDefault();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [press, clear]);

  return (
    <div className="mx-auto w-full max-w-[420px]">
      <Panel>
        <div className="overflow-hidden rounded-[28px] bg-[#111827] px-6 pb-7 pt-8 text-white shadow-xl sm:px-7">
          <div className="min-h-8 overflow-x-auto whitespace-nowrap text-right text-base tabular-nums text-slate-400">
            {expression}
          </div>

          <div
            aria-live="polite"
            className="mt-5 min-h-[76px] overflow-x-auto whitespace-nowrap text-right text-5xl font-medium tracking-tight tabular-nums sm:text-6xl"
          >
            {display}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-4 gap-3 sm:gap-3.5">
          {keys.map((key) => {
            const isOperator = ["/", "*", "-", "+"].includes(key);
            const isUtility = ["AC", "sign", "%", "backspace"].includes(key);
            const active = waiting && operator === key;

            return (
              <button
                key={key}
                type="button"
                onClick={() => press(key)}
                aria-label={key === "backspace" ? "Delete last digit" : labels[key] || key}
                className={`flex aspect-square items-center justify-center rounded-[22px] text-xl font-semibold transition-all duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 ${
                  key === "="
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-700"
                    : isOperator
                      ? active
                        ? "bg-indigo-700 text-white ring-2 ring-indigo-300"
                        : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                      : isUtility
                        ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        : "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/80 hover:bg-slate-50"
                }`}
              >
                {key === "backspace" ? <Delete size={22} /> : labels[key] || key}
              </button>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
