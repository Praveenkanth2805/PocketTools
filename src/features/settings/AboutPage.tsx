import {
  CheckCircle2,
  DownloadCloud,
  Info,
  RefreshCw,
  Smartphone,
} from "lucide-react";
import { useUpdates } from "../../app/updates";
import { Panel } from "../../components/layout/Panel";
import { APP_VERSION } from "../../config/app";

export function AboutPage() {
  const {
    status,
    otaUpdate,
    apkUpdate,
    webUpdateVersion,
    hasUpdate,
    installing,
    pending,
    error,
    checkUpdates,
    installOta,
    downloadApk,
    refreshWeb,
  } = useUpdates();

  return (
    <div className="space-y-3 sm:space-y-5">
      <Panel>
        <div className="flex items-center gap-3.5 sm:gap-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white! shadow-sm ring-1 ring-slate-200/70 dark:ring-slate-700 sm:h-20 sm:w-20">
            <img
              src="/icon/image.png"
              alt="PocketTools"
              className="h-full w-full scale-[1.32] object-contain"
            />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white sm:text-xl">
              PocketTools
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
              Version {APP_VERSION}
            </p>
          </div>
        </div>

        <p className="mt-3 text-xs leading-5 text-slate-600 dark:text-slate-300 sm:mt-5 sm:text-sm sm:leading-6">
          A collection of simple, useful tools for everyday tasks.
        </p>
      </Panel>

      <Panel>
        <div className="flex items-center gap-2">
          <RefreshCw size={17} className="text-indigo-600 dark:text-indigo-400" />
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white sm:text-base">
            App updates
            {hasUpdate && (
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
            )}
          </h2>
        </div>

        <p className="mt-1.5 text-xs leading-5 text-slate-500 dark:text-slate-400 sm:text-sm">
          Check whether a newer PocketTools release is available.
        </p>

        {status === "current" && !hasUpdate && (
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 sm:text-sm">
            <CheckCircle2 size={16} />
            You’re up to date.
          </div>
        )}

        {hasUpdate && !pending && !installing && (
          <div className="mt-3 space-y-2">
            {otaUpdate && (
              <div className="flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2.5 text-xs font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300 sm:text-sm">
                <Info size={16} />
                OTA update {otaUpdate.version} is available.
              </div>
            )}
            {apkUpdate && (
              <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2.5 text-xs font-medium text-blue-700 dark:bg-blue-500/15 dark:text-blue-300 sm:text-sm">
                <Smartphone size={16} />
                APK version {apkUpdate.version} is available.
              </div>
            )}
            {webUpdateVersion && (
              <div className="flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2.5 text-xs font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300 sm:text-sm">
                <Info size={16} />
                Version {webUpdateVersion} is available.
              </div>
            )}
          </div>
        )}

        {installing && (
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2.5 text-xs font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300 sm:text-sm">
            <RefreshCw size={16} className="animate-spin" />
            Downloading update…
          </div>
        )}

        {pending && (
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 sm:text-sm">
            <CheckCircle2 size={16} />
            Update downloaded. Restart the app to apply it.
          </div>
        )}

        {error && (
          <p className="mt-3 text-xs text-rose-600 dark:text-rose-400 sm:text-sm">
            {error}
          </p>
        )}

        <div className="mt-3 flex flex-wrap gap-2 sm:mt-4">
          {otaUpdate && !pending && (
            <button
              onClick={() => void installOta()}
              disabled={installing}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-60 sm:w-auto sm:py-3 sm:text-sm"
            >
              <DownloadCloud size={16} />
              {installing ? "Downloading…" : `Install OTA ${otaUpdate.version}`}
            </button>
          )}

          {apkUpdate && !pending && (
            <button
              onClick={() => void downloadApk()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 active:scale-[0.98] sm:w-auto sm:py-3 sm:text-sm"
            >
              <Smartphone size={16} />
              Download APK {apkUpdate.version}
            </button>
          )}

          {webUpdateVersion && (
            <button
              onClick={refreshWeb}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700 active:scale-[0.98] sm:w-auto sm:py-3 sm:text-sm"
            >
              <DownloadCloud size={16} />
              Update now
            </button>
          )}

          <button
            onClick={() => void checkUpdates()}
            disabled={status === "checking" || installing || pending}
            className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition active:scale-[0.98] disabled:opacity-60 sm:w-auto sm:py-3 sm:text-sm ${
              hasUpdate
                ? "border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                : "bg-indigo-600 text-white hover:bg-indigo-700"
            }`}
          >
            <RefreshCw
              size={16}
              className={status === "checking" ? "animate-spin" : ""}
            />
            {status === "checking"
              ? "Checking…"
              : pending
                ? "Restart app to update"
                : "Check for updates"}
          </button>
        </div>
      </Panel>

      <p className="pb-2 text-center text-[10px] text-slate-400 sm:pb-3 sm:text-xs">
        © {new Date().getFullYear()} PocketTools. Created by Praveenkanth G.
      </p>
    </div>
  );
}
