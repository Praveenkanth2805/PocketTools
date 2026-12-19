
import { useState } from "react";
import { DownloadCloud, RefreshCw, CheckCircle2, Info } from "lucide-react";
import { Panel } from "../../components/layout/Panel";

const APP_VERSION = "1.0.3";

function compareVersions(left: string, right: string) {
  const leftParts = left.split(".").map(Number);
  const rightParts = right.split(".").map(Number);

  for (let index = 0; index < Math.max(leftParts.length, rightParts.length); index += 1) {
    const difference = (leftParts[index] || 0) - (rightParts[index] || 0);
    if (difference !== 0) return difference;
  }

  return 0;
}

export function AboutPage() {
  const [state, setState] = useState("idle");
  const [latest, setLatest] = useState(APP_VERSION);

  const checkForUpdates = async () => {
    setState("checking");

    try {
      const response = await fetch(`/version.json?t=${Date.now()}`, {
        cache: "no-store",
      });

      if (!response.ok) throw new Error("Version check failed");

      const data: { version?: string } = await response.json();
      if (!data.version) throw new Error("Version is missing");

      setLatest(data.version);
      setState(compareVersions(data.version, APP_VERSION) > 0 ? "available" : "current");
    } catch {
      setState("error");
    }
  };

  return (
    <div className="space-y-3 sm:space-y-5">
      <Panel>
        <div className="flex items-center gap-3 sm:gap-4">
          <img
            src="/icon/pockettools.svg"
            alt="PocketTools"
            className="h-12 w-12 rounded-xl object-cover sm:h-16 sm:w-16 sm:rounded-2xl"
          />
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
              PocketTools
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
              Version {APP_VERSION}
            </p>
          </div>
        </div>

        <p className="mt-3 text-xs leading-5 text-slate-600 sm:mt-5 sm:text-sm sm:leading-6">
          A collection of simple, useful tools for everyday tasks.
        </p>
      </Panel>

      <Panel>
        <div className="flex items-center gap-2">
          <RefreshCw size={17} className="text-indigo-600" />
          <h2 className="text-sm font-bold text-slate-900 sm:text-base">
            App updates
          </h2>
        </div>

        <p className="mt-1.5 text-xs leading-5 text-slate-500 sm:text-sm">
          Check whether a newer PocketTools release is available.
        </p>

        {state === "current" && (
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-700 sm:text-sm">
            <CheckCircle2 size={16} />
            You’re up to date.
          </div>
        )}

        {state === "available" && (
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2.5 text-xs font-medium text-indigo-700 sm:text-sm">
            <Info size={16} />
            Version {latest} is available.
          </div>
        )}

        {state === "error" && (
          <p className="mt-3 text-xs text-rose-600 sm:text-sm">
            Couldn’t check for updates. Please try again.
          </p>
        )}

        <button
          onClick={state === "available" ? () => window.location.reload() : checkForUpdates}
          disabled={state === "checking"}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-60 sm:mt-4 sm:w-auto sm:py-3 sm:text-sm"
        >
          {state === "available" ? (
            <DownloadCloud size={16} />
          ) : (
            <RefreshCw size={16} className={state === "checking" ? "animate-spin" : ""} />
          )}
          {state === "checking"
            ? "Checking…"
            : state === "available"
              ? "Update now"
              : "Check for updates"}
        </button>
      </Panel>

      <p className="pb-2 text-center text-[10px] text-slate-400 sm:pb-3 sm:text-xs">
        © {new Date().getFullYear()} PocketTools. Created by Praveenkanth G.
      </p>
    </div>
  );
}
