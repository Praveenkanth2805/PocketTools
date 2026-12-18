import { useState } from "react";
import { DownloadCloud, RefreshCw } from "lucide-react";
import { Panel } from "../../components/layout/Panel";

const APP_VERSION = "1.0.2";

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
      const response = await fetch(`/version.json?t=${Date.now()}`, { cache: "no-store" });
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
    <div className="space-y-5">
      <Panel>
        <div className="flex items-center gap-4">
          <img src="/icon/pockettools.svg" alt="PocketTools" className="h-16 w-16 rounded-2xl object-cover" />
          <div><h2 className="text-xl font-bold">PocketTools</h2><p className="text-sm text-slate-500">Version {APP_VERSION}</p></div>
        </div>
        <p className="mt-5 text-sm leading-6 text-slate-600">A collection of simple, useful tools for everyday tasks.</p>
      </Panel>

      <Panel>
        <h2 className="font-bold">App updates</h2>
        <p className="mt-1 text-sm text-slate-500">Check whether a newer PocketTools release is available.</p>
        {state === "current" && <p className="mt-3 text-sm font-medium text-emerald-700">You’re up to date.</p>}
        {state === "available" && <p className="mt-3 text-sm font-medium text-indigo-700">Version {latest} is available.</p>}
        {state === "error" && <p className="mt-3 text-sm text-rose-600">Couldn’t check for updates. Please try again.</p>}
        <button onClick={state === "available" ? () => window.location.reload() : checkForUpdates} disabled={state === "checking"} className="mt-4 flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60">
          {state === "available" ? <DownloadCloud size={17} /> : <RefreshCw size={17} />}
          {state === "checking" ? "Checking…" : state === "available" ? "Update now" : "Check for updates"}
        </button>
      </Panel>

      <p className="pb-3 text-center text-xs text-slate-400">© {new Date().getFullYear()} PocketTools. Created by Praveenkanth G.</p>
    </div>
  );
}
