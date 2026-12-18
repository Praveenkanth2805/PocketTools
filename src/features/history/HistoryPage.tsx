import { useState } from "react";
import { History as HistoryIcon, Trash2 } from "lucide-react";
import { Panel } from "../../components/layout/Panel";
import { getSaved, save, STORAGE_KEYS } from "../../services/storage/local-storage";

export function HistoryPage() {
  const [history, setHistory] = useState<string[]>(() =>
    getSaved(STORAGE_KEYS.history, [])
  );

  const clear = () => {
    setHistory([]);
    save(STORAGE_KEYS.history, []);
  };

  return (
    <Panel>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div><h2 className="font-bold">Recent activity</h2><p className="mt-1 text-xs text-slate-500">Your latest tools and QR content.</p></div>

        {history.length > 0 && <button
          onClick={clear}
          className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
        >
          <Trash2 size={14} /> Clear
        </button>}
      </div>

      <div className="grid gap-2">
      {history.map((item, index) => (
        <div
          key={`${item}-${index}`}
          className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-100 px-3 py-3"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600"><HistoryIcon size={17} /></span>
          <p className="min-w-0 break-all text-sm text-slate-700">{item}</p>
        </div>
      ))}
      </div>

      {!history.length && (
        <div className="rounded-2xl bg-slate-50 px-5 py-10 text-center"><HistoryIcon size={28} className="mx-auto mb-3 text-slate-300" /><p className="font-semibold text-slate-700">Nothing here yet</p><p className="mt-1 text-sm text-slate-500">Tools you open will show up here.</p></div>
      )}
    </Panel>
  );
}
