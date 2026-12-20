import { useCallback, useEffect, useRef, useState } from "react";
import {
  Crosshair,
  Gauge,
  Lock,
  LockOpen,
  RotateCcw,
  Smartphone,
} from "lucide-react";
import { Panel } from "../../components/layout/Panel";

type LevelMode = "surface" | "horizontal" | "vertical";
type SensorStatus =
  | "idle"
  | "needs-permission"
  | "active"
  | "unavailable"
  | "denied";

interface OrientationEventWithPermission extends DeviceOrientationEvent {
  requestPermission?: () => Promise<"granted" | "denied">;
}

interface OrientationEventConstructorWithPermission {
  new (
    type: string,
    eventInitDict?: DeviceOrientationEventInit,
  ): DeviceOrientationEvent;
  requestPermission?: () => Promise<"granted" | "denied">;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function getOrientationConstructor():
  | OrientationEventConstructorWithPermission
  | undefined {
  if (typeof window === "undefined") return undefined;
  return (
    window as unknown as {
      DeviceOrientationEvent?: OrientationEventConstructorWithPermission;
    }
  ).DeviceOrientationEvent;
}

export function SpiritLevelPage() {
  const [mode, setMode] = useState<LevelMode>("surface");
  const [status, setStatus] = useState<SensorStatus>("idle");
  const [rawBeta, setRawBeta] = useState(0);
  const [rawGamma, setRawGamma] = useState(0);
  const [offsetBeta, setOffsetBeta] = useState(0);
  const [offsetGamma, setOffsetGamma] = useState(0);
  const [frozen, setFrozen] = useState(false);

  const smoothBetaRef = useRef(0);
  const smoothGammaRef = useRef(0);
  const frozenRef = useRef(false);
  const wasLevelRef = useRef(false);
  const receivedDataRef = useRef(false);

  frozenRef.current = frozen;

  const startListening = useCallback(() => {
    setStatus("active");
    receivedDataRef.current = false;
  }, []);

  const requestSensorPermission = useCallback(async () => {
    const OrientationCtor = getOrientationConstructor();
    if (!OrientationCtor) {
      setStatus("unavailable");
      return;
    }

    if (typeof OrientationCtor.requestPermission === "function") {
      try {
        const permission = await OrientationCtor.requestPermission();
        if (permission === "granted") {
          startListening();
        } else {
          setStatus("denied");
        }
      } catch {
        setStatus("denied");
      }
      return;
    }

    startListening();
  }, [startListening]);

  useEffect(() => {
    const OrientationCtor = getOrientationConstructor();
    if (!OrientationCtor) {
      setStatus("unavailable");
      return;
    }

    if (typeof OrientationCtor.requestPermission === "function") {
      setStatus("needs-permission");
      return;
    }

    startListening();
  }, [startListening]);

  useEffect(() => {
    if (status !== "active") return;

    const handleOrientation = (event: OrientationEventWithPermission) => {
      if (event.beta === null && event.gamma === null) return;

      receivedDataRef.current = true;
      if (frozenRef.current) return;

      const nextBeta = clamp(event.beta ?? 0, -90, 90);
      const nextGamma = clamp(event.gamma ?? 0, -90, 90);

      // Low-pass filter for smooth bubble movement.
      const alpha = 0.25;
      smoothBetaRef.current += (nextBeta - smoothBetaRef.current) * alpha;
      smoothGammaRef.current += (nextGamma - smoothGammaRef.current) * alpha;

      setRawBeta(smoothBetaRef.current);
      setRawGamma(smoothGammaRef.current);
    };

    window.addEventListener("deviceorientation", handleOrientation, true);

    const timeout = window.setTimeout(() => {
      if (!receivedDataRef.current) {
        setStatus("unavailable");
      }
    }, 2500);

    return () => {
      window.removeEventListener("deviceorientation", handleOrientation, true);
      window.clearTimeout(timeout);
    };
  }, [status]);

  const pitch = clamp(rawBeta - offsetBeta, -90, 90);
  const roll = clamp(rawGamma - offsetGamma, -90, 90);

  const isLevel =
    mode === "horizontal"
      ? Math.abs(roll) <= 1.0
      : mode === "vertical"
        ? Math.abs(pitch) <= 1.0
        : Math.hypot(pitch, roll) <= 1.0;

  useEffect(() => {
    if (status === "active" && isLevel && !wasLevelRef.current && !frozen) {
      navigator.vibrate?.(15);
    }
    wasLevelRef.current = isLevel;
  }, [isLevel, status, frozen]);

  const calibrateZero = () => {
    setOffsetBeta(rawBeta);
    setOffsetGamma(rawGamma);
  };

  const resetCalibration = () => {
    setOffsetBeta(0);
    setOffsetGamma(0);
  };

  const hasCalibration =
    Math.abs(offsetBeta) > 0.05 || Math.abs(offsetGamma) > 0.05;

  // Map angle [-45°, +45°] to bubble displacement within tube/circle.
  const bullseyeMaxOffset = 36; // percentage radius from center
  const rawX = (roll / 45) * bullseyeMaxOffset;
  const rawY = (pitch / 45) * bullseyeMaxOffset;
  const dist = Math.hypot(rawX, rawY);
  const bubbleScale = dist > bullseyeMaxOffset ? bullseyeMaxOffset / dist : 1;
  const bullseyeX = rawX * bubbleScale;
  const bullseyeY = rawY * bubbleScale;

  const horizontalOffset = clamp((roll / 45) * 40, -40, 40);
  const verticalOffset = clamp((pitch / 45) * 40, -40, 40);

  const displayAngle =
    mode === "horizontal"
      ? roll
      : mode === "vertical"
        ? pitch
        : Math.hypot(pitch, roll);

  return (
    <div className="space-y-4 sm:space-y-5">
      <Panel>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-lime-50 text-lime-700 dark:bg-lime-500/20 dark:text-lime-300">
              <Gauge size={21} />
            </span>
            <div>
              <h2 className="font-bold text-slate-900 dark:text-white">
                Digital Spirit Level
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Place your device flat or along an edge to measure tilt.
              </p>
            </div>
          </div>

          {status === "active" && (
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                isLevel
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {isLevel ? "Level" : "Adjusting"}
            </span>
          )}
        </div>

        <div
          className="mb-5 grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800"
          role="tablist"
          aria-label="Level mode"
        >
          {(
            [
              { id: "surface", label: "Surface" },
              { id: "horizontal", label: "Horizontal" },
              { id: "vertical", label: "Vertical" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={mode === item.id}
              onClick={() => setMode(item.id)}
              className={`rounded-lg py-2 text-xs font-semibold transition sm:text-sm ${
                mode === item.id
                  ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-300"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {status === "needs-permission" && (
          <div className="mb-5 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4 text-center dark:border-indigo-500/30 dark:bg-indigo-500/15">
            <Smartphone
              size={26}
              className="mx-auto mb-2 text-indigo-600 dark:text-indigo-300"
            />
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Enable motion sensors
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Allow orientation access so the bubble level can respond to your
              device tilt.
            </p>
            <button
              type="button"
              onClick={() => void requestSensorPermission()}
              className="mt-3 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Allow sensor access
            </button>
          </div>
        )}

        {(status === "denied" || status === "unavailable") && (
          <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-center dark:border-amber-500/30 dark:bg-amber-500/15">
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-200">
              {status === "denied"
                ? "Motion sensor access denied"
                : "Orientation sensor not detected"}
            </p>
            <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">
              {status === "denied"
                ? "Enable motion & orientation permissions in your browser or device settings, then try again."
                : "This device or browser does not report tilt data. Try opening PocketTools on a phone or tablet."}
            </p>
            <button
              type="button"
              onClick={() => void requestSensorPermission()}
              className="mt-3 rounded-xl border border-amber-300 bg-white px-4 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 dark:border-amber-500/40 dark:bg-slate-900 dark:text-amber-200 dark:hover:bg-slate-800"
            >
              Retry
            </button>
          </div>
        )}

        <div className="flex flex-col items-center justify-center py-4">
          {mode === "surface" && (
            <div
              className={`relative flex aspect-square w-56 max-w-full items-center justify-center rounded-full border-4 transition-colors sm:w-68 ${
                isLevel
                  ? "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-500/15"
                  : "border-slate-300 bg-slate-100/80 dark:border-slate-700 dark:bg-slate-800/80"
              }`}
            >
              {/* Concentric rings and crosshairs */}
              <div className="pointer-events-none absolute inset-6 rounded-full border border-dashed border-slate-300 dark:border-slate-600" />
              <div className="pointer-events-none absolute inset-14 rounded-full border border-dashed border-slate-300 dark:border-slate-600" />
              <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-slate-300/80 dark:bg-slate-600/80" />
              <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-slate-300/80 dark:bg-slate-600/80" />
              <div
                className={`pointer-events-none absolute h-14 w-14 rounded-full border-2 ${
                  isLevel
                    ? "border-emerald-600 dark:border-emerald-400"
                    : "border-slate-400 dark:border-slate-500"
                }`}
              />

              {/* Bubble */}
              <div
                className={`h-11 w-11 rounded-full shadow-lg transition-colors ${
                  isLevel
                    ? "bg-emerald-500 shadow-emerald-500/40"
                    : "bg-indigo-600 shadow-indigo-600/40"
                }`}
                style={{
                  transform: `translate(${bullseyeX * 2.2}px, ${bullseyeY * 2.2}px)`,
                  transition: "transform 80ms linear",
                }}
              >
                <div className="ml-2 mt-2 h-3 w-3 rounded-full bg-white/60" />
              </div>
            </div>
          )}

          {mode === "horizontal" && (
            <div className="w-full max-w-md py-8">
              <div
                className={`relative mx-auto flex h-16 w-full items-center justify-center rounded-full border-4 transition-colors ${
                  isLevel
                    ? "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-500/15"
                    : "border-slate-300 bg-slate-100/80 dark:border-slate-700 dark:bg-slate-800/80"
                }`}
              >
                {/* Center guide lines */}
                <div className="pointer-events-none absolute inset-y-0 left-1/2 w-14 -translate-x-1/2 border-x-2 border-slate-400 dark:border-slate-500" />
                <div
                  className={`h-11 w-11 rounded-full shadow-lg transition-colors ${
                    isLevel
                      ? "bg-emerald-500 shadow-emerald-500/40"
                      : "bg-indigo-600 shadow-indigo-600/40"
                  }`}
                  style={{
                    transform: `translateX(${horizontalOffset * 3.1}px)`,
                    transition: "transform 80ms linear",
                  }}
                >
                  <div className="ml-2 mt-2 h-3 w-3 rounded-full bg-white/60" />
                </div>
              </div>
            </div>
          )}

          {mode === "vertical" && (
            <div className="flex justify-center py-2">
              <div
                className={`relative flex h-64 w-16 items-center justify-center rounded-full border-4 transition-colors ${
                  isLevel
                    ? "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-500/15"
                    : "border-slate-300 bg-slate-100/80 dark:border-slate-700 dark:bg-slate-800/80"
                }`}
              >
                <div className="pointer-events-none absolute inset-x-0 top-1/2 h-14 -translate-y-1/2 border-y-2 border-slate-400 dark:border-slate-500" />
                <div
                  className={`h-11 w-11 rounded-full shadow-lg transition-colors ${
                    isLevel
                      ? "bg-emerald-500 shadow-emerald-500/40"
                      : "bg-indigo-600 shadow-indigo-600/40"
                  }`}
                  style={{
                    transform: `translateY(${verticalOffset * 2.3}px)`,
                    transition: "transform 80ms linear",
                  }}
                >
                  <div className="ml-2 mt-2 h-3 w-3 rounded-full bg-white/60" />
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 text-center">
            <p
              className={`text-4xl font-bold tabular-nums tracking-tight sm:text-5xl ${
                isLevel
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-slate-900 dark:text-white"
              }`}
            >
              {displayAngle.toFixed(1)}°
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              {mode === "surface"
                ? `Pitch (Y): ${pitch.toFixed(1)}° · Roll (X): ${roll.toFixed(1)}°`
                : mode === "horizontal"
                  ? "Horizontal tilt (X-axis)"
                  : "Vertical tilt (Y-axis)"}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => setFrozen((prev) => !prev)}
            className={`flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition sm:text-sm ${
              frozen
                ? "border-indigo-600 bg-indigo-600 text-white"
                : "border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            }`}
          >
            {frozen ? <Lock size={16} /> : <LockOpen size={16} />}
            {frozen ? "Held" : "Hold"}
          </button>

          <button
            type="button"
            onClick={calibrateZero}
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 sm:text-sm"
          >
            <Crosshair size={16} />
            Set zero
          </button>

          <button
            type="button"
            onClick={resetCalibration}
            disabled={!hasCalibration}
            className="col-span-2 flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 sm:col-span-1 sm:text-sm"
          >
            <RotateCcw size={16} />
            Reset zero
          </button>
        </div>

        {hasCalibration && (
          <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
            Zero offset active (Pitch {offsetBeta.toFixed(1)}°, Roll{" "}
            {offsetGamma.toFixed(1)}°)
          </p>
        )}
      </Panel>
    </div>
  );
}
