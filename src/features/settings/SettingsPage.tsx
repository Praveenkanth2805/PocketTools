import { useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  ChevronRight,
  Database,
  DownloadCloud,
  Info,
  Palette,
  RefreshCw,
  Smartphone,
  Trash2,
} from "lucide-react";
import { useTheme } from "../../app/theme";
import { useUpdates } from "../../app/updates";
import { Panel } from "../../components/layout/Panel";
import { APP_VERSION } from "../../config/app";
import { STORAGE_KEYS } from "../../services/storage/local-storage";
import type { ThemeMode } from "../../app/theme";

export function SettingsPage() {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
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

  const clearData = () => {
    if (
      !window.confirm(
        "Delete all saved notes, tasks, favorites, and history? This cannot be undone.",
      )
    ) {
      return;
    }

    [
      STORAGE_KEYS.notes,
      STORAGE_KEYS.tasks,
      STORAGE_KEYS.favorites,
      STORAGE_KEYS.history,
    ].forEach((key) => localStorage.removeItem(key));

    window.location.reload();
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      <Panel>
        <div className="mb-5 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300">
            <Palette size={21} />
          </span>
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white">
              Appearance
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Personalize your PocketTools experience.
            </p>
          </div>
        </div>

        <label
          htmlFor="theme-select"
          className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300"
        >
          Theme
        </label>

        <select
          id="theme-select"
          value={theme}
          onChange={(e) => setTheme(e.target.value as ThemeMode)}
          className="w-full border p-3 text-sm"
        >
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {(
            [
              { value: "system", label: "System" },
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
            ] as const
          ).map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setTheme(option.value)}
              aria-pressed={theme === option.value}
              className={`min-h-10 rounded-xl border text-xs font-semibold transition sm:text-sm ${
                theme === option.value
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </Panel>

      <Panel>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
              <DownloadCloud size={21} />
              {hasUpdate && (
                <span
                  aria-label="Update available"
                  className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-red-500 dark:border-slate-900"
                />
              )}
            </span>
            <div>
              <h2 className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                App updates
                {hasUpdate && (
                  <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-600 dark:bg-red-500/20 dark:text-red-300">
                    New
                  </span>
                )}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Current version {APP_VERSION}
              </p>
            </div>
          </div>
        </div>

        {status === "current" && !hasUpdate && (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 sm:text-sm">
            <CheckCircle2 size={16} />
            You’re up to date.
          </div>
        )}

        {hasUpdate && !pending && !installing && (
          <div className="mt-4 space-y-2">
            {otaUpdate && (
              <div className="flex items-center gap-2 rounded-xl bg-indigo-50 px-3 py-2.5 text-xs font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300 sm:text-sm">
                <Info size={16} />
                OTA update {otaUpdate.version} is available.
              </div>
            )}
            {apkUpdate && (
              <div className="flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2.5 text-xs font-medium text-blue-700 dark:bg-blue-500/15 dark:text-blue-300 sm:text-sm">
                <Smartphone size={16} />
                APK version {apkUpdate.version} is available.
              </div>
            )}
            {webUpdateVersion && (
              <div className="flex items-center gap-2 rounded-xl bg-indigo-50 px-3 py-2.5 text-xs font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300 sm:text-sm">
                <Info size={16} />
                Version {webUpdateVersion} is available.
              </div>
            )}
          </div>
        )}

        {installing && (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-indigo-50 px-3 py-2.5 text-xs font-medium text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300 sm:text-sm">
            <RefreshCw size={16} className="animate-spin" />
            Downloading update…
          </div>
        )}

        {pending && (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 sm:text-sm">
            <CheckCircle2 size={16} />
            Update downloaded. Restart PocketTools to apply it.
          </div>
        )}

        {error && (
          <p className="mt-4 text-xs text-rose-600 dark:text-rose-400 sm:text-sm">
            {error}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {otaUpdate && !pending && (
            <button
              type="button"
              onClick={() => void installOta()}
              disabled={installing}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60 sm:flex-none sm:py-3 sm:text-sm"
            >
              <DownloadCloud size={16} />
              {installing ? "Downloading…" : `Install OTA ${otaUpdate.version}`}
            </button>
          )}

          {apkUpdate && !pending && (
            <button
              type="button"
              onClick={() => void downloadApk()}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 sm:flex-none sm:py-3 sm:text-sm"
            >
              <Smartphone size={16} />
              Download APK {apkUpdate.version}
            </button>
          )}

          {webUpdateVersion && (
            <button
              type="button"
              onClick={refreshWeb}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700 sm:flex-none sm:py-3 sm:text-sm"
            >
              <DownloadCloud size={16} />
              Update now
            </button>
          )}

          <button
            type="button"
            onClick={() => void checkUpdates()}
            disabled={status === "checking" || installing || pending}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition disabled:opacity-60 sm:flex-none sm:py-3 sm:text-sm ${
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
                ? "Restart to apply"
                : "Check for updates"}
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate("/tools/about")}
          className="mt-4 flex w-full items-center justify-between rounded-xl border border-slate-200/80 px-3.5 py-3 text-left text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <span className="flex items-center gap-2">
            <Info size={16} className="text-slate-400" />
            About PocketTools
          </span>
          <ChevronRight size={16} className="text-slate-400" />
        </button>
      </Panel>

      <Panel>
        <div className="flex items-center gap-2">
          <Database size={17} className="text-slate-400" />
          <h2 className="font-bold text-slate-900 dark:text-white">
            Local data
          </h2>
        </div>

        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Your notes, tasks, favorites, and history are stored on this device.
        </p>

        <button
          onClick={clearData}
          className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 px-4 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:border-rose-500/40 dark:text-rose-400 dark:hover:bg-rose-500/15"
        >
          <Trash2 size={16} />
          Clear local data
        </button>
      </Panel>
    </div>
  );
}
