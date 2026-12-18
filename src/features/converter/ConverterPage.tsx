import { useState } from "react";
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
      <label className="mb-2 block text-sm font-semibold">
        Category
      </label>

      <select
        value={category}
        onChange={(e) => changeCategory(e.target.value)}
        className="mb-4 w-full rounded-xl border p-3 text-sm"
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
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="mb-4 w-full rounded-xl border p-3 text-sm"
      />

      <div className="grid grid-cols-2 gap-3">
        <select
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className="min-w-0 rounded-xl border p-3 text-sm"
        >
          {(category === "temperature" ? ["C", "F"] : options).map((unit) => (
            <option key={unit}>{unit}</option>
          ))}
        </select>

        <select
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="min-w-0 rounded-xl border p-3 text-sm"
        >
          {(category === "temperature" ? ["C", "F"] : options).map((unit) => (
            <option key={unit}>{unit}</option>
          ))}
        </select>
      </div>

      <div className="mt-5 rounded-xl bg-indigo-50 p-4">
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