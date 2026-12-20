import { useCallback, useEffect, useRef, useState } from "react";
import { Compass, Info, Smartphone } from "lucide-react";
import { Panel } from "../../components/layout/Panel";

type SensorStatus =
  | "idle"
  | "needs-permission"
  | "active"
  | "unavailable"
  | "denied";

interface CompassOrientationEvent extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
}

interface OrientationEventConstructorWithPermission {
  new (
    type: string,
    eventInitDict?: DeviceOrientationEventInit,
  ): DeviceOrientationEvent;
  requestPermission?: () => Promise<"granted" | "denied">;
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

function normalizeAngle(angle: number) {
  return ((angle % 360) + 360) % 360;
}

function getCardinalDirection(degrees: number) {
  const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const index = Math.round(normalizeAngle(degrees) / 45) % 8;
  return directions[index];
}

function getDirectionLabel(code: string) {
  const labels: Record<string, string> = {
    N: "North",
    NE: "North-East",
    E: "East",
    SE: "South-East",
    S: "South",
    SW: "South-West",
    W: "West",
    NW: "North-West",
  };
  return labels[code] ?? code;
}

const MAJOR_TICKS = Array.from({ length: 12 }, (_, index) => index * 30);
const MINOR_TICKS = Array.from({ length: 72 }, (_, index) => index * 5).filter(
  (deg) => deg % 30 !== 0,
);

export function CompassPage() {
  const [status, setStatus] = useState<SensorStatus>("idle");
  const [heading, setHeading] = useState(0);
  const [dialRotation, setDialRotation] = useState(0);
  const [isAbsolute, setIsAbsolute] = useState(false);

  const smoothRotationRef = useRef<number | null>(null);
  const receivedDataRef = useRef(false);
  const usingAbsoluteRef = useRef(false);

  const startListening = useCallback(() => {
    setStatus("active");
    receivedDataRef.current = false;
    usingAbsoluteRef.current = false;
    smoothRotationRef.current = null;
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

    const applyHeading = (nextHeading: number, absolute: boolean) => {
      receivedDataRef.current = true;
      setIsAbsolute(absolute);

      const normalized = normalizeAngle(nextHeading);
      const targetRotation = -normalized;

      if (smoothRotationRef.current === null) {
        smoothRotationRef.current = targetRotation;
      } else {
        // Shortest-angle delta avoids jumping across 359° <-> 0°.
        let delta = targetRotation - smoothRotationRef.current;
        delta = ((delta + 540) % 360) - 180;
        smoothRotationRef.current += delta * 0.25;
      }

      setHeading(normalizeAngle(-smoothRotationRef.current));
      setDialRotation(smoothRotationRef.current);
    };

    const handleAbsolute = (event: CompassOrientationEvent) => {
      if (event.alpha === null) return;
      usingAbsoluteRef.current = true;
      const computed = normalizeAngle(360 - event.alpha);
      applyHeading(computed, true);
    };

    const handleOrientation = (event: CompassOrientationEvent) => {
      if (typeof event.webkitCompassHeading === "number") {
        applyHeading(event.webkitCompassHeading, true);
        return;
      }

      if (usingAbsoluteRef.current) return;
      if (event.alpha === null) return;

      const computed = normalizeAngle(360 - event.alpha);
      applyHeading(computed, Boolean(event.absolute));
    };

    window.addEventListener(
      "deviceorientationabsolute" as keyof WindowEventMap,
      handleAbsolute as EventListener,
      true,
    );
    window.addEventListener("deviceorientation", handleOrientation, true);

    const timeout = window.setTimeout(() => {
      if (!receivedDataRef.current) {
        setStatus("unavailable");
      }
    }, 2500);

    return () => {
      window.removeEventListener(
        "deviceorientationabsolute" as keyof WindowEventMap,
        handleAbsolute as EventListener,
        true,
      );
      window.removeEventListener("deviceorientation", handleOrientation, true);
      window.clearTimeout(timeout);
    };
  }, [status]);

  const roundedHeading = Math.round(heading) % 360;
  const cardinal = getCardinalDirection(roundedHeading);
  const fullDirection = getDirectionLabel(cardinal);

  return (
    <div className="space-y-4 sm:space-y-5">
      <Panel>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300">
              <Compass size={21} />
            </span>
            <div>
              <h2 className="font-bold text-slate-900 dark:text-white">
                Digital Compass
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hold your device flat and rotate to find your direction.
              </p>
            </div>
          </div>

          {status === "active" && (
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                isAbsolute
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                  : "bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
              }`}
            >
              {isAbsolute ? "Magnetic North" : "Relative"}
            </span>
          )}
        </div>

        {status === "needs-permission" && (
          <div className="mb-5 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4 text-center dark:border-indigo-500/30 dark:bg-indigo-500/15">
            <Smartphone
              size={26}
              className="mx-auto mb-2 text-indigo-600 dark:text-indigo-300"
            />
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Enable compass sensor
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              Allow orientation access so the compass can track your heading.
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
                ? "Compass access denied"
                : "Compass sensor not detected"}
            </p>
            <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">
              {status === "denied"
                ? "Enable motion & orientation permissions in your browser or device settings, then try again."
                : "This device or browser does not report compass heading data. Try opening PocketTools on a phone with a magnetometer."}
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

        <div className="flex flex-col items-center py-3">
          {/* Fixed heading pointer */}
          <div className="mb-1 flex flex-col items-center" aria-hidden="true">
            <div className="h-0 w-0 border-x-[8px] border-t-[12px] border-x-transparent border-t-rose-500" />
          </div>

          <div className="relative aspect-square w-56 max-w-full sm:w-72">
            <svg
              viewBox="0 0 260 260"
              className="h-full w-full"
              style={{
                transform: `rotate(${dialRotation}deg)`,
                transition: "transform 80ms linear",
              }}
              aria-hidden="true"
            >
              {/* Outer ring */}
              <circle
                cx="130"
                cy="130"
                r="122"
                className="fill-slate-50 stroke-slate-200 dark:fill-slate-800/80 dark:stroke-slate-700"
                strokeWidth="4"
              />
              <circle
                cx="130"
                cy="130"
                r="102"
                className="fill-none stroke-slate-200/80 dark:stroke-slate-700/80"
                strokeWidth="1.5"
              />

              {/* Minor ticks */}
              {MINOR_TICKS.map((deg) => (
                <line
                  key={deg}
                  x1="130"
                  y1="14"
                  x2="130"
                  y2="21"
                  transform={`rotate(${deg} 130 130)`}
                  className="stroke-slate-300 dark:stroke-slate-600"
                  strokeWidth="1.5"
                />
              ))}

              {/* Major ticks */}
              {MAJOR_TICKS.map((deg) => (
                <line
                  key={deg}
                  x1="130"
                  y1="12"
                  x2="130"
                  y2="26"
                  transform={`rotate(${deg} 130 130)`}
                  className={
                    deg === 0
                      ? "stroke-rose-500"
                      : "stroke-slate-500 dark:stroke-slate-400"
                  }
                  strokeWidth={deg % 90 === 0 ? "3" : "2"}
                  strokeLinecap="round"
                />
              ))}

              {/* Cardinal labels */}
              <text
                x="130"
                y="49"
                textAnchor="middle"
                className="fill-rose-500 text-[20px] font-bold"
              >
                N
              </text>
              <text
                x="213"
                y="137"
                textAnchor="middle"
                className="fill-slate-700 text-[18px] font-bold dark:fill-slate-200"
              >
                E
              </text>
              <text
                x="130"
                y="224"
                textAnchor="middle"
                className="fill-slate-700 text-[18px] font-bold dark:fill-slate-200"
              >
                S
              </text>
              <text
                x="47"
                y="137"
                textAnchor="middle"
                className="fill-slate-700 text-[18px] font-bold dark:fill-slate-200"
              >
                W
              </text>

              {/* Center needle */}
              <polygon points="130,68 122,130 138,130" className="fill-rose-500" />
              <polygon
                points="130,192 122,130 138,130"
                className="fill-slate-400 dark:fill-slate-500"
              />
              <circle
                cx="130"
                cy="130"
                r="8"
                className="fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-600"
                strokeWidth="2.5"
              />
            </svg>
          </div>

          <div className="mt-5 text-center">
            <p className="text-5xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-white">
              {roundedHeading}°
            </p>
            <p className="mt-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400">
              {cardinal} · {fullDirection}
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-slate-50 p-3.5 text-xs leading-5 text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
          <Info size={16} className="mt-0.5 shrink-0 text-slate-400" />
          <p>
            If readings seem inaccurate, move your phone in a gentle figure-8
            motion away from magnets and metal cases to calibrate the
            magnetometer.
          </p>
        </div>
      </Panel>
    </div>
  );
}
