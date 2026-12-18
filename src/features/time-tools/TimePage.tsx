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

    timerEnd.current = Date.now() + remaining;
    const id = window.setInterval(() => {
      const next = Math.max(0, timerEnd.current - Date.now());
      setRemaining(next);
      if (next <= 0) setTimerRunning(false);
    }, 16);

    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (!stopwatchRunning) return;

    stopwatchStart.current = Date.now() - elapsedBase.current;
    const id = window.setInterval(() => setElapsed(Date.now() - stopwatchStart.current), 16);

    return () => window.clearInterval(id);
  }, [stopwatchRunning]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="space-y-5">
      <Panel>
        <h2 className="mb-3 font-bold">Countdown Timer</h2>

        <div className="py-4 text-center text-5xl font-bold tabular-nums">
          {formatMs(remaining)}
        </div>

        <label className="block text-sm text-slate-500">
          Duration in seconds (milliseconds supported)
        </label>

        <input
          type="number"
          min="0.001"
          step="0.001"
          value={duration / 1000}
          disabled={timerRunning}
          onChange={(e) => {
            const next = Math.max(1, Math.round((Number(e.target.value) || 0.001) * 1000));
            setDuration(next);
            setRemaining(next);
          }}
          className="mt-2 w-full rounded-xl border p-3"
        />

        <div className="mt-4 flex gap-2">
          <button
            onClick={() => setTimerRunning(!timerRunning)}
            disabled={remaining === 0}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {timerRunning ? <Pause size={16} /> : <Play size={16} />}
            {timerRunning ? "Pause" : "Start"}
          </button>

          <button
            onClick={() => {
              setTimerRunning(false);
              setRemaining(duration);
            }}
            className="flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold"
          >
            <RotateCcw size={16} />
            Reset
          </button>
        </div>
      </Panel>

      <Panel>
        <h2 className="mb-3 font-bold">Stopwatch</h2>

        <p className="py-4 text-center text-4xl font-bold tabular-nums">
          {formatMs(elapsed)}
        </p>

        <div className="flex justify-center gap-2">
          <button
            onClick={() => {
              if (stopwatchRunning) elapsedBase.current = elapsed;
              setStopwatchRunning(!stopwatchRunning);
            }}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white"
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
            className="flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold"
          >
            <RotateCcw size={16} />
            Reset
          </button>
        </div>
      </Panel>

      <Panel>
        <h2 className="mb-2 font-bold">Local Time</h2>
        <p className="text-2xl font-semibold">
          {now.toLocaleTimeString()}
        </p>
        <p className="mt-1 text-sm text-slate-500">
          {now.toLocaleDateString()}
        </p>
      </Panel>
    </div>
  );
}
