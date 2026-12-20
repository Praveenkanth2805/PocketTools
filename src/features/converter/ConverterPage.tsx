import { useState } from "react";
import { ArrowLeftRight, Ruler } from "lucide-react";
import { Panel } from "../../components/layout/Panel";

const units: Record<string, Record<string, number>> = {
  length: {
    meter: 1,
    kilometer: 1000,
    centimeter: 0.01,
    mile: 1609.344,
    foot: 0.3048,
    inch: 0.0254,
  },
  weight: {
    kilogram: 1,
    gram: 0.001,
    pound: 0.45359237,
    ounce: 0.0283495,
  },
  volume: {
    liter: 1,
    milliliter: 0.001,
    gallon: 3.78541,
  },
  speed: {
    "m/s": 1,
    "km/h": 0.277778,
    mph: 0.44704,
  },
};

export function ConverterPage() {
  const [category, setCategory] = useState("length");
  const [value, setValue] = useState("1");
  const [from, setFrom] = useState("meter");
  const [to, setTo] = useState("kilometer");

  const options = Object.keys(units[category] || units.length);

  const result =
    category === "temperature"
      ? from === "C" && to === "F"
        ? Number(value) * 9 / 5 + 32
        : from === "F" && to === "C"
          ? (Number(value) - 32) * 5 / 9
          : Number(value)
      : Number(value) *
        (units[category]?.[from] ?? 1) /
        (units[category]?.[to] ?? 1);

  const changeCategory = (next: string) => {
    setCategory(next);

    const available = Object.keys(units[next] || units.length);

    setFrom(next === "temperature" ? "C" : available[0]);
    setTo(next === "temperature" ? "F" : available[1]);
  };

  return (
    <Panel>
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600"><Ruler size={21} /></span>
        <div><h2 className="font-bold">Unit converter</h2><p className="text-xs text-slate-500">Convert common units instantly.</p></div>
      </div>
      <label className="mb-2 block text-sm font-semibold">
        Category
      </label>

      <select
        value={category}
        onChange={(e) => changeCategory(e.target.value)}
        className="mb-5 w-full border p-3 text-sm"
      >
        <option value="length">Length</option>
        <option value="weight">Weight</option>
        <option value="volume">Volume</option>
        <option value="speed">Speed</option>
        <option value="temperature">Temperature</option>
      </select>

      <label className="mb-2 block text-sm font-semibold">
        Value
      </label>

      <input
        type="number"
        inputMode="decimal"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="mb-4 w-full border p-3 text-lg font-semibold tabular-nums"
      />

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <select
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          aria-label="Convert from"
          className="min-w-0 border p-3 text-sm"
        >
          {(category === "temperature" ? ["C", "F"] : options).map((unit) => (
            <option key={unit}>{unit}</option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => {
            setFrom(to);
            setTo(from);
          }}
          aria-label="Swap units"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-indigo-600"
        >
          <ArrowLeftRight size={17} />
        </button>

        <select
          value={to}
          onChange={(e) => setTo(e.target.value)}
          aria-label="Convert to"
          className="min-w-0 border p-3 text-sm"
        >
          {(category === "temperature" ? ["C", "F"] : options).map((unit) => (
            <option key={unit}>{unit}</option>
          ))}
        </select>
      </div>

      <div className="mt-5 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4">
        <p className="text-xs font-semibold text-indigo-600">RESULT</p>

        <p className="mt-1 break-all text-2xl font-bold text-indigo-900">
          {value.trim() !== "" && Number.isFinite(result)
            ? Number(result.toFixed(6))
            : "Invalid value"}{" "}
          <span className="text-sm">{to}</span>
        </p>
      </div>
    </Panel>
  );
}
