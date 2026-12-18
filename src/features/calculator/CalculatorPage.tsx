import { useState } from "react";
import { Panel } from "../../components/layout/Panel";

export function CalculatorPage() {
  const [display, setDisplay] = useState("0");
  const [previous, setPrevious] = useState<number | null>(null);
  const [operator, setOperator] = useState("");
  const [fresh, setFresh] = useState(false);

  const press = (key: string) => {
    if (key === "AC") {
      setDisplay("0");
      setPrevious(null);
      setOperator("");
      setFresh(false);
      return;
    }

    if (["+", "-", "×", "÷"].includes(key)) {
      setPrevious(Number(display));
      setOperator(key);
      setFresh(true);
      return;
    }

    if (key === "=") {
      if (previous === null || !operator) return;

      const current = Number(display);
      const result =
        operator === "+" ? previous + current
        : operator === "-" ? previous - current
        : operator === "×" ? previous * current
        : current === 0 ? NaN : previous / current;

      setDisplay(
        String(Number.isFinite(result) ? Number(result.toFixed(10)) : "Error")
      );

      setPrevious(null);
      setOperator("");
      setFresh(true);
      return;
    }

    if (key === "%") {
      setDisplay(String(Number(display) / 100));
      return;
    }

    if (key === "±") {
      setDisplay(String(Number(display) * -1));
      return;
    }

    if (key === ".") {
      if (!display.includes(".")) setDisplay(display + ".");
      return;
    }

    setDisplay(
      fresh || display === "0" || display === "Error"
        ? key
        : display + key
    );

    setFresh(false);
  };

  const keys = [
    "AC", "±", "%", "÷",
    "7", "8", "9", "×",
    "4", "5", "6", "-",
    "1", "2", "3", "+",
    "0", ".", "=",
  ];

  return (
    <Panel>
      <div className="mb-4 break-all rounded-xl bg-slate-100 p-5 text-right text-3xl font-semibold tabular-nums">
        {display}
      </div>

      <div className="grid grid-cols-4 gap-2">
        {keys.map((key) => (
          <button
            key={key}
            onClick={() => press(key)}
            className={`min-h-14 rounded-xl text-lg font-semibold ${
              ["÷", "×", "-", "+", "="].includes(key)
                ? "bg-indigo-600 text-white"
                : key === "AC"
                  ? "bg-rose-100 text-rose-700"
                  : "bg-slate-100 hover:bg-slate-200"
            } ${key === "0" ? "col-span-2" : ""}`}
          >
            {key}
          </button>
        ))}
      </div>
    </Panel>
  );
}