import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Panel } from "../../components/layout/Panel";

const formatMs = (milliseconds: number) => {
  const safe = Math.max(0, milliseconds);
  const mins = Math.floor(safe / 60000).toString().padStart(2, "0");
  const secs = Math.floor((safe % 60000) / 1000).toString().padStart(2, "0");
  const ms = Math.floor(safe % 1000).toString().padStart(3, "0");
  return `${mins}:${secs}.${ms}`;
};

export function TimePage() {
  const [duration, setDuration] = useState(60000);
  const [durationInput, setDurationInput] = useState("60");
  const [remaining, setRemaining] = useState(60000);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerEnd = useRef(0);
  const [elapsed, setElapsed] = useState(0);
  const stopwatchStart = useRef(0);
  const elapsedBase = useRef(0);
  const [stopwatchRunning, setStopwatchRunning] = useState(false);

  const [now, setNow] = useState(new Date());

  useEffect(() => {
    if (!timerRunning) return;

    const id = window.setInterval(() => {
      const next = Math.max(0, timerEnd.current - Date.now());
      setRemaining(next);
      if (next <= 0) setTimerRunning(false);
    }, 16);

    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (!stopwatchRunning) return;

    const id = window.setInterval(() => setElapsed(Date.now() - stopwatchStart.current), 16);

    return () => window.clearInterval(id);
  }, [stopwatchRunning]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Panel>
        <div className="mb-2 flex items-center justify-between"><h2 className="font-bold">Countdown timer</h2><span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700">MS</span></div>

        <div className="py-5 text-center text-4xl font-bold tabular-nums tracking-tight sm:text-5xl">
          {formatMs(remaining)}
        </div>

        <label className="block text-xs font-medium text-slate-500">
          Duration in seconds (3 decimal places)
        </label>

        <input
          type="number"
          inputMode="decimal"
          min="0.001"
          step="0.001"
          value={durationInput}
          disabled={timerRunning}
          onChange={(e) => {
              const raw = e.target.value;
              setDurationInput(raw);
              const seconds = Number(raw);
              if (raw.trim() && Number.isFinite(seconds) && seconds > 0) {
                const next = Math.max(1, Math.round(seconds * 1000));
                setDuration(next);
                setRemaining(next);
              }
          }}
          className="mt-2 w-full border p-3 tabular-nums"
        />

        <div className="mt-4 flex gap-2">
          <button
            onClick={() => {
              if (!timerRunning) {
                timerEnd.current = Date.now() + remaining;
              }
              setTimerRunning(!timerRunning);
            }}
            disabled={remaining === 0 || !Number.isFinite(Number(durationInput)) || Number(durationInput) <= 0}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
          >
            {timerRunning ? <Pause size={16} /> : <Play size={16} />}
            {timerRunning ? "Pause" : "Start"}
          </button>

          <button
            onClick={() => {
              setTimerRunning(false);
              setRemaining(duration);
            }}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold transition hover:bg-slate-50"
          >
            <RotateCcw size={16} />
            Reset
          </button>
        </div>
      </Panel>

      <Panel>
        <div className="mb-2 flex items-center justify-between"><h2 className="font-bold">Stopwatch</h2><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">MS</span></div>

        <p className="py-5 text-center text-4xl font-bold tabular-nums tracking-tight">
          {formatMs(elapsed)}
        </p>

        <div className="flex justify-center gap-2">
          <button
            onClick={() => {
              if (stopwatchRunning) {
                elapsedBase.current = elapsed;
              } else {
                stopwatchStart.current = Date.now() - elapsedBase.current;
              }
              setStopwatchRunning(!stopwatchRunning);
            }}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            {stopwatchRunning ? <Pause size={16} /> : <Play size={16} />}
            {stopwatchRunning ? "Pause" : "Start"}
          </button>

          <button
            onClick={() => {
              setStopwatchRunning(false);
              elapsedBase.current = 0;
              setElapsed(0);
            }}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold transition hover:bg-slate-50"
          >
            <RotateCcw size={16} />
            Reset
          </button>
        </div>
      </Panel>

      <div className="sm:col-span-2"><Panel>
        <div className="flex items-center justify-between gap-3">
          <div><h2 className="font-bold">Local time</h2><p className="mt-1 text-sm text-slate-500">{now.toLocaleDateString()}</p></div>
          <p className="text-xl font-semibold tabular-nums sm:text-2xl">{now.toLocaleTimeString()}</p>
        </div>
      </Panel></div>
    </div>
  );
}
