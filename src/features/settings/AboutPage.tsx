import { Link } from "react-router-dom";
import { ChevronRight, Settings } from "lucide-react";
import { useUpdates } from "../../app/updates";
import { Panel } from "../../components/layout/Panel";
import { APP_VERSION } from "../../config/app";

export function AboutPage() {
  const { hasUpdate } = useUpdates();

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
          A collection of simple, useful tools for everyday tasks. Fast,
          private, and built to work right on your device.
        </p>

        <Link
          to="/setting"
          className="mt-4 flex items-center justify-between rounded-xl border border-slate-200/80 px-3.5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <span className="flex items-center gap-2.5">
            <span className="relative inline-flex">
              <Settings size={16} className="text-slate-400" />
              {hasUpdate && (
                <span
                  aria-label="Update available"
                  className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-red-500"
                />
              )}
            </span>
            <span>Check for updates in Settings</span>
          </span>
          <ChevronRight size={16} className="text-slate-400" />
        </Link>
      </Panel>

      <p className="pb-2 text-center text-[10px] text-slate-400 sm:pb-3 sm:text-xs">
        © {new Date().getFullYear()} PocketTools. Created by Praveenkanth G.
      </p>
    </div>
  );
}
