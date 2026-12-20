import { useState } from "react";
import { Capacitor } from "@capacitor/core";
import { Download, RefreshCw, Smartphone, X } from "lucide-react";
import { useUpdates } from "../../app/updates";

export function UpdatePrompt() {
  const {
    otaUpdate,
    apkUpdate,
    installing,
    pending,
    installOta,
    downloadApk,
  } = useUpdates();
  const [dismissed, setDismissed] = useState(false);

  const visible =
    Capacitor.isNativePlatform() &&
    !dismissed &&
    Boolean(otaUpdate || apkUpdate || pending);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 px-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl dark:border dark:border-slate-800 dark:bg-slate-900"
      >
        <button
          onClick={() => setDismissed(true)}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-full p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X size={18} />
        </button>

        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
          {pending ? <RefreshCw size={27} /> : <Download size={27} />}
        </div>

        <h2 className="text-center text-xl font-bold text-slate-900 dark:text-white">
          {pending ? "Update ready" : "Update available"}
        </h2>

        <p className="mt-2 text-center text-sm leading-6 text-slate-500 dark:text-slate-400">
          {pending
            ? "OTA update downloaded. Restart PocketTools to apply it."
            : "A newer version of PocketTools is available."}
        </p>

        {!pending && (
          <div className="mt-5 space-y-3">
            {otaUpdate && (
              <button
                onClick={() => void installOta()}
                disabled={installing}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
              >
                <Download size={17} />
                {installing
                  ? "Downloading OTA..."
                  : `Install OTA ${otaUpdate.version}`}
              </button>
            )}

            {apkUpdate && (
              <button
                onClick={() => void downloadApk()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 active:bg-blue-800"
              >
                <Smartphone size={17} />
                Download APK {apkUpdate.version}
              </button>
            )}
          </div>
        )}

        <button
          onClick={() => setDismissed(true)}
          disabled={installing}
          className="mt-3 w-full rounded-xl px-4 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-50 disabled:opacity-60 dark:text-slate-400 dark:hover:bg-slate-800"
        >
          {pending ? "Close and restart later" : "Later"}
        </button>
      </div>
    </div>
  );
}
