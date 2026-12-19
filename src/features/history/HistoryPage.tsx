
import { useState } from "react";
import { History as HistoryIcon, Trash2, Clock, X } from "lucide-react";
import { Panel } from "../../components/layout/Panel";
import { getSaved, save, STORAGE_KEYS } from "../../services/storage/local-storage";

type HistoryEntry = {
  value: string;
  timestamp: number;
};

export function HistoryPage() {
  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    const saved = getSaved<(string | HistoryEntry)[]>(STORAGE_KEYS.history, []);
    return saved.map((item) =>
      typeof item === "string" ? { value: item, timestamp: 0 } : item
    );
  });

  const clear = () => {
    setHistory([]);
    save(STORAGE_KEYS.history, []);
  };

  const removeItem = (index: number) => {
    const updated = history.filter((_, i) => i !== index);
    setHistory(updated);
    save(STORAGE_KEYS.history, updated);
  };

  const formatDate = (timestamp: number) => {
    if (!timestamp) return "Date unavailable";

    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    const isSameDay = (a: Date, b: Date) =>
      a.getDate() === b.getDate() &&
      a.getMonth() === b.getMonth() &&
      a.getFullYear() === b.getFullYear();

    const dateLabel = isSameDay(date, today)
      ? "Today"
      : isSameDay(date, yesterday)
        ? "Yesterday"
        : date.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          });

    const timeLabel = date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    return `${dateLabel} · ${timeLabel}`;
  };

  return (
    <Panel>
      <div className="mb-3 flex items-center justify-between gap-2 sm:mb-4">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            Recent activity
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 sm:mt-1">
            Your latest tools and QR content.
          </p>
        </div>

        {history.length > 0 && (
          <button
            onClick={clear}
            className="flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 active:scale-95"
          >
            <Trash2 size={14} />
            Clear All
          </button>
        )}
      </div>

      {history.length > 0 && (
        <div className="mb-3 flex items-center justify-between sm:mb-4">
          <h3 className="text-sm font-semibold text-slate-800">Activity</h3>
          <span className="text-xs text-slate-400">{history.length} items</span>
        </div>
      )}

      <div className="grid gap-2 sm:gap-2.5">
        {history.map((item, index) => (
          <div
            key={`${item.timestamp}-${index}`}
            className="flex min-w-0 items-center gap-2.5 rounded-xl border border-slate-100 bg-white px-2.5 py-2.5 transition hover:border-indigo-100 sm:gap-3 sm:px-3 sm:py-3"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 sm:h-10 sm:w-10 sm:rounded-xl">
              <HistoryIcon size={17} />
            </span>

            <div className="min-w-0 flex-1">
              <p className="break-all text-xs leading-5 text-slate-700 sm:text-sm sm:leading-6">
                {item.value}
              </p>
              <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-400 sm:text-xs">
                <Clock size={11} />
                <span>{formatDate(item.timestamp)}</span>
              </div>
            </div>

            <button
              onClick={() => removeItem(index)}
              aria-label="Remove history item"
              title="Remove"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 active:scale-90"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>

      {!history.length && (
        <div className="rounded-xl bg-slate-50 px-3 py-8 text-center sm:rounded-2xl sm:px-5 sm:py-10">
          <HistoryIcon size={26} className="mx-auto mb-2.5 text-slate-300 sm:mb-3 sm:size-7" />
          <p className="text-sm font-semibold text-slate-700">
            Nothing here yet
          </p>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Tools you open will show up here.
          </p>
        </div>
      )}
    </Panel>
  );
}
